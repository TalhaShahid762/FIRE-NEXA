import React from 'react';

const CustomHeader = () => {
  return (
    <header className="fixed top-0 left-0 w-full bg-surface z-10 shadow-md">
      <div className="container mx-auto px-4 py-2 flex justify-between items-center">
        <div className="flex items-center">
          <h1 className="text-2xl font-bold text-accent">FireNexa</h1>
        </div>
        <div className="flex-1 max-w-xl">
          <input
            type="text"
            placeholder="Search products and videos..."
            className="w-full px-4 py-2 rounded-full bg-gray-200 dark:bg-zinc-800/30 border border-gray-300 dark:border-neutral-800 focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
        <div className="flex items-center space-x-4">
          <button className="text-primary hover:text-accent">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </button>
          <button className="text-primary hover:text-accent">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4z" />
            </svg>
          </button>
          <div className="w-8 h-8 rounded-full bg-gray-400"></div>
        </div>
      </div>
    </header>
  );
};

export default CustomHeader;