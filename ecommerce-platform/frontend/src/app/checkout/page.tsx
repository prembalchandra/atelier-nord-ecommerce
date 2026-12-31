'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { CheckCircle2, Lock } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { formatPrice } from '@/lib/format';
import { createOrderInStrapi } from '@/lib/strapi';
import type { Order } from '@/types/order';
import { Button } from '@/components/ui/Button';
import { PageHeroBanner } from '@/sections/PageHeroBanner';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, discountAmount, coupon, clearCart } = useCart();
  const { user } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [line1, setLine1] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('United States');
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express' | 'pickup'>('standard');
  const [paymentProvider, setPaymentProvider] = useState<'stripe' | 'razorpay' | 'cod'>('stripe');
  const [submitting, setSubmitting] = useState(false);

  const shippingFee =
    shippingMethod === 'pickup'
      ? 0
      : shippingMethod === 'express'
        ? subtotal >= 150
          ? 0
          : 28
        : 12;
  const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || items.length === 0 || submitting) {
      if (!user) router.push('/login?next=/checkout');
      return;
    }
    setSubmitting(true);

    const orderNumber = `AN-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const payload: Partial<Order> = {
      orderNumber,
      customerName: fullName.trim(),
      customerEmail: email.trim(),
      items,
      subtotal,
      discountAmount,
      shippingFee,
      totalAmount,
      couponCode: coupon?.code,
      shippingMethod,
      shippingAddress: {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        line1: line1.trim(),
        city: city.trim(),
        state: state.trim(),
        postalCode: postalCode.trim(),
        country: country.trim(),
      },
      paymentProvider,
      paymentStatus: paymentProvider === 'cod' ? 'pending' : 'paid',
      orderStatus: 'confirmed',
      statusHistory: [
        { status: 'confirmed', timestamp: new Date().toISOString(), note: 'Order confirmed' },
      ],
    };

    try {
      await createOrderInStrapi(payload);
    } catch {
      // Persist locally below so tracking page works even offline
    }

    // Trigger dynamic Order Confirmation email (placed)
    try {
      await fetch('/api/order-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'placed', order: payload }),
      });
    } catch {
      // Never block order confirmation redirect if email endpoint is offline
    }

    try {
      localStorage.setItem(`atelier_order_${orderNumber}`, JSON.stringify(payload));
      const historyKey = user?.id ? `atelier_orders_user_${user.id}` : 'atelier_orders_guest';
      const historyRaw = localStorage.getItem(historyKey);
      const history = historyRaw ? (JSON.parse(historyRaw) as Order[]) : [];
      localStorage.setItem(historyKey, JSON.stringify([payload, ...history].slice(0, 20)));
    } catch {
      // Ignore storage failures
    }

    clearCart();
    router.push(`/order/${orderNumber}`);
  };

  if (!user) {
    return (
      <>
        <PageHeroBanner
          eyebrow="Secure Checkout"
          title="Sign In to Order"
          subtitle="Orders require an active account so we can send confirmation emails and track delivery live."
          imageUrl="/images/promo-craft.webp"
          breadcrumbs={[
            { label: 'Home', href: '/' },
            { label: 'Cart', href: '/cart' },
            { label: 'Checkout' },
          ]}
        />
        <div className="container auth-shell">
          <div className="auth-split-card">
            <div className="auth-media-pane">
              <Image
                src="/images/promo-craft.webp"
                alt="Minimalist architectural studio craft materials"
                width={960}
                height={1080}
                priority
                sizes="(max-width: 860px) 100vw, 520px"
              />
              <div className="auth-media-scrim" aria-hidden="true" />
              <div className="auth-media-caption">
                <span className="auth-media-eyebrow">Protected Orders</span>
                <p className="auth-media-title">Account required to complete checkout.</p>
                <p className="auth-media-copy">
                  Sign in or create a free account to place your order and receive instant email confirmations.
                </p>
              </div>
            </div>

            <div className="auth-card">
              <div>
                <span className="eyebrow">Checkout Locked</span>
                <h2 className="auth-card-title">Please sign in first</h2>
              </div>
              <p className="category-desc">
                For your security, guest orders are disabled. Log in to place your order and track it live.
              </p>
              <ul className="auth-perks">
                <li><Lock size={15} /> Verified order ownership &amp; invoice history</li>
                <li><CheckCircle2 size={15} /> Automated order confirmation &amp; delivery emails</li>
                <li><CheckCircle2 size={15} /> Real-time WebSocket tracking in your dashboard</li>
              </ul>
              <Button href="/login?next=/checkout" variant="primary" size="lg" fullWidth>
                Sign In to Place Order
              </Button>
              <Button href="/register?next=/checkout" variant="outline" size="lg" fullWidth>
                Create Account
              </Button>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container section-spacing">
        <div className="empty-state">
          <h1 className="empty-state-title">No items to check out</h1>
          <p className="empty-state-copy">Add pieces to your shopping bag before completing checkout.</p>
          <Button href="/shop" variant="primary">
            Explore Catalog
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHeroBanner
        eyebrow="Secure Checkout"
        title="Complete Your Order"
        subtitle="Encrypted checkout with carbon-neutral delivery and live WebSocket order milestone tracking."
        imageUrl="/images/promo-craft.webp"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Cart', href: '/cart' },
          { label: 'Checkout' },
        ]}
        tone="navy"
      />

      <form onSubmit={handleSubmit} className="container commerce-grid">
        <div>
          <section className="checkout-section">
            <h2 className="checkout-section-title">Shipping Details</h2>
            <div className="form-grid-2">
              <div className="form-field">
                <label className="form-label" htmlFor="co-name">
                  Full Name
                </label>
                <input
                  id="co-name"
                  required
                  className="form-input"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="co-email">
                  Email
                </label>
                <input
                  id="co-email"
                  type="email"
                  required
                  className="form-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="co-phone">
                  Phone
                </label>
                <input
                  id="co-phone"
                  required
                  className="form-input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="co-country">
                  Country
                </label>
                <input
                  id="co-country"
                  required
                  className="form-input"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                />
              </div>
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="co-address">
                Street Address
              </label>
              <input
                id="co-address"
                required
                className="form-input"
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
              />
            </div>
            <div className="form-grid-2">
              <div className="form-field">
                <label className="form-label" htmlFor="co-city">
                  City
                </label>
                <input
                  id="co-city"
                  required
                  className="form-input"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="co-state">
                  State / Region
                </label>
                <input
                  id="co-state"
                  required
                  className="form-input"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="co-zip">
                  Postal Code
                </label>
                <input
                  id="co-zip"
                  required
                  className="form-input"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                />
              </div>
            </div>
          </section>

          <section className="checkout-section">
            <h2 className="checkout-section-title">Delivery Method</h2>
            {(
              [
                { id: 'standard', label: 'Standard Delivery (3–5 business days)', price: '$12' },
                {
                  id: 'express',
                  label: 'Express Insured Courier (1–2 business days)',
                  price: subtotal >= 150 ? 'Free' : '$28',
                },
                { id: 'pickup', label: 'Studio Showroom Pickup', price: 'Free' },
              ] as const
            ).map((opt) => (
              <label
                key={opt.id}
                className={`option-card ${shippingMethod === opt.id ? 'option-card-active' : ''}`}
              >
                <span className="filter-option">
                  <input
                    type="radio"
                    name="shipping"
                    checked={shippingMethod === opt.id}
                    onChange={() => setShippingMethod(opt.id)}
                  />
                  <span>{opt.label}</span>
                </span>
                <strong>{opt.price}</strong>
              </label>
            ))}
          </section>

          <section className="checkout-section">
            <h2 className="checkout-section-title">Payment Gateway</h2>
            {(
              [
                { id: 'stripe', label: 'Stripe (Cards, Apple Pay, Google Pay — Placeholder)' },
                { id: 'razorpay', label: 'Razorpay (UPI, Netbanking, Cards — Placeholder)' },
                { id: 'cod', label: 'Pay on Delivery' },
              ] as const
            ).map((opt) => (
              <label
                key={opt.id}
                className={`option-card ${paymentProvider === opt.id ? 'option-card-active' : ''}`}
              >
                <span className="filter-option">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentProvider === opt.id}
                    onChange={() => setPaymentProvider(opt.id)}
                  />
                  <span>{opt.label}</span>
                </span>
              </label>
            ))}
          </section>
        </div>

        <aside className="summary-card">
          <h2 className="summary-title">Order Summary</h2>
          {items.map((item) => (
            <div key={item.sku} className="summary-line">
              <span>
                {item.title} × {item.quantity}
              </span>
              <span>{formatPrice(item.price * item.quantity)}</span>
            </div>
          ))}
          <div className="summary-line">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          {discountAmount > 0 ? (
            <div className="summary-line">
              <span>Discount</span>
              <span>−{formatPrice(discountAmount)}</span>
            </div>
          ) : null}
          <div className="summary-line">
            <span>Shipping</span>
            <span>{shippingFee === 0 ? 'Free' : formatPrice(shippingFee)}</span>
          </div>
          <div className="summary-total">
            <span>Total</span>
            <span>{formatPrice(totalAmount)}</span>
          </div>
          <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={submitting}>
            {submitting ? 'Placing Order…' : 'Place Order'}
          </button>
        </aside>
      </form>
    </>
  );
}
