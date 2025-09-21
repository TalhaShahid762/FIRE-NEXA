import React from 'react';
import CustomHeader from '../components/CustomHeader';
import DiscoveryFeed from '../components/DiscoveryFeed';
import SellerCard from '../components/SellerCard';
import SmallVideoPlayer from '../components/SmallVideoPlayer';

const App = () => {
  return (
    <div className="bg-surface text-text-primary min-h-screen">
      <CustomHeader />
      <main className="container mx-auto px-4 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="aspect-w-16 aspect-h-9 bg-gray-300 dark:bg-zinc-800/30 rounded-lg mb-4"></div>
            <h2 className="text-2xl font-bold mb-2">Video Title Here</h2>
            <SellerCard />
            <div className="mt-4">
              <h3 className="text-xl font-bold mb-2">Products in this Video</h3>
              {/* Horizontal product carousel can be added here */}
            </div>
          </div>
          <div>
            <h3 className="text-xl font-bold mb-4">More to Discover</h3>
            <DiscoveryFeed />
          </div>
        </div>
      </main>
      {/* This would be conditionally rendered based on user interaction */}
      {/* <SmallVideoPlayer /> */}
    </div>
  );
};

export default App;
