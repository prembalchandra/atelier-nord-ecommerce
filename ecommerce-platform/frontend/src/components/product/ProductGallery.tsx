'use client';

import Image from 'next/image';
import { useState } from 'react';

interface ProductGalleryProps {
  images: string[];
  alt: string;
}

export function ProductGallery({ images, alt }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  const safeImages = images.length > 0 ? images : ['/images/prod-lamp.webp'];
  const activeSrc = safeImages[Math.min(activeIndex, safeImages.length - 1)];

  return (
    <div>
      <div
        className={`gallery-main ${zoomed ? 'gallery-main-zoomed' : ''}`}
        onClick={() => setZoomed((z) => !z)}
        role="button"
        tabIndex={0}
        aria-label={zoomed ? 'Zoom out product image' : 'Zoom in product image'}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setZoomed((z) => !z);
          }
        }}
      >
        <Image
          src={activeSrc}
          alt={alt}
          width={900}
          height={900}
          sizes="(max-width: 1024px) 100vw, 55vw"
          priority
        />
      </div>

      {safeImages.length > 1 ? (
        <div className="gallery-thumbs">
          {safeImages.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              className={`gallery-thumb ${idx === activeIndex ? 'gallery-thumb-active' : ''}`}
              onClick={() => {
                setActiveIndex(idx);
                setZoomed(false);
              }}
              aria-label={`View image ${idx + 1} of ${alt}`}
            >
              <Image
                src={src}
                alt={`${alt} view ${idx + 1}`}
                width={200}
                height={200}
                loading="lazy"
                sizes="160px"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
