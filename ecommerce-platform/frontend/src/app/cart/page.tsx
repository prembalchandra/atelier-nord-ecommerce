'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { Trash2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/format';
import { validateCoupon } from '@/lib/strapi';
import type { Product } from '@/types/product';
import { Button } from '@/components/ui/Button';
import { PageHeroBanner } from '@/sections/PageHeroBanner';
import { ProductSwiper } from '@/components/product/ProductSwiper';

export default function CartPage() {
  const { items, subtotal, discountAmount, coupon, applyCoupon, updateQuantity, removeItem } =
    useCart();
  const [codeInput, setCodeInput] = useState(coupon?.code || '');
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [recommended, setRecommended] = useState<Product[]>([]);

  useEffect(() => {
    const base = (process.env.NEXT_PUBLIC_STRAPI_URL || 'http://localhost:1337').replace(/\/$/, '');
    fetch(`${base}/api/products?populate[images]=true&populate[category]=true&pagination[pageSize]=12`)
      .then((res) => res.json())
      .then((json) => setRecommended((json?.data || []) as Product[]))
      .catch(() => setRecommended([]));
  }, []);

  const handleApplyCoupon = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = codeInput.trim().toUpperCase();
    if (!cleaned) return;
    const found = await validateCoupon(cleaned);
    if (!found) {
      setCouponMessage('Coupon code not found or inactive.');
      return;
    }
    if (found.minOrderAmount && subtotal < found.minOrderAmount) {
      setCouponMessage(`Requires minimum order of ${formatPrice(found.minOrderAmount)}.`);
      return;
    }
    applyCoupon(found);
    setCouponMessage(`Applied ${found.code} (${found.description || 'discount applied'}).`);
  };

  const total = Math.max(0, subtotal - discountAmount);

  return (
    <>
      <PageHeroBanner
        eyebrow="Your Selection"
        title="Shopping Cart"
        subtitle="Review quantities, apply studio coupon codes, and verify real-time warehouse stock."
        imageUrl="/images/cat-ceramics.webp"
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Cart' }]}
        tone="navy"
      />

      <div className="container">
        {items.length === 0 ? (
          <div className="section-spacing">
            <div className="empty-state">
              <h2 className="empty-state-title">Your cart is empty</h2>
              <p className="empty-state-copy">
                Add items from the catalog and they will synchronize with live warehouse stock here.
              </p>
              <Button href="/shop" variant="primary">
                Continue Shopping
              </Button>
            </div>
          </div>
        ) : (
          <div className="commerce-grid">
            <div className="cart-table">
              {items.map((item) => (
                <div key={item.sku} className="cart-row">
                  <div className="cart-thumb">
                    <Image src={item.imageUrl} alt={item.title} width={140} height={140} />
                  </div>
                  <div>
                    <Link href={`/product/${item.slug}`} className="product-title">
                      {item.title}
                    </Link>
                    <p className="pdp-sku">
                      SKU: {item.sku}
                      {item.variantLabel ? ` · ${item.variantLabel}` : ''}
                    </p>
                    <div className="product-card-actions">
                      <div className="qty-control">
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => updateQuantity(item.sku, item.quantity - 1)}
                        >
                          −
                        </button>
                        <span className="qty-value">{item.quantity}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => updateQuantity(item.sku, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label={`Remove ${item.title}`}
                        onClick={() => removeItem(item.sku)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  <span className="price-current">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <aside className="summary-card">
              <h2 className="summary-title">Order Summary</h2>
              <div className="summary-line">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {discountAmount > 0 ? (
                <div className="summary-line">
                  <span>Discount ({coupon?.code})</span>
                  <span>−{formatPrice(discountAmount)}</span>
                </div>
              ) : null}
              <div className="summary-total">
                <span>Estimated Total</span>
                <span>{formatPrice(total)}</span>
              </div>

              <form onSubmit={handleApplyCoupon} className="coupon-row">
                <input
                  type="text"
                  className="form-input"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="Coupon code (e.g. NORD10)"
                  aria-label="Coupon code"
                />
                <button type="submit" className="btn btn-outline btn-sm">
                  Apply
                </button>
              </form>
              {couponMessage ? <p className="category-desc">{couponMessage}</p> : null}

              <Button href="/checkout" variant="primary" fullWidth size="lg">
                Proceed to Checkout
              </Button>
            </aside>
          </div>
        )}
      </div>

      {recommended.length > 0 ? (
        <ProductSwiper
          products={recommended}
          eyebrow="Complete Your Space"
          title="Recommended Editions"
          ctaLabel="Shop All"
          ctaHref="/shop"
          surface
          autoplay
        />
      ) : null}
    </>
  );
}
