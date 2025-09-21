import React from 'react';
import ProductCard from '../components/ProductCard.js';
import VideoProductCard from '../components/VideoProductCard.js';

// Sample data for demonstration purposes
// In a real application, this would come from an API.
const sampleProduct1 = {
  id: 'prod_123',
  title: 'Futuristic Smartwatch',
  price: 299.99,
  imageUrl: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?q=80&w=1964&auto=format&fit=crop',
  seller: {
    name: 'TechGear',
  },
};

const sampleProduct2 = {
  id: 'prod_456',
  title: 'Wireless Hi-Fi Headphones',
  price: 149.50,
  imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=2070&auto=format&fit=crop',
  seller: {
    name: 'AudioPhile',
  },
};


const sampleVideoProduct = {
  id: 'vid_prod_789',
  title: 'Handcrafted Leather Wallet',
  price: 75.00,
  // Using a sample video URL from Pexels
  videoUrl: 'https://videos.pexels.com/video-files/3845814/3845814-sd_640_360_30fps.mp4',
  thumbnailUrl: 'https://images.pexels.com/videos/3845814/pictures/stop-motion-1985.jpg'
};

const sampleVideoProduct2 = {
    id: 'vid_prod_101',
    title: 'Minimalist Ceramic Vase',
    price: 45.00,
    videoUrl: 'https://videos.pexels.com/video-files/5993427/5993427-sd_640_360_25fps.mp4',
    thumbnailUrl: 'https://images.pexels.com/videos/5993427/pictures/stop-motion-3047.jpg'
};


const HomePage = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <main className="container mx-auto px-4 py-8">
        <h1 className="mb-8 text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white">
          Discover Our Products
        </h1>

        <section>
          <h2 className="mb-4 text-2xl font-bold text-gray-800 dark:text-gray-200">
            Featured Products
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <ProductCard product={sampleProduct1} />
            <ProductCard product={sampleProduct2} />
          </div>
        </section>

        <section className="mt-12">
          <h2 className="mb-4 text-2xl font-bold text-gray-800 dark:text-gray-200">
            Shop from Videos
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            <VideoProductCard product={sampleVideoProduct} />
            <VideoProductCard product={sampleVideoProduct2} />
            <VideoProductCard product={sampleVideoProduct} />
            <VideoProductCard product={sampleVideoProduct2} />
          </div>
        </section>
      </main>
    </div>
  );
};

export default HomePage;
