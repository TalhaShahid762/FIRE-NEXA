import React from 'react';
import VideoProductCard from './VideoProductCard';

const DiscoveryFeed = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {/* Placeholder for VideoProductCard components */}
      <VideoProductCard />
      <VideoProductCard />
      <VideoProductCard />
      <VideoProductCard />
      <VideoProductCard />
      <VideoProductCard />
    </div>
  );
};

export default DiscoveryFeed;