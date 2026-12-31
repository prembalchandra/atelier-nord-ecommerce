'use client';

import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import type { Product } from '@/types/product';
import { ProductSwiper } from '@/components/product/ProductSwiper';
import { Button } from '@/components/ui/Button';

export function WishlistClient({ currencySymbol = '$' }: { currencySymbol?: string }) {
  const { wishlist } = useCart();
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (wishlist.length === 0) {
      setProducts([]);
      return;
    }
    const base = (process.env.NEXT_PUBLIC_STRAPI_URL || 'http://localhost:1337').replace(/\/$/, '');
    fetch(`${base}/api/products?populate[images]=true&populate[category]=true&pagination[pageSize]=100`)
      .then((res) => res.json())
      .then((json) => {
        const list = (json?.data || []) as Product[];
        setProducts(list.filter((p) => wishlist.includes(p.slug)));
      })
      .catch(() => setProducts([]));
  }, [wishlist]);

  return (
    <section className="section-spacing">
      <div className="container">
        {wishlist.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon" aria-hidden="true">
              <Heart size={24} />
            </span>
            <h2 className="empty-state-title">Nothing saved yet</h2>
            <p className="empty-state-copy">
              Tap the heart icon on any product to build your personal studio collection.
            </p>
            <Button href="/shop" variant="primary">
              Explore Shop
            </Button>
          </div>
        ) : products.length === 0 ? (
          <div className="notice-banner">
            Loading your saved wishlist items…
          </div>
        ) : (
          <ProductSwiper
            products={products}
            currencySymbol={currencySymbol}
            eyebrow="Saved Archive"
            title="Your Wishlist Editions"
            autoplay={false}
          />
        )}
      </div>
    </section>
  );
}
