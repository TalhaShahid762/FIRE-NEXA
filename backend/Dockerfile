# Use an official Python runtime as a parent image
FROM python:3.9-slim

# Set the working directory in the container
WORKDIR /app

# Copy the dependencies file to the working directory
COPY requirements.txt .

# Install any needed packages specified in requirements.txt
# Use --no-cache-dir to reduce image size
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# Copy the content of the local src directory to the working directory
COPY . .

# Install Gunicorn for a production-ready web server
RUN pip install gunicorn

# Make port 5000 available to the world outside this container
EXPOSE 5000

# Define environment variables (can be overridden at runtime)
ENV FLASK_APP=app.py

# Run app.py when the container launches
# Use Gunicorn to run the Flask application
# The bind address 0.0.0.0 makes the server accessible from outside the container
CMD ["gunicorn", "--bind", "0.0.0.0:5000", "app:app"]
