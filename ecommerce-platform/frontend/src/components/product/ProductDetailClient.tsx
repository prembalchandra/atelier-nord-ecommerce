'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Heart, ShieldCheck, Truck } from 'lucide-react';
import type { Product } from '@/types/product';
import { useCart } from '@/context/CartContext';
import { formatPrice, getEffectivePrice, getProductGallery } from '@/lib/format';
import { submitProductReview } from '@/lib/strapi';
import { ProductGallery } from './ProductGallery';
import { LiveStockBadge } from './LiveStockBadge';
import { RichContent } from '@/components/cms/RichContent';
import { Button } from '@/components/ui/Button';

interface ProductDetailClientProps {
  product: Product;
  currencySymbol: string;
  freeShippingThreshold: number;
}

export function ProductDetailClient({
  product,
  currencySymbol,
  freeShippingThreshold,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { addItem, toggleWishlist, wishlist } = useCart();
  const variants = product.variants || [];
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'specs' | 'reviews'>('specs');
  const [postalCode, setPostalCode] = useState('');
  const [shippingEstimate, setShippingEstimate] = useState<string | null>(null);
  const [reviewText, setReviewText] = useState('');
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewStatus, setReviewStatus] = useState<string | null>(null);

  const selectedVariant = variants[selectedVariantIdx] || null;
  const basePrice = getEffectivePrice(product);
  const finalPrice = basePrice + (selectedVariant?.priceDelta || 0);
  const comparePrice = product.price + (selectedVariant?.priceDelta || 0);
  const activeStock = selectedVariant?.stockQuantity ?? product.stockQuantity;
  const activeSku = selectedVariant?.sku || product.sku;
  const gallery = getProductGallery(product);
  const wished = wishlist.includes(product.slug);

  const handleAdd = (goCheckout = false) => {
    addItem({
      productId: String(product.documentId || product.id || product.slug),
      slug: product.slug,
      sku: activeSku,
      title: product.title,
      variantLabel: selectedVariant?.label,
      price: finalPrice,
      originalPrice: product.discountPrice ? comparePrice : undefined,
      quantity,
      stockQuantity: activeStock,
      imageUrl: gallery[0],
    });
    if (goCheckout) {
      router.push('/checkout');
    }
  };

  const handleEstimate = (e: FormEvent) => {
    e.preventDefault();
    if (!postalCode.trim()) return;
    setShippingEstimate(
      `Estimated delivery to ${postalCode.trim().toUpperCase()}: 2–4 business days (insured carbon-neutral courier).`,
    );
  };

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewText.trim()) return;
    const saved = await submitProductReview({
      product: String(product.documentId || product.id),
      authorName: reviewName.trim(),
      rating: reviewRating,
      comment: reviewText.trim(),
    });
    if (saved) {
      setReviewStatus('Thank you! Your review has been submitted for publication.');
      setReviewName('');
      setReviewText('');
    } else {
      setReviewStatus('Could not reach Strapi API right now. Your review was not saved.');
    }
  };

  return (
    <>
      <div className="pdp-grid">
        <ProductGallery images={gallery} alt={product.title} />

        <div className="pdp-info">
          <div>
            {product.category ? <span className="eyebrow">{product.category.name}</span> : null}
            <h2 className="pdp-title">{product.title}</h2>
            <p className="pdp-sku">
              SKU: {activeSku} {product.brand ? `· ${product.brand}` : ''}
            </p>
          </div>

          <div className="pdp-price-block">
            <span className="pdp-price">{formatPrice(finalPrice, currencySymbol)}</span>
            {product.discountPrice && product.discountPrice < product.price ? (
              <span className="price-compare">{formatPrice(comparePrice, currencySymbol)}</span>
            ) : null}
          </div>

          <LiveStockBadge slug={product.slug} initialStock={activeStock} showViewers />

          <RichContent content={product.description || product.shortDescription} className="pdp-desc" />

          {variants.length > 0 ? (
            <div className="variant-group">
              <span className="form-label">
                Option: {selectedVariant?.label}
              </span>
              <div className="variant-options">
                {variants.map((variant, idx) => (
                  <button
                    key={variant.sku}
                    type="button"
                    className={`variant-pill ${idx === selectedVariantIdx ? 'variant-pill-active' : ''}`}
                    onClick={() => {
                      setSelectedVariantIdx(idx);
                      setQuantity(1);
                    }}
                  >
                    {variant.label}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="pdp-buy-row">
            <div className="qty-control" aria-label="Quantity selector">
              <button
                type="button"
                className="qty-btn"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                −
              </button>
              <span className="qty-value">{quantity}</span>
              <button
                type="button"
                className="qty-btn"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(Math.max(1, activeStock), q + 1))}
              >
                +
              </button>
            </div>

            <Button
              variant="primary"
              disabled={activeStock <= 0}
              onClick={() => handleAdd(false)}
            >
              {activeStock > 0 ? 'Add to Cart' : 'Out of Stock'}
            </Button>

            <Button
              variant="secondary"
              disabled={activeStock <= 0}
              onClick={() => handleAdd(true)}
            >
              Buy Now
            </Button>

            <button
              type="button"
              className="btn btn-outline"
              aria-label="Toggle wishlist"
              aria-pressed={wished}
              onClick={() => toggleWishlist(product.slug)}
            >
              <Heart size={16} fill={wished ? 'currentColor' : 'none'} />
            </button>
          </div>

          <div className="pdp-meta-box">
            <p className="filter-option">
              <Truck size={16} />
              <span>
                Free express delivery on orders over {formatPrice(freeShippingThreshold, currencySymbol)}
              </span>
            </p>
            <p className="filter-option">
              <ShieldCheck size={16} />
              <span>5-year studio warranty &amp; 30-day complimentary returns</span>
            </p>
            <form onSubmit={handleEstimate} className="coupon-row">
              <input
                type="text"
                className="form-input"
                placeholder="Enter postal code for ETA"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                aria-label="Postal code for shipping estimate"
              />
              <button type="submit" className="btn btn-outline btn-sm">
                Estimate
              </button>
            </form>
            {shippingEstimate ? <p className="category-desc">{shippingEstimate}</p> : null}
          </div>
        </div>
      </div>

      <section className="section-spacing">
        <div className="tabs-bar" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'specs'}
            className={`tab-btn ${activeTab === 'specs' ? 'tab-btn-active' : ''}`}
            onClick={() => setActiveTab('specs')}
          >
            Specifications
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'reviews'}
            className={`tab-btn ${activeTab === 'reviews' ? 'tab-btn-active' : ''}`}
            onClick={() => setActiveTab('reviews')}
          >
            Reviews ({product.reviews?.length || product.reviewCount || 0})
          </button>
        </div>

        {activeTab === 'specs' ? (
          <table className="spec-table">
            <tbody>
              {(product.specifications || []).map((spec) => (
                <tr key={spec.key}>
                  <td>{spec.key}</td>
                  <td>{spec.value}</td>
                </tr>
              ))}
              {!product.specifications || product.specifications.length === 0 ? (
                <tr>
                  <td>SKU</td>
                  <td>{product.sku}</td>
                </tr>
              ) : null}
            </tbody>
          </table>
        ) : (
          <div>
            {(product.reviews || []).map((review, idx) => (
              <article key={`${review.authorName}-${idx}`} className="review-card">
                <div className="stars-row">{'★'.repeat(review.rating)}</div>
                {review.title ? <h3 className="product-title">{review.title}</h3> : null}
                <p className="category-desc">{review.comment}</p>
                <p className="pdp-sku">
                  {review.authorName}
                  {review.verifiedPurchase ? ' · Verified Purchase' : ''}
                </p>
              </article>
            ))}

            <form onSubmit={handleReviewSubmit} className="checkout-section">
              <h3 className="checkout-section-title">Write a Review</h3>
              <div className="form-grid-2">
                <div className="form-field">
                  <label className="form-label" htmlFor="rev-name">
                    Name
                  </label>
                  <input
                    id="rev-name"
                    type="text"
                    required
                    className="form-input"
                    value={reviewName}
                    onChange={(e) => setReviewName(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="rev-rating">
                    Rating
                  </label>
                  <select
                    id="rev-rating"
                    className="form-select"
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                  >
                    <option value={5}>5 Stars</option>
                    <option value={4}>4 Stars</option>
                    <option value={3}>3 Stars</option>
                    <option value={2}>2 Stars</option>
                    <option value={1}>1 Star</option>
                  </select>
                </div>
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="rev-comment">
                  Review
                </label>
                <textarea
                  id="rev-comment"
                  required
                  className="form-textarea"
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-sm">
                Submit Review
              </button>
              {reviewStatus ? <p className="category-desc">{reviewStatus}</p> : null}
            </form>
          </div>
        )}
      </section>
    </>
  );
}
