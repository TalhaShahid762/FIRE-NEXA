"""
video_stream.py

Flask module for handling video uploads via Cloudflare Stream.
"""
import os
import requests
import json
import time
import hmac
import hashlib
import datetime
from flask import Blueprint, jsonify, request, current_app

# --- MongoDB Schema Example ---
"""
A sample document in the 'videos' collection:

{
    "_id": ObjectId("64f8c6b2a3b4c5d6e7f8a9b0"),
    "uploader_uid": "firebase_user_id_abc123",
    "title": "My Awesome Product Demo",
    "description": "A deep dive into the features of our new product.",
    "status": "ready", // Can be [pending, processing, ready, error]
    "cloudflare_video_uid": "f1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6", // The ID from Cloudflare Stream
    "playback_id": "f1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6", // Redundant but useful for frontend, same as cloudflare_video_uid
    "duration": 123.45, // In seconds, from webhook
    "thumb_url": "https://customer-xyz.cloudflarestream.com/f1b2c3d4e5.../thumbnails/thumbnail.jpg", // From webhook
    "created_at": "2023-09-06T14:30:10.123Z",
    "updated_at": "2023-09-06T14:32:55.456Z"
}
"""

# --- Flask Blueprint ---
video_stream_bp = Blueprint('video_stream_api', __name__)

def get_db():
    """Returns a handle to the application's database."""
    return current_app.db

# --- Cloudflare API Configuration ---
CLOUDFLARE_ACCOUNT_ID = os.environ.get("CLOUDFLARE_ACCOUNT_ID")
CLOUDFLARE_API_TOKEN = os.environ.get("CLOUDFLARE_API_TOKEN")
CLOUDFLARE_WEBHOOK_SECRET = os.environ.get("CLOUDFLARE_WEBHOOK_SECRET", "").encode('utf-8')


# --- Routes ---

@video_stream_bp.route("/videos/create_upload_token", methods=['POST'])
def create_upload_token():
    """
    Creates a direct creator upload URL from Cloudflare Stream.
    The client will use this URL to upload the video file directly.

    This endpoint requires a valid Firebase ID token for authorization.

    The request body should contain the internal videoId from our 'videos' collection
    so that the webhook can later identify which video was processed.
    {
        "videoId": "your_internal_mongo_object_id"
    }
    """
    if not all([CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN]):
        return jsonify({"error": "Cloudflare API credentials are not configured on the server."}), 500

    data = request.get_json()
    internal_video_id = data.get('videoId')
    if not internal_video_id:
        return jsonify({"error": "Request body must include the internal 'videoId'."}), 400

    # Cloudflare API endpoint for creating a direct upload
    url = f"https://api.cloudflare.com/client/v4/accounts/{CLOUDFLARE_ACCOUNT_ID}/stream?direct_user=true"

    headers = {
        "Authorization": f"Bearer {CLOUDFLARE_API_TOKEN}",
        "Content-Type": "application/json"
    }

    # We pass our internal videoId in the 'meta' field. Cloudflare will
    # return this to us in the completion webhook.
    payload = {
        "maxDurationSeconds": 1800, # 30 minutes
        "meta": {
            "internal_video_id": internal_video_id
        }
    }

    try:
        response = requests.post(url, headers=headers, data=json.dumps(payload))
        response.raise_for_status()
        
        result = response.json().get('result', {})
        
        # Update our video document with the Cloudflare UID for tracking
        db = get_db()
        db.videos.update_one(
            {"_id": internal_video_id},
            {"$set": {"status": "processing", "cloudflare_video_uid": result.get("uid")}}
        )

        return jsonify({
            "uploadURL": result.get("uploadURL"),
            "cloudflare_video_uid": result.get("uid")
        }), 200

    except requests.exceptions.RequestException as e:
        return jsonify({"error": "Failed to communicate with Cloudflare API.", "details": str(e)}), 502
    except Exception as e:
        return jsonify({"error": "An internal server error occurred.", "details": str(e)}), 500

def _verify_webhook_signature(request):
    """
    Verifies the signature of an incoming Cloudflare webhook.
    Returns True if the signature is valid, False otherwise.
    """
    signature_header = request.headers.get("Webhook-Signature", "")
    request_body = request.get_data()

    parts = signature_header.split(',')
    if len(parts) != 2:
        return False

    try:
        timestamp = parts[0].split('=')[1]
        signature_v1 = parts[1].split('=')[1]
    except (IndexError, KeyError):
        return False
    
    if int(timestamp) < (time.time() - 300):
        return False

    signed_message = f"{timestamp}.{request_body.decode('utf-8')}".encode('utf-8')
    
    expected_signature = hmac.new(CLOUDFLARE_WEBHOOK_SECRET, signed_message, hashlib.sha256).hexdigest()

    return hmac.compare_digest(expected_signature, signature_v1)


@video_stream_bp.route("/webhooks/cloudflare", methods=['POST'])
def handle_cloudflare_webhook():
    """
    Handles 'Stream Video Output' webhooks from Cloudflare.
    Validates the request signature and updates the video status in MongoDB.
    """
    if not _verify_webhook_signature(request):
        return jsonify({"error": "Invalid webhook signature."}), 403

    payload = request.get_json()
    internal_video_id = payload.get("meta", {}).get("internal_video_id")

    if not internal_video_id:
        return jsonify({"message": "Webhook received, but no internal_video_id found in meta."}), 200

    update_data = {
        "status": "ready",
        "playback_id": payload.get("uid"),
        "duration": payload.get("duration"),
        "thumb_url": payload.get("thumbnail"),
        "updated_at": datetime.datetime.utcnow()
    }
    
    update_data = {k: v for k, v in update_data.items() if v is not None}

    try:
        db = get_db()
        result = db.videos.update_one(
            {"_id": internal_video_id},
            {"$set": update_data}
        )

        if result.matched_count == 0:
            return jsonify({"error": f"No video found with internal ID: {internal_video_id}"}), 404

        return jsonify({"message": "Webhook processed successfully."}), 200

    except Exception as e:
        return jsonify({"error": "Database update failed.", "details": str(e)}), 500
