'use client';

import { useEffect, useState } from 'react';
import { getSocket } from '@/lib/socket';

interface LiveStockBadgeProps {
  slug: string;
  initialStock: number;
  showViewers?: boolean;
}

export function LiveStockBadge({
  slug,
  initialStock,
  showViewers = false,
}: LiveStockBadgeProps) {
  const [stock, setStock] = useState(initialStock);
  const [viewers, setViewers] = useState<number | null>(null);

  useEffect(() => {
    setStock(initialStock);
  }, [initialStock]);

  useEffect(() => {
    const socket = getSocket();
    socket.emit('product:join', slug);

    const handleStock = (payload: { slug?: string; stockQuantity?: number }) => {
      if (payload?.slug === slug && typeof payload.stockQuantity === 'number') {
        setStock(payload.stockQuantity);
      }
    };
    const handleViewers = (payload: { slug?: string; count?: number }) => {
      if (payload?.slug === slug && typeof payload.count === 'number') {
        setViewers(payload.count);
      }
    };

    socket.on('stock:updated', handleStock);
    if (showViewers) {
      socket.on('product:viewers', handleViewers);
    }

    return () => {
      socket.emit('product:leave', slug);
      socket.off('stock:updated', handleStock);
      socket.off('product:viewers', handleViewers);
    };
  }, [slug, showViewers]);

  const tone =
    stock <= 0 ? 'stock-badge-out' : stock <= 8 ? 'stock-badge-low' : 'stock-badge-in';
  const label =
    stock <= 0 ? 'Out of stock' : stock <= 8 ? `Only ${stock} left live` : `${stock} in stock`;

  return (
    <span className={`stock-badge ${tone}`} aria-live="polite">
      <span className="stock-dot" aria-hidden="true" />
      <span>{label}</span>
      {showViewers && viewers && viewers > 1 ? <span>· {viewers} viewing</span> : null}
    </span>
  );
}
