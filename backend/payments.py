
import os
import hashlib
import hmac
from flask import Blueprint, request, jsonify, current_app
from bson.objectid import ObjectId
import datetime

# Define the blueprint
payments_bp = Blueprint('payments_bp', __name__)

# --- Configuration --- #
# These values must be set in your environment variables (.env file)
# In a real application,NEVER hardcode these values.
JAZZCASH_MERCHANT_ID = os.environ.get("JAZZCASH_MERCHANT_ID")
JAZZCASH_PASSWORD = os.environ.get("JAZZCASH_PASSWORD")
JAZZCASH_INTEGERITY_SALT = os.environ.get("JAZZCASH_INTEGERITY_SALT")
JAZZCASH_SANDBOX_URL = "https://sandbox.jazzcash.com.pk/CustomerPortal/transactionmanagement/merchantform/"

EASYPAISA_STORE_ID = os.environ.get("EASYPAISA_STORE_ID")
EASYPAISA_HASH_KEY = os.environ.get("EASYPAISA_HASH_KEY")
EASYPAISA_SANDBOX_URL = "https://sandbox.easypaisa.com.pk/tpg/"

# --- Helper Functions --- #
def generate_jazzcash_signature(data, salt):
    """Generates the pp_SecureHash for JazzCash transactions."""
    # Sort the dictionary by key
    sorted_data = sorted(data.items())
    
    # Concatenate values with the salt at the beginning
    string_to_hash = salt + "&" + "&".join([str(v) for k, v in sorted_data])

    # Create a SHA256 hash
    return hmac.new(salt.encode('utf-8'), string_to_hash.encode('utf-8'), hashlib.sha256).hexdigest()

# --- Routes --- #
@payments_bp.route("/api/payments/create", methods=['POST'])
def create_payment():
    """
    Creates a payment request and returns a redirect URL for the payment provider.
    """
    data = request.get_json()
    order_id = data.get('orderId')
    payment_method = data.get('paymentMethod') # 'jazzcash' or 'easypaisa'
    
    if not order_id or not payment_method:
        return jsonify({"message": "orderId and paymentMethod are required"}), 400

    # 1. Fetch the order from the database
    order = current_app.db.orders.find_one({"_id": ObjectId(order_id)})
    if not order:
        return jsonify({"message": "Order not found"}), 404

    # Check if the order is already paid
    if order.get('paymentStatus') == 'paid':
        return jsonify({"message": "Order is already paid"}), 400

    # 2. Prepare payment data and generate redirect URL
    # Using a simple transaction ID for demonstration
    transaction_id = f"TXN{order_id[:6]}{datetime.datetime.utcnow().strftime('%Y%m%d%H%M%S')}"
    amount = int(order['totalPrice'])
    redirect_url = None
    
    # MOCK_MODE allows testing without real credentials
    MOCK_MODE = os.environ.get("PAYMENT_MOCK_MODE", "true").lower() == "true"

    if payment_method == 'jazzcash':
        if MOCK_MODE:
            redirect_url = f"/mock/payment?provider=jazzcash&orderId={order_id}&status=success"
        else:
            # Real JazzCash Integration Logic
            payment_data = {
                'pp_Version': '2.0',
                'pp_TxnType': 'MPAY',
                'pp_Language': 'EN',
                'pp_MerchantID': JAZZCASH_MERCHANT_ID,
                'pp_SubMerchantID': '',
                'pp_Password': JAZZCASH_PASSWORD,
                'pp_BankID': '',
                'pp_ProductID': 'RETL',
                'pp_TxnRefNo': transaction_id,
                'pp_Amount': str(amount * 100), # Amount in paisas
                'pp_TxnCurrency': 'PKR',
                'pp_TxnDateTime': datetime.datetime.utcnow().strftime('%Y%m%d%H%M%S'),
                'pp_BillReference': order_id,
                'pp_Description': f"Payment for Order {order_id}",
                'pp_TxnExpiryDateTime': (datetime.datetime.utcnow() + datetime.timedelta(hours=1)).strftime('%Y%m%d%H%M%S'),
                'pp_ReturnURL': f"{request.host_url}api/payments/webhook?provider=jazzcash",
                'pp_SecureHash': '' # Will be generated next
            }
            secure_hash = generate_jazzcash_signature(payment_data, JAZZCASH_INTEGERITY_SALT)
            payment_data['pp_SecureHash'] = secure_hash

            # This would be a form post in a real frontend
            # Here, we just construct the URL for demonstration
            redirect_url = JAZZCASH_SANDBOX_URL + "?" + "&".join([f"{k}={v}" for k, v in payment_data.items()])

    elif payment_method == 'easypaisa':
        if MOCK_MODE:
            redirect_url = f"/mock/payment?provider=easypaisa&orderId={order_id}&status=success"
        else:
            # Real Easypaisa Integration Logic
            # ... (Easypaisa implementation would go here)
            return jsonify({"message": "Easypaisa not yet implemented"}), 501

    else:
        return jsonify({"message": "Invalid payment method"}), 400

    # 3. Update the order with the transaction ID
    current_app.db.orders.update_one(
        {"_id": ObjectId(order_id)},
        {"$set": {"transactionId": transaction_id, "paymentProvider": payment_method}}
    )

    return jsonify({"redirectUrl": redirect_url})

@payments_bp.route("/api/payments/webhook", methods=['POST'])
def payment_webhook():
    """
    Receives callbacks from payment providers and updates order status.
    This endpoint must be publicly accessible.
    """
    provider = request.args.get('provider')
    data = request.form.to_dict()

    if not provider or not data:
        return jsonify({"message": "Missing provider or data"}), 400

    order_id = None
    is_verified = False

    # Use a mock secret for testing if in MOCK_MODE
    MOCK_MODE = os.environ.get("PAYMENT_MOCK_MODE", "true").lower() == "true"

    if provider == 'jazzcash':
        # In MOCK_MODE, we accept a simple 'mock_signature' for testing
        if MOCK_MODE:
            is_verified = data.get('pp_SecureHash') == 'mock_signature'
            order_id = data.get('pp_BillReference')
        else:
            # Real JazzCash Signature Verification
            received_hash = data.pop('pp_SecureHash', None)
            calculated_hash = generate_jazzcash_signature(data, JAZZCASH_INTEGERITY_SALT)
            is_verified = hmac.compare_digest(received_hash, calculated_hash)
            order_id = data.get('pp_BillReference')

    elif provider == 'easypaisa':
        # ... (Easypaisa verification logic)
        pass

    if not is_verified or not order_id:
        current_app.logger.error(f"Webhook verification failed for {provider}. Order ID: {order_id}")
        return jsonify({"message": "Signature verification failed"}), 403

    # Update order status in the database
    result = current_app.db.orders.update_one(
        {"_id": ObjectId(order_id)},
        {"$set": {"paymentStatus": "paid", "paidAt": datetime.datetime.utcnow()}}
    )

    if result.matched_count == 0:
        current_app.logger.error(f"Webhook received for non-existent Order ID: {order_id}")
        return jsonify({"message": "Order not found"}), 404

    # Respond to the webhook provider
    return jsonify({"message": "Webhook received successfully"}), 200
