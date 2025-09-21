import React from 'react';
import Image from 'next/image';

const ProductCard = ({ product }) => {
  if (!product) {
    return null;
  }

  const { title, price, imageUrl, seller } = product;

  return (
    <div className="group relative max-w-sm rounded-lg border border-gray-200 bg-white shadow-md dark:border-gray-700 dark:bg-gray-800">
      <a href={`/product/${product.id}`}>
        <Image
          className="rounded-t-lg object-cover"
          src={imageUrl || '/placeholder-image.png'}
          alt={title}
          width={400}
          height={300}
        />
      </a>
      {seller && (
        <span className="absolute top-2 left-2 inline-block rounded-full bg-accent px-2 py-1 text-xs font-semibold text-white">
          {seller.name}
        </span>
      )}
      <div className="p-5">
        <a href={`/product/${product.id}`}>
          <h5 className="mb-2 text-xl font-bold tracking-tight text-gray-900 dark:text-white">
            {title}
          </h5>
        </a>
        <div className="flex items-center justify-between">
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            ${price.toFixed(2)}
          </p>
          <button
            aria-label={`Add ${title} to cart`}
            className="rounded-lg bg-accent px-5 py-2.5 text-center text-sm font-medium text-white hover:bg-accent/90 focus:outline-none focus:ring-4 focus:ring-accent/50"
          >
            Add to cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
