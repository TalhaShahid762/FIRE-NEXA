import React, { useState } from 'react';
import { getAuth } from 'firebase/auth';

// This is a simplified direct upload function.
// In a real app, you would use a more robust library like @mux/upchunk or a custom solution.
const directUpload = async (file, uploadUrl) => {
  const response = await fetch(uploadUrl, {
    method: 'PUT',
    body: file,
    headers: {
      'Content-Type': file.type,
    },
  });

  if (!response.ok) {
    throw new Error('Upload failed.');
  }
  // The response from a Cloudflare/Mux direct upload PUT will not contain data,
  // but the successful status indicates the upload is processing.
  return response;
};


const CreateProductForm = () => {
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [inventory, setInventory] = useState('');
  const [videoFile, setVideoFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const auth = getAuth();

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setVideoFile(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!videoFile) {
      setError('Please select a video file to upload.');
      return;
    }

    setUploading(true);
    setError('');
    setSuccess('');

    try {
      // Step 1: Get the Firebase ID token
      const token = await auth.currentUser.getIdToken();

      // Step 2: Call your backend to get a signed upload URL
      // This endpoint is responsible for telling the streaming service (Cloudflare/Mux)
      // that we want to create a new video. It returns a unique video ID and a URL
      // to which we can directly upload the video file from the browser.
      const createUploadResponse = await fetch('/api/videos/create_upload_token', { // Replace with your actual endpoint
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ fileName: videoFile.name }) // You might send the file name or other metadata
      });

      if (!createUploadResponse.ok) {
        throw new Error('Could not create upload token.');
      }

      const { uploadUrl, videoId } = await createUploadResponse.json();

      // Step 3: Directly upload the file from the browser to the provider's URL
      await directUpload(videoFile, uploadUrl);

      // At this point, the video is processing on the streaming provider's side.
      // We can now create the product in our database and associate it with the videoId.

      // Step 4: Create the product in your database
      const createProductResponse = await fetch('/api/products', { // Replace with your actual product creation endpoint
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          price: parseFloat(price),
          inventory: parseInt(inventory, 10),
          videoId: videoId, // Associate the product with the new video
        }),
      });

      if (!createProductResponse.ok) {
        throw new Error('Failed to create the product in the database.');
      }

      setSuccess(`Product "${title}" created successfully! Video is processing.`);
      // Reset form
      setTitle('');
      setPrice('');
      setInventory('');
      setVideoFile(null);
      e.target.reset();

    } catch (err) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl rounded-lg bg-white p-8 shadow-md">
      <h1 className="mb-6 text-2xl font-bold">Create New Product</h1>
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="mb-2 block font-bold">Product Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded border px-3 py-2"
            required
          />
        </div>
        <div className="mb-4 grid grid-cols-2 gap-4">
          <div>
            <label className="mb-2 block font-bold">Price</label>
            <input
              type="number"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full rounded border px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="mb-2 block font-bold">Inventory</label>
            <input
              type="number"
              value={inventory}
              onChange={(e) => setInventory(e.target.value)}
              className="w-full rounded border px-3 py-2"
              required
            />
          </div>
        </div>
        <div className="mb-6">
          <label className="mb-2 block font-bold">Product Video</label>
          <input
            type="file"
            accept="video/*"
            onChange={handleFileChange}
            className="w-full rounded border px-3 py-2"
            required
          />
          {videoFile && <p className="mt-2 text-sm text-gray-500">Selected: {videoFile.name}</p>}
        </div>

        {error && <p className="mb-4 text-center text-red-500">{error}</p>}
        {success && <p className="mb-4 text-center text-green-500">{success}</p>}

        <button
          type="submit"
          disabled={uploading}
          className={`w-full rounded px-4 py-2 font-bold text-white ${
            uploading ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'
          }`}
        >
          {uploading ? 'Uploading...' : 'Create Product'}
        </button>
      </form>
    </div>
  );
};

export default CreateProductForm;
