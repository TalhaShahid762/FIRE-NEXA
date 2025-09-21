import React from 'react';

const SellerCard = () => {
  return (
    <div className="flex items-center space-x-3 p-2 bg-gray-100 dark:bg-zinc-800/30 rounded-lg">
      <div className="w-12 h-12 rounded-full bg-gray-400"></div>
      <div className="flex-1">
        <div className="font-bold text-text-primary">Seller Name</div>
        <div className="text-text-secondary text-sm">4.8 ★</div>
      </div>
      <button className="bg-accent text-white px-4 py-2 rounded-lg hover:bg-opacity-90">
        Visit Store
      </button>
    </div>
  );
};

export default SellerCard;