
from flask import Blueprint, request, jsonify, current_app
from bson.objectid import ObjectId

# Define the blueprint
recommendations_bp = Blueprint('recommendations_bp', __name__)

# --- Recommendation Heuristics --- #

def get_trending_sellers(limit=5):
    """Returns a list of sellers with the most products sold."""
    pipeline = [
        # Consider only paid orders
        {"$match": {"paymentStatus": "paid"}},
        {"$unwind": "$items"},
        # Get product details
        {"$lookup": {
            "from": "products",
            "localField": "items.productId",
            "foreignField": "_id",
            "as": "productInfo"
        }},
        {"$unwind": "$productInfo"},
        # Group by seller and count sales
        {"$group": {
            "_id": "$productInfo.sellerId",
            "totalSales": {"$sum": "$items.qty"}
        }},
        {"$sort": {"totalSales": -1}},
        {"$limit": limit}
    ]
    seller_ids = [doc['_id'] for doc in current_app.db.orders.aggregate(pipeline)]
    return seller_ids


@recommendations_bp.route("/api/recommend", methods=['GET'])
def recommend_products():
    """
    Recommends products based on a watched video.
    Heuristics: 
    1. Products in the same category as the video's main product.
    2. Products from trending sellers.
    3. Fallback to general popular products (if needed).
    """
    video_id = request.args.get('videoId')
    if not video_id:
        return jsonify({"message": "videoId is required"}), 400

    # 1. Find the main product associated with the video
    video_product = current_app.db.products.find_one({"videoId": video_id})
    if not video_product:
        return jsonify({"message": "No product found for this video"}), 404

    target_category = video_product.get('category')
    
    # --- Build the Recommendation Pool --- #
    recommended_products = {}

    # Heuristic 1: Get other products in the same category
    if target_category:
        category_products = current_app.db.products.find(
            {"category": target_category, "_id": {"$ne": video_product['_id']}},
            limit=10
        )
        for p in category_products:
            recommended_products[str(p['_id'])] = p

    # Heuristic 2: Get products from trending sellers
    trending_seller_ids = get_trending_sellers()
    if trending_seller_ids:
        seller_products = current_app.db.products.find(
            {"sellerId": {"$in": trending_seller_ids}},
            limit=10
        )
        for p in seller_products:
            # Add if not already in the list to avoid duplicates
            if str(p['_id']) not in recommended_products:
                recommended_products[str(p['_id'])] = p

    # (Optional) Heuristic 3: Collaborative Fallback (Simplified)
    # "Users who bought this also bought..."
    # This would require a more complex aggregation to be efficient.

    # Convert dict to list for the final response
    final_recommendations = list(recommended_products.values())
    
    # Ensure MongoDB ObjectIDs are converted to strings for JSON serialization
    for p in final_recommendations:
        p['_id'] = str(p['_id'])

    return jsonify(final_recommendations)
