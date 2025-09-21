
# Recommendation Engine Migration Plan: Heuristics to Item2Vec

This document outlines the plan to upgrade the product recommendation engine from a basic heuristic-based model to a sophisticated `item2vec` (word2vec-style) model using vector search with MongoDB Atlas.

**Current State:** Recommendations are generated using simple business rules:
- Products from the same category.
- Products from trending sellers.
- A basic collaborative filtering fallback.

**Target State:** A machine learning model that understands the relationships between products based on user behavior, providing more personalized and accurate recommendations.

---

### Phase 1: Data Preparation & Model Training

1.  **Corpus Generation:**
    - Treat each user's purchase history (or video watch history) as a "sentence".
    - The products within that history are the "words".
    - **Action:** Create a script to extract this data from the `orders` collection in MongoDB. For example, for each user, generate a list of `productId`s they have purchased.

2.  **Model Training (Offline):**
    - Use a library like `gensim` in Python to train a `Word2Vec` model on the corpus generated in the previous step.
    - **Key Concept:** The model will learn a vector representation (embedding) for each `productId`. Products that are frequently purchased together in the same "sentences" will have similar vectors.
    - **Example Code (`gensim`):
      ```python
      from gensim.models import Word2Vec
      # sentences = [[product_id_1, product_id_2], [product_id_1, product_id_3, ...]]
      model = Word2Vec(sentences, vector_size=128, window=5, min_count=2, workers=4)
      # Get the vector for a product
      vector = model.wv['some_product_id']
      ```

3.  **Vector Storage in MongoDB:**
    - Once the model is trained, extract the vector for each product.
    - **Action:** Update each document in the `products` collection with a new field, e.g., `productVector`, to store its learned embedding.
    - **Schema Example (`products` collection):
      ```json
      {
        "_id": ObjectId("..."),
        "title": "Wireless Headphones",
        "price": 150,
        "productVector": [0.12, -0.45, ..., 0.89] // The 128-dimensional vector
      }
      ```

### Phase 2: Implementing Vector Search in MongoDB Atlas

1.  **Create an Atlas Vector Search Index:**
    - In your MongoDB Atlas dashboard, create a new Vector Search index on the `products` collection.
    - **Index Definition:** Configure the index to target the `productVector` field. You will need to specify the vector dimensions (128 in our example) and the similarity metric (e.g., `cosine` or `euclidean`).
    - **Example Index JSON:
      ```json
      {
        "mappings": {
          "dynamic": true,
          "fields": {
            "productVector": {
              "type": "knnVector",
              "dimensions": 128,
              "similarity": "cosine"
            }
          }
        }
      }
      ```

2.  **Update the Recommendation Endpoint:**
    - Modify the `/api/recommend` endpoint in `recommendations.py`.
    - **Action:** Instead of heuristics, the endpoint will now perform a vector search query.
    - **Workflow:**
        a. Get the `videoId` from the request.
        b. Find the `productVector` of the main product associated with that video.
        c. Use the `_id` of the main product to query the `products` collection and get its `productVector`.
        d. Use this vector in a `$vectorSearch` aggregation pipeline stage to find the *k* nearest neighboring products (the most similar items).
    - **Example Aggregation Pipeline:
      ```python
      # Get the vector of the product the user is currently viewing
      source_vector = current_app.db.products.find_one({"_id": ObjectId(product_id)})['productVector']

      pipeline = [
          {
              "$vectorSearch": {
                  "index": "vector_index_name", // The name of your Atlas Vector Search index
                  "path": "productVector",
                  "queryVector": source_vector,
                  "numCandidates": 100, // Number of candidates to consider
                  "limit": 10 // Number of results to return
              }
          },
          {
              "$project": { "_id": 1, "title": 1, "price": 1, "score": { "$meta": "vectorSearchScore" } }
          }
      ]
      results = list(current_app.db.products.aggregate(pipeline))
      ```

### Phase 3: Deployment & Monitoring

1.  **Retraining Strategy:**
    - The model will become stale as new user data comes in.
    - **Plan:** Set up a scheduled task (e.g., a weekly cron job) to retrain the `item2vec` model and update the `productVector` fields in the database.

2.  **A/B Testing:**
    - Before fully switching, consider running an A/B test comparing the heuristic-based recommendations against the new vector-based ones to measure engagement and conversion rates.

This migration path allows for a smooth transition from a simple, rule-based system to a powerful, ML-driven recommendation engine, with MongoDB Atlas serving as both the operational database and the vector database.
