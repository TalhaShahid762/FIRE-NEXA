import React from 'react';

const SmallVideoPlayer = () => {
  return (
    <div className="fixed bottom-4 right-4 w-64 h-36 bg-black rounded-lg shadow-lg z-20">
      <div className="w-full h-full bg-gray-700 rounded-lg"></div>
      <div className="absolute top-0 right-0 p-1">
        <button className="text-white">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <button className="absolute bottom-1 right-1 text-white text-xs bg-accent px-2 py-1 rounded">
        Show Products
      </button>
    </div>
  );
};

export default SmallVideoPlayer;