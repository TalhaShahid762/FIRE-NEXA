
from flask import Blueprint, request, jsonify, current_app

# Define the blueprint
search_bp = Blueprint('search_bp', __name__)

@search_bp.route("/api/search", methods=['GET'])
def search_products():
    """
    Performs a faceted search on the products collection using MongoDB Atlas Search.
    Accepts 'query', 'category', and 'price' as query parameters.
    """
    query_term = request.args.get('query', '')
    category_filter = request.args.get('category')
    price_filter = request.args.get('price') # e.g., "0-50", "50-150", "150+"

    # --- Atlas Search Aggregation Pipeline ---
    # This assumes you have an Atlas Search index named 'default' (or similar)
    # on your 'products' collection.
    search_pipeline = []

    # 1. $search stage: Main query and filtering
    search_stage = {
        "$search": {
            "index": "default",
            "compound": {
                "must": [],
                "should": [],
                "filter": []
            }
        }
    }

    # Add a text query if provided
    if query_term:
        search_stage['$search']['compound']['must'].append({
            "text": {
                "query": query_term,
                "path": ["title", "description", "category"], # Fields to search
                "fuzzy": {"maxEdits": 1} # Allow for typos
            }
        })
    else:
        # If no query, match all documents to get facets
        search_stage['$search']['compound']['must'].append({"text": {"query": "*", "path": "title"}})

    # Add category filter if provided
    if category_filter:
        search_stage['$search']['compound']['filter'].append({
            "text": {
                "query": category_filter,
                "path": "category"
            }
        })

    # Add price range filter if provided
    if price_filter:
        try:
            min_price, max_price = price_filter.split('-')
            price_range = {}
            if min_price:
                price_range['gte'] = int(min_price)
            if max_price != '': # Handles ranges like "150-"
                price_range['lte'] = int(max_price)
            
            search_stage['$search']['compound']['filter'].append({
                "range": {
                    "path": "price",
                    **price_range
                }
            })
        except ValueError:
            return jsonify({"message": "Invalid price format. Use format like 50-150."}), 400

    search_pipeline.append(search_stage)

    # 2. $facet stage: For generating category counts and price buckets
    facet_stage = {
        "$facet": {
            "categories": {
                "$sortByCount": "$category"
            },
            "prices": {
                "$facet": {
                    "buckets": [
                        { "case": { "$and": [ { "$gte": ["$price", 0] }, { "$lt": ["$price", 50] } ] }, "then": "0-50" },
                        { "case": { "$and": [ { "$gte": ["$price", 50] }, { "$lt": ["$price", 150] } ] }, "then": "50-150" },
                        { "case": { "$gte": ["$price", 150] }, "then": "150+" }
                    ]
                },
                "$unwind": "$_id",
                "$sortByCount": "$_id"
            },
            "results": [
                { "$limit": 20 } # Limit the number of results returned
            ]
        }
    }

    search_pipeline.append(facet_stage)

    try:
        results = list(current_app.db.products.aggregate(search_pipeline))
        return jsonify(results[0])
    except Exception as e:
        current_app.logger.error(f"Atlas Search query failed: {e}")
        return jsonify({"message": "Search operation failed."}), 500

