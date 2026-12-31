'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { Package, Search } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { formatPrice } from '@/lib/format';
import type { Order } from '@/types/order';
import { PageHeroBanner } from '@/sections/PageHeroBanner';

interface OrderLookupClientProps {
  currencySymbol?: string;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  imageUrl?: string;
  imageAlt?: string;
}

export function OrderLookupClient({
  currencySymbol = '$',
  eyebrow,
  title = 'Track Your Order',
  subtitle,
  imageUrl = '/images/cat-workspace.webp',
  imageAlt,
}: OrderLookupClientProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (!user?.id) {
      setRecentOrders([]);
      return;
    }
    try {
      const raw = localStorage.getItem(`atelier_orders_user_${user.id}`);
      setRecentOrders(raw ? (JSON.parse(raw) as Order[]) : []);
    } catch {
      setRecentOrders([]);
    }
  }, [user?.id]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim();
    if (!cleaned) return;
    router.push(`/order/${encodeURIComponent(cleaned)}`);
  };

  return (
    <>
      <PageHeroBanner
        eyebrow={eyebrow}
        title={title}
        subtitle={subtitle}
        imageUrl={imageUrl}
        imageAlt={imageAlt}
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: title }]}
      >
        <form onSubmit={handleSubmit} className="search-hero-form">
          <input
            type="text"
            required
            className="form-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter Order Number or Tracking ID"
            aria-label="Order number or tracking ID"
          />
          <button type="submit" className="btn btn-primary">
            <Search size={15} />
            <span>Track Order</span>
          </button>
        </form>
      </PageHeroBanner>

      <div className="container section-spacing">
        {recentOrders.length > 0 ? (
          <div className="checkout-section">
            <h2 className="checkout-section-title">Your Recent Orders</h2>
            {recentOrders.map((order) => (
              <div key={order.orderNumber} className="account-order-row">
                <div>
                  <p className="drawer-item-title">{order.orderNumber}</p>
                  <p className="drawer-item-sub">
                    {order.items.length} item(s) · {order.orderStatus}
                  </p>
                </div>
                <div className="toolbar-controls">
                  <span className="price-current">{formatPrice(order.totalAmount, currencySymbol)}</span>
                  <Link href={`/order/${order.orderNumber}`} className="btn btn-outline btn-sm">
                    View Live Status →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-state-icon" aria-hidden="true">
              <Package size={24} />
            </span>
            <h2 className="empty-state-title">Enter an order number to begin</h2>
            <p className="empty-state-copy">
              You can find your order number and tracking ID inside your order confirmation email or your Account dashboard.
            </p>
          </div>
        )}
      </div>
    </>
  );
}
