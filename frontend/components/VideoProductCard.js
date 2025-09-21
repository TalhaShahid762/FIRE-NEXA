import React from 'react';
import Link from 'next/link';

const VideoProductCard = ({ product }) => {
  if (!product) {
    return null;
  }

  const { title, price, videoUrl, id } = product;

  return (
    <Link href={`/product/${id}`}>
      <div className="group relative aspect-video w-full cursor-pointer overflow-hidden rounded-lg shadow-lg">
        <video
          className="h-full w-full object-cover transition-transform duration-300 ease-in-out group-hover:scale-110"
          src={videoUrl}
          autoPlay
          loop
          muted
          playsInline
          // Adding a poster image is good practice for performance and UX
          // poster={product.thumbnailUrl}
        ></video>
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute bottom-0 left-0 p-4">
          <h3 className="font-bold text-white drop-shadow-md">{title}</h3>
          <p className="text-lg font-semibold text-accent drop-shadow-md">${price.toFixed(2)}</p>
        </div>
      </div>
    </Link>
  );
};

export default VideoProductCard;
