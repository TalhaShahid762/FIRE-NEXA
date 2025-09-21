
from flask import Blueprint, request, jsonify, current_app
from bson.objectid import ObjectId
import datetime

# Define the blueprint
moderation_bp = Blueprint('moderation_bp', __name__)

# --- Helper function to check for Admin role ---
# In a real application, this would be more robust, likely checking
# custom claims in the Firebase token itself.
def is_admin(user_uid):
    """Checks if a user has the 'admin' role in the database."""
    user = current_app.db.users.find_one({"uid": user_uid})
    return user and user.get('role') == 'admin'

@moderation_bp.route("/api/admin/takedown", methods=['POST'])
def takedown_content():
    """
    Admin-only endpoint to deactivate a product and its associated video.
    This is the final step in the DMCA/moderation review workflow.
    """
    # 1. Authentication & Authorization
    # The main app's `verify_token` middleware already handles authentication.
    # We need to perform an additional authorization check to ensure the user is an admin.
    user = request.user # This is attached by the verify_token middleware
    if not is_admin(user['uid']):
        return jsonify({"message": "Forbidden: Admin access required"}), 403

    # 2. Get Request Data
    data = request.get_json()
    product_id = data.get('productId')
    report_id = data.get('reportId') # The ID of the moderation report

    if not product_id or not report_id:
        return jsonify({"message": "productId and reportId are required"}), 400

    # 3. Find the Product and Update Its Status
    product = current_app.db.products.find_one({"_id": ObjectId(product_id)})
    if not product:
        return jsonify({"message": "Product not found"}), 404

    # Set product as inactive
    update_result = current_app.db.products.update_one(
        {"_id": ObjectId(product_id)},
        {"$set": {"status": "inactive", "takedownAt": datetime.datetime.utcnow()}}
    )

    # 4. (Pseudocode) Trigger Video Provider Takedown
    # If the product has an associated video, call the streaming provider's API
    # to disable or delete the stream.
    video_id = product.get('videoId')
    if video_id:
        # This would be an API call to Mux, Cloudflare Stream, etc.
        # from video_stream import disable_video_stream
        # disable_video_stream(video_id)
        current_app.logger.info(f"Simulating takedown for videoId: {video_id}")

    # 5. Log the Takedown Action
    # Update the original report with the action taken.
    current_app.db.moderation_reports.update_one(
        {"_id": ObjectId(report_id)},
        {"$set": {
            "status": "completed",
            "actionTaken": "takedown_product_and_video",
            "resolvedAt": datetime.datetime.utcnow(),
            "resolvedBy": user['uid']
        }}
    )

    # 6. (Pseudocode) Trigger Email Notifications
    # Notify the user whose content was removed and the original reporter.
    # from email_service import send_takedown_notice, send_reporter_update
    # infringing_user = current_app.db.users.find_one({"_id": product['sellerId']})
    # report = current_app.db.moderation_reports.find_one({"_id": ObjectId(report_id)})
    # if infringing_user and report:
    #     send_takedown_notice(infringing_user['email'], product['title'])
    #     send_reporter_update(report['reporterEmail'])
    current_app.logger.info(f"Simulating email notifications for reportId: {report_id}")

    return jsonify({"message": f"Takedown successful for product {product_id}"}), 200
