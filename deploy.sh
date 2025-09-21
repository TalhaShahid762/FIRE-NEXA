#!/bin/bash

# This script is intended to be run on the backend server.
# It assumes Docker and Docker Compose are installed.

# Exit immediately if a command exits with a non-zero status.
set -e

# --- Configuration ---
# The name of your Docker Hub repository
DOCKER_REPO="your_dockerhub_username/firenexa-backend"
# The name of your running container
CONTAINER_NAME="firenexa-backend-container"

echo "Starting deployment of the backend..."

# 1. Pull the latest image from Docker Hub
echo "Pulling latest Docker image from $DOCKER_REPO..."
docker pull $DOCKER_REPO:latest

# 2. Stop and remove the existing container if it exists
# `docker ps -a -q -f name=$CONTAINER_NAME` checks for the container's existence.
if [ $(docker ps -a -q -f name=$CONTAINER_NAME) ]; then
    echo "Stopping and removing existing container: $CONTAINER_NAME"
    docker stop $CONTAINER_NAME
    docker rm $CONTAINER_NAME
fi

# 3. Run the new container from the updated image
echo "Starting new container from $DOCKER_REPO:latest..."
docker run -d \
  --name $CONTAINER_NAME \
  -p 5000:5000 \
  --restart always \
  # --- Environment Variables --- #
  # Load environment variables from a .env file located at /path/to/your/app/.env
  # This is a secure way to manage secrets on your server.
  # Make sure the .env file has the same variables as your local .env file.
  --env-file /path/to/your/app/.env \
  $DOCKER_REPO:latest

echo "Deployment finished successfully!"

# Optional: Clean up old, unused Docker images to save space
docker image prune -f
