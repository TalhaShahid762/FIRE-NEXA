import React from 'react';
import ProductCard from '../../../components/ProductCard.js';
import { notFound } from 'next/navigation';

// Data fetching function for App Router
async function getData(videoId) {
  // In a real app, this should be in your .env file
  const API_BASE_URL = process.env.API_BASE_URL || 'http://127.0.0.1:5000';

  try {
    // We use { cache: 'no-store' } to ensure fresh data on every request,
    // which is the equivalent of getServerSideProps.
    const res = await fetch(`${API_BASE_URL}/api/videos/${videoId}`, { cache: 'no-store' });

    if (!res.ok) {
      if (res.status === 404) {
        // This will render the not-found.js file or a default 404 page
        notFound();
      }
      // Throw an error to be caught by the catch block
      throw new Error(`Failed to fetch video data, status: ${res.status}`);
    }

    const data = await res.json();
    return {
      videoData: data.video,
      relatedProducts: data.relatedProducts,
    };

  } catch (error) {
    console.error('Data Fetching Error:', error);
    // Return an object with an error property to be handled by the component
    return { error: 'Could not load video and product data. Please try again later.' };
  }
}

// This is an async Server Component
const WatchPage = async ({ params }) => {
  const { videoId } = params;
  const { videoData, relatedProducts, error } = await getData(videoId);

  // Handle data fetching errors
  if (error) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-100">
        <p className="text-xl text-red-600">{error}</p>
      </div>
    );
  }

  // If the API returns no video data, show a 404 page
  if (!videoData) {
    notFound();
  }

  const { playbackId, title } = videoData;
  const streamSrc = `https://customer-xyz.cloudflarestream.com/${playbackId}/iframe`;

  return (
    <main className="container mx-auto min-h-screen bg-white p-4 dark:bg-gray-900 md:p-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left Column: Video Player */}
        <div className="lg:col-span-2">
          <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black shadow-lg">
            {playbackId ? (
              <iframe
                src={streamSrc}
                className="absolute top-0 left-0 h-full w-full"
                style={{ border: 'none' }}
                allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
                allowFullScreen={true}
              ></iframe>
            ) : (
              <div className="flex h-full items-center justify-center bg-gray-700">
                <p className="text-white">Video could not be loaded.</p>
              </div>
            )}
          </div>
          <h1 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white md:text-3xl">
            {title || 'Untitled Video'}
          </h1>
        </div>

        {/* Right Column: Related Products */}
        <div className="lg:col-span-1">
          <h2 className="mb-4 text-xl font-bold text-gray-800 dark:text-gray-200">
            Shop this video
          </h2>
          <div className="flex flex-col space-y-4">
            {relatedProducts && relatedProducts.length > 0 ? (
              relatedProducts.map((product) => (
                <ProductCard key={product.id || product._id} product={product} />
              ))
            ) : (
              <p className="text-gray-500 dark:text-gray-400">
                No products found for this video.
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};

export default WatchPage;
