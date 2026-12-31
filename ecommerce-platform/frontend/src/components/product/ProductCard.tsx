'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Heart, ShoppingBag } from 'lucide-react';
import type { Product } from '@/types/product';
import { useCart } from '@/context/CartContext';
import { formatPrice, getEffectivePrice, getProductPrimaryImage } from '@/lib/format';
import { Button } from '@/components/ui/Button';

interface ProductCardProps {
  product: Product;
  currencySymbol?: string;
  viewMode?: 'grid' | 'list';
}

export function ProductCard({
  product,
  currencySymbol = '$',
  viewMode = 'grid',
}: ProductCardProps) {
  const { addItem, toggleWishlist, wishlist } = useCart();
  const imageUrl = getProductPrimaryImage(product);
  const effectivePrice = getEffectivePrice(product);
  const hasDiscount = Boolean(product.discountPrice && product.discountPrice < product.price);
  const wished = wishlist.includes(product.slug);

  const handleAddToCart = () => {
    addItem({
      productId: String(product.documentId || product.id || product.slug),
      slug: product.slug,
      sku: product.sku,
      title: product.title,
      price: effectivePrice,
      originalPrice: hasDiscount ? product.price : undefined,
      quantity: 1,
      stockQuantity: product.stockQuantity,
      imageUrl,
    });
  };

  return (
    <article className={viewMode === 'list' ? 'product-card-list' : 'product-card'}>
      <div className="product-media">
        {product.badge ? (
          <span className="badge badge-accent product-badge-pos">{product.badge}</span>
        ) : hasDiscount ? (
          <span className="badge badge-accent product-badge-pos">
            -{Math.round(((product.price - effectivePrice) / product.price) * 100)}%
          </span>
        ) : null}

        <button
          type="button"
          className="icon-btn product-wishlist-pos"
          aria-label={wished ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
          aria-pressed={wished}
          onClick={() => toggleWishlist(product.slug)}
        >
          <Heart size={16} fill={wished ? 'currentColor' : 'none'} />
        </button>

        <Link href={`/product/${product.slug}`} aria-label={product.title}>
          <Image
            src={imageUrl}
            alt={product.title}
            width={600}
            height={600}
            loading="lazy"
            sizes={viewMode === 'list' ? '240px' : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw'}
          />
        </Link>
      </div>

      <div className="product-body">
        <div className="product-meta-top">
          <span>{product.category?.name || product.brand || ''}</span>
          {product.rating ? <span>★ {product.rating.toFixed(1)}</span> : null}
        </div>

        <Link href={`/product/${product.slug}`} className="product-title">
          {product.title}
        </Link>

        {viewMode === 'list' && product.shortDescription ? (
          <p className="category-desc">{product.shortDescription}</p>
        ) : null}

        <div className="product-price-row">
          <span className="price-current">{formatPrice(effectivePrice, currencySymbol)}</span>
          {hasDiscount ? (
            <span className="price-compare">{formatPrice(product.price, currencySymbol)}</span>
          ) : null}
        </div>

        <div className="product-card-actions">
          <Button
            variant="outline"
            size="sm"
            fullWidth
            disabled={product.stockQuantity <= 0}
            onClick={handleAddToCart}
          >
            <ShoppingBag size={14} />
            <span>{product.stockQuantity > 0 ? 'Add to Cart' : 'Sold Out'}</span>
          </Button>
        </div>
      </div>
    </article>
  );
}
