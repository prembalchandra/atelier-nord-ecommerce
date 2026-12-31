'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Trash2, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/format';
import { Button } from '@/components/ui/Button';

interface CartDrawerProps {
  currencySymbol: string;
  freeShippingThreshold: number;
}

export function CartDrawer({ currencySymbol, freeShippingThreshold }: CartDrawerProps) {
  const { items, subtotal, isDrawerOpen, closeDrawer, updateQuantity, removeItem } = useCart();

  if (!isDrawerOpen) return null;

  const remaining = Math.max(0, freeShippingThreshold - subtotal);

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeDrawer();
      }}
    >
      <aside className="drawer-panel">
        <div className="drawer-header">
          <h2 className="drawer-title">Your Cart ({items.reduce((s, i) => s + i.quantity, 0)})</h2>
          <button type="button" className="icon-btn" onClick={closeDrawer} aria-label="Close cart drawer">
            <X size={20} />
          </button>
        </div>

        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-title">Your cart is empty</p>
              <p className="empty-state-copy">Explore our curated studio catalog to add objects to your order.</p>
              <Button href="/shop" variant="primary" size="sm" onClick={closeDrawer}>
                Browse Shop
              </Button>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.sku} className="drawer-item">
                <div className="drawer-item-image">
                  <Image src={item.imageUrl} alt={item.title} width={120} height={120} loading="lazy" />
                </div>
                <div className="drawer-item-meta">
                  <Link href={`/product/${item.slug}`} className="drawer-item-title" onClick={closeDrawer}>
                    {item.title}
                  </Link>
                  {item.variantLabel ? (
                    <span className="drawer-item-sub">{item.variantLabel}</span>
                  ) : null}
                  <span className="drawer-item-sub">{formatPrice(item.price, currencySymbol)}</span>
                  <div className="drawer-item-row">
                    <div className="qty-control" aria-label={`Quantity for ${item.title}`}>
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label="Decrease quantity"
                        onClick={() => updateQuantity(item.sku, item.quantity - 1)}
                      >
                        −
                      </button>
                      <span className="qty-value">{item.quantity}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label="Increase quantity"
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
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 ? (
          <div className="drawer-footer">
            <p className="shipping-meter">
              {remaining > 0
                ? `Add ${formatPrice(remaining, currencySymbol)} more for complimentary express shipping.`
                : 'Your order qualifies for complimentary express shipping.'}
            </p>
            <div className="subtotal-row">
              <span>Subtotal</span>
              <span className="price-current">{formatPrice(subtotal, currencySymbol)}</span>
            </div>
            <Button href="/checkout" variant="primary" fullWidth onClick={closeDrawer}>
              Proceed to Checkout
            </Button>
            <Button href="/cart" variant="outline" fullWidth size="sm" onClick={closeDrawer}>
              View Full Cart
            </Button>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
