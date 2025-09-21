from flask import Flask, jsonify, request
from pymongo import MongoClient
import firebase_admin
from firebase_admin import auth, credentials
import os
from dotenv import load_dotenv
from bson.objectid import ObjectId
import re
import datetime

# Import blueprints
from video_stream import video_stream_bp
from payments import payments_bp
from search import search_bp
from recommendations import recommendations_bp
from moderation import moderation_bp

load_dotenv()

# Initialize Flask app
app = Flask(__name__)

# Pass the database handle to the blueprint contexts
app.db = MongoClient(os.environ.get("MONGO_URI")).firenexa

# Initialize Firebase Admin SDK
cred = credentials.Certificate(os.environ.get("FIREBASE_ADMIN_SDK_PATH"))
firebase_admin.initialize_app(cred)

# Middleware to verify Firebase ID token
@app.before_request
def verify_token():
    # List of public endpoints that don't require token verification
    public_endpoints = [
        ('/', ['GET']), # Health check
        ('/api/products', ['GET']), # Publicly viewable products
        ('/api/webhooks/cloudflare', ['POST']),
        ('/api/payments/webhook', ['POST']),
        ('/api/search', ['GET']), # Public search endpoint
        ('/api/recommend', ['GET']) # Public recommendations endpoint
    ]
    
    # Check if the request path and method match a public endpoint
    for endpoint, methods in public_endpoints:
        if request.path == endpoint and request.method in methods:
            return

    # For all other endpoints, verify the token
    try:
        id_token = request.headers['Authorization'].split(' ').pop()
        decoded_token = auth.verify_id_token(id_token)
        request.user = decoded_token
    except Exception as e:
        return jsonify({"message": "Unauthorized: " + str(e)}), 401

# Register blueprints
app.register_blueprint(video_stream_bp, url_prefix='/api')
app.register_blueprint(payments_bp)
app.register_blueprint(search_bp)
app.register_blueprint(recommendations_bp)
app.register_blueprint(moderation_bp)

@app.route("/")
def health_check():
    return jsonify({"message": "Flask server is running"}), 200

def slugify(s):
  s = s.lower().strip()
  s = re.sub(r'[^\w\s-]', '', s)
  s = re.sub(r'[\s_-]+', '-', s)
  s = re.sub(r'^-+|-+$', '', s)
  return s

# ... (existing product and video endpoints) ...

# --- User Endpoints ---
@app.route("/api/users", methods=['POST'])
def create_user_profile():
    uid = request.user['uid']
    email = request.user.get('email')
    data = request.get_json() or {}

    if app.db.users.find_one({"uid": uid}):
        return jsonify({"message": "User profile already exists"}), 409

    new_user = {
        "uid": uid,
        "email": email,
        "name": data.get('name', ''),
        "role": data.get('role', 'buyer'),
        "createdAt": datetime.datetime.utcnow(),
        "profile": data.get('profile', {})
    }

    result = app.db.users.insert_one(new_user)
    new_user['_id'] = str(result.inserted_id)
    
    return jsonify(new_user), 201

@app.route("/api/users/<string:uid>", methods=['GET'])
def get_user_profile(uid):
    user = app.db.users.find_one({"uid": uid})
    if not user:
        return jsonify({"message": "User not found"}), 404
    user['_id'] = str(user['_id'])
    return jsonify(user)

# --- Order Endpoints ---
@app.route("/api/orders", methods=['POST'])
def create_order():
    uid = request.user['uid']
    data = request.get_json()

    if not data or 'items' not in data or not isinstance(data['items'], list):
        return jsonify({"message": "Invalid order format. 'items' array is required."}), 400

    order_items = []
    total_price = 0

    for item_data in data['items']:
        product_id = item_data.get('productId')
        quantity = item_data.get('qty', 1)

        if not product_id or quantity <= 0:
            return jsonify({"message": "Invalid item in order."}), 400

        product = app.db.products.find_one({"_id": ObjectId(product_id)})

        if not product:
            return jsonify({"message": f"Product with ID {product_id} not found."}), 404
        
        if product['inventory'] < quantity:
            return jsonify({"message": f"Not enough stock for {product['title']}. Available: {product['inventory']}"}), 400
        
        price_at_sale = product['price']
        order_items.append({
            "productId": product_id,
            "qty": quantity,
            "priceAtSale": price_at_sale
        })
        total_price += price_at_sale * quantity

    new_order = {
        "userId": uid,
        "items": order_items,
        "total": total_price,
        "paymentProvider": data.get('paymentProvider', 'N/A'),
        "paymentStatus": "pending",
        "createdAt": datetime.datetime.utcnow()
    }

    result = app.db.orders.insert_one(new_order)
    new_order['_id'] = str(result.inserted_id)

    return jsonify(new_order), 201

@app.route("/api/orders", methods=['GET'])
def get_user_orders():
    uid = request.user['uid']
    
    orders = []
    for order in app.db.orders.find({"userId": uid}).sort("createdAt", -1):
        order['_id'] = str(order['_id'])
        orders.append(order)
        
    return jsonify(orders)

if __name__ == "__main__":
    app.run(debug=True)
