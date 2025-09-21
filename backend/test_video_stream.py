import time
import hmac
import hashlib
from unittest.mock import Mock

from video_stream import _verify_webhook_signature


def def test_verify_webhook_signature_valid():
    """
    Tests that the signature verification logic correctly validates
    a legitimate webhook request from Cloudflare.
    """
    secret = "my-super-secret-webhook-key"
    payload = b'{"uid":"f1b2c3d4...","status":"ready"}'
    timestamp = str(int(time.time()))

    # Create a valid signature
    signed_message = f"{timestamp}.{payload.decode('utf-8')}".encode('utf-8')
    expected_signature = hmac.new(secret.encode('utf-8'), signed_message, hashlib.sha256).hexdigest()

    # Mock the Flask request object
    mock_request = Mock()
    mock_request.headers.get.return_value = f"t={timestamp},v1={expected_signature}"
    mock_request.get_data.return_value = payload

    # Set the secret in the module (for testing purposes)
    import video_stream
    video_stream.CLOUDFLARE_WEBHOOK_SECRET = secret.encode('utf-8')

    # Assert that the verification passes
    assert _verify_webhook_signature(mock_request) is True


def def test_verify_webhook_signature_invalid():
    """
    Tests that the signature verification logic fails for a request
    with an incorrect signature.
    """
    secret = "my-super-secret-webhook-key"
    payload = b'{"uid":"f1b2c3d4...","status":"ready"}'
    timestamp = str(int(time.time()))
    
    invalid_signature = "this_is_not_the_correct_signature"

    # Mock the Flask request object
    mock_request = Mock()
    mock_request.headers.get.return_value = f"t={timestamp},v1={invalid_signature}"
    mock_request.get_data.return_value = payload

    # Set the secret in the module
    import video_stream
    video_stream.CLOUDFLARE_WEBHOOK_SECRET = secret.encode('utf-8')

    # Assert that the verification fails
    assert _verify_webhook_signature(mock_request) is False


def def test_verify_webhook_signature_old_timestamp():
    """
    Tests that the verification logic fails for a webhook with a timestamp
    that is too old (e.g., older than 5 minutes).
    """
    secret = "my-super-secret-webhook-key"
    payload = b'{"uid":"f1b2c3d4...","status":"ready"}'
    
    # Timestamp from 10 minutes ago
    old_timestamp = str(int(time.time() - 600))
    
    signed_message = f"{old_timestamp}.{payload.decode('utf-8')}".encode('utf-8')
    signature = hmac.new(secret.encode('utf-8'), signed_message, hashlib.sha256).hexdigest()

    # Mock the Flask request object
    mock_request = Mock()
    mock_request.headers.get.return_value = f"t={old_timestamp},v1={signature}"
    mock_request.get_data.return_value = payload

    # Set the secret in the module
    import video_stream
    video_stream.CLOUDFLARE_WEBHOOK_SECRET = secret.encode('utf-8')

    # Assert that the verification fails due to the old timestamp
    assert _verify_webhook_signature(mock_request) is False
