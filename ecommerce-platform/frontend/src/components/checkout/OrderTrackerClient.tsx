'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Home, MapPin, Package, Search, Truck } from 'lucide-react';
import { getSocket } from '@/lib/socket';
import { formatPrice } from '@/lib/format';
import type { Order, OrderStatus } from '@/types/order';
import { PageHeroBanner } from '@/sections/PageHeroBanner';
import { Button } from '@/components/ui/Button';

const ORDER_STEPS: Array<{ key: OrderStatus; label: string; desc: string }> = [
  { key: 'confirmed', label: 'Confirmed', desc: 'Order received & payment verified' },
  { key: 'packed', label: 'Packed', desc: 'Inspected and boxed in molded pulp' },
  { key: 'shipped', label: 'Shipped', desc: 'Handed to insured carbon-neutral carrier' },
  { key: 'out_for_delivery', label: 'Out for Delivery', desc: 'Courier en route to your address' },
  { key: 'delivered', label: 'Delivered', desc: 'Signed and received safely' },
];

function StepIcon({ status }: { status: OrderStatus }) {
  switch (status) {
    case 'confirmed':
      return <CheckCircle2 size={17} />;
    case 'packed':
      return <Package size={17} />;
    case 'shipped':
      return <Truck size={17} />;
    case 'out_for_delivery':
      return <MapPin size={17} />;
    default:
      return <Home size={17} />;
  }
}

interface ActivityLog {
  status: OrderStatus;
  time: string;
  note: string;
}

export function OrderTrackerClient({
  orderNumber,
  initialOrder,
  currencySymbol = '$',
}: {
  orderNumber: string;
  initialOrder: Order | null;
  currencySymbol?: string;
}) {
  const router = useRouter();
  const [lookupInput, setLookupInput] = useState(orderNumber);
  const [order, setOrder] = useState<Order | null>(initialOrder);
  const [status, setStatus] = useState<OrderStatus>(initialOrder?.orderStatus || 'confirmed');
  const [wsConnected, setWsConnected] = useState(false);
  const [emailBanner, setEmailBanner] = useState<string | null>(null);
  const [deliveredEmailSent, setDeliveredEmailSent] = useState(false);
  const [activity, setActivity] = useState<ActivityLog[]>([
    {
      status: initialOrder?.orderStatus || 'confirmed',
      time: new Date().toLocaleTimeString(),
      note: 'Order tracking session initialized.',
    },
  ]);

  useEffect(() => {
    setLookupInput(orderNumber);
  }, [orderNumber]);

  useEffect(() => {
    if (!order) {
      try {
        const localRaw = localStorage.getItem(`atelier_order_${orderNumber}`);
        if (localRaw) {
          const parsed = JSON.parse(localRaw) as Order;
          setOrder(parsed);
          setStatus(parsed.orderStatus);
        }
      } catch {
        // Ignore storage errors
      }
    }
  }, [order, orderNumber]);

  useEffect(() => {
    const socket = getSocket();
    const onConnect = () => setWsConnected(true);
    const onDisconnect = () => setWsConnected(false);
    const onOrderUpdate = (payload: {
      orderNumber?: string;
      orderStatus?: OrderStatus;
      updatedAt?: string;
    }) => {
      if (payload?.orderNumber === orderNumber && payload.orderStatus) {
        setStatus(payload.orderStatus);
        const stepMeta = ORDER_STEPS.find((s) => s.key === payload.orderStatus);
        setActivity((prev) => [
          {
            status: payload.orderStatus!,
            time: new Date(payload.updatedAt || Date.now()).toLocaleTimeString(),
            note: stepMeta?.desc || `Status changed to ${payload.orderStatus}`,
          },
          ...prev,
        ]);
      }
    };

    setWsConnected(socket.connected);
    socket.emit('order:join', orderNumber);
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('order:updated', onOrderUpdate);

    return () => {
      socket.emit('order:leave', orderNumber);
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('order:updated', onOrderUpdate);
    };
  }, [orderNumber]);

  const currentIdx = Math.max(
    0,
    ORDER_STEPS.findIndex((step) => step.key === status),
  );
  const progressPct = Math.round((currentIdx / (ORDER_STEPS.length - 1)) * 100);

  const sendDeliveredNotification = async (targetOrder: Order | null) => {
    if (deliveredEmailSent || !targetOrder?.customerEmail) return;
    setDeliveredEmailSent(true);
    try {
      const res = await fetch('/api/order-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'delivered',
          order: { ...targetOrder, orderNumber, orderStatus: 'delivered' },
        }),
      });
      const data = await res.json();
      if (data?.message) setEmailBanner(data.message);
    } catch {
      // Silent fallback
    }
  };

  const simulateAdvance = () => {
    const nextIdx = Math.min(ORDER_STEPS.length - 1, currentIdx + 1);
    const nextStep = ORDER_STEPS[nextIdx];
    const socket = getSocket();
    socket.emit('order:simulate-next', { orderNumber, nextStatus: nextStep.key });
    setStatus(nextStep.key);
    setActivity((prev) => [
      {
        status: nextStep.key,
        time: new Date().toLocaleTimeString(),
        note: nextStep.desc,
      },
      ...prev,
    ]);
    if (nextStep.key === 'delivered') {
      void sendDeliveredNotification(order);
    }
  };

  const handleLookup = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = lookupInput.trim();
    if (!trimmed) return;
    router.push(`/order/${encodeURIComponent(trimmed)}`);
  };

  return (
    <>
      <PageHeroBanner
        eyebrow="Real-Time Order Tracking"
        title={`Order ${orderNumber}`}
        subtitle="Enter any order number below to inspect live milestones pushed over WebSockets directly from fulfillment."
        imageUrl="/images/cat-workspace.webp"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Track Order' },
          { label: orderNumber },
        ]}
      >
        <form onSubmit={handleLookup} className="search-hero-form">
          <input
            type="text"
            className="form-input"
            value={lookupInput}
            onChange={(e) => setLookupInput(e.target.value)}
            placeholder="Enter order number (e.g. AN-2026-1042)"
            aria-label="Order number lookup"
          />
          <button type="submit" className="btn btn-primary">
            <Search size={15} />
            <span>Track</span>
          </button>
        </form>
      </PageHeroBanner>

      <div className="container section-spacing">
        {emailBanner ? (
          <div className="notice-banner notice-banner-success" role="status">
            {emailBanner}
          </div>
        ) : null}

        <div className="tracking-meta-grid">
          <div className="tracking-meta-card">
            <span className="form-label">Current Status</span>
            <strong className="tracking-meta-val">{ORDER_STEPS[currentIdx]?.label}</strong>
            <span className={`live-dot ${wsConnected ? '' : 'live-dot-idle'}`}>
              {wsConnected ? 'WebSocket Live' : 'Ready to Sync'}
            </span>
          </div>
          <div className="tracking-meta-card">
            <span className="form-label">Tracking Number</span>
            <strong className="tracking-meta-val pdp-sku">
              {order?.trackingNumber || `AN-TRK-${orderNumber.replace(/\D/g, '').slice(-6) || '849201'}`}
            </strong>
            <span className="category-desc">Insured Carbon-Neutral Courier</span>
          </div>
          <div className="tracking-meta-card">
            <span className="form-label">Estimated Delivery</span>
            <strong className="tracking-meta-val">
              {order?.estimatedDelivery || '2–4 Business Days'}
            </strong>
            <span className="category-desc">Signature optional on arrival</span>
          </div>
          <div className="tracking-meta-card">
            <span className="form-label">Payment Status</span>
            <strong className="tracking-meta-val">
              {(order?.paymentStatus || 'paid').toUpperCase()}
            </strong>
            <span className="category-desc">{order?.paymentProvider || 'Stripe'} Checkout</span>
          </div>
        </div>

        <div className="tracking-hero">
          <div className="tracking-header">
            <div>
              <div className="tracking-badge-row">
                <span className="eyebrow">Shipment Journey</span>
                <span className="badge badge-neutral">
                  Step {currentIdx + 1} of {ORDER_STEPS.length}
                </span>
              </div>
              <h2 className="tracking-hero-title">
                {ORDER_STEPS[currentIdx]?.label}
              </h2>
              <p className="category-desc">{ORDER_STEPS[currentIdx]?.desc}</p>
            </div>
            <div className="tracking-header-right">
              <div className="tracking-pct-pill">
                <strong className="tracking-pct-num">{progressPct}%</strong>
                <span className="tracking-pct-label">Complete</span>
              </div>
              {currentIdx < ORDER_STEPS.length - 1 ? (
                <button type="button" className="btn btn-primary btn-sm" onClick={simulateAdvance}>
                  Next Milestone →
                </button>
              ) : (
                <span className="badge badge-success">Completed</span>
              )}
            </div>
          </div>

          <div className="tracking-stepper-wrap">
            <progress
              className="tracking-connector-progress"
              value={progressPct}
              max={100}
              aria-label="Order progress"
            />

            <div className="tracking-steps" role="list" aria-label="Order progress timeline">
              {ORDER_STEPS.map((step, idx) => {
                const done = idx < currentIdx;
                const current = idx === currentIdx;
                return (
                  <div
                    key={step.key}
                    role="listitem"
                    className={`tracking-step ${done ? 'tracking-step-done' : ''} ${current ? 'tracking-step-current' : ''}`}
                  >
                    <span className="tracking-circle">
                      <StepIcon status={step.key} />
                    </span>
                    <span className="tracking-step-num">0{idx + 1}</span>
                    <span className="tracking-label">{step.label}</span>
                    <span className="tracking-step-desc">{step.desc}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="commerce-grid">
          <div className="checkout-section">
            <h2 className="checkout-section-title">Live Activity Feed</h2>
            <div className="activity-list">
              {activity.map((entry, idx) => (
                <div key={`${entry.status}-${idx}`} className="activity-item">
                  <span className="activity-dot" aria-hidden="true" />
                  <div>
                    <p className="drawer-item-title">
                      {ORDER_STEPS.find((s) => s.key === entry.status)?.label || entry.status}
                    </p>
                    <p className="category-desc">{entry.note}</p>
                  </div>
                  <span className="pdp-sku">{entry.time}</span>
                </div>
              ))}
            </div>

            {order?.items && order.items.length > 0 ? (
              <>
                <h2 className="checkout-section-title">Items in This Shipment</h2>
                {order.items.map((item) => (
                  <div key={item.sku} className="account-order-row">
                    <div>
                      <p className="drawer-item-title">{item.title}</p>
                      <p className="drawer-item-sub">
                        Qty {item.quantity} {item.variantLabel ? `· ${item.variantLabel}` : ''}
                      </p>
                    </div>
                    <span className="price-current">
                      {formatPrice(item.price * item.quantity, currencySymbol)}
                    </span>
                  </div>
                ))}
              </>
            ) : null}
          </div>

          <aside className="summary-card">
            <h2 className="summary-title">
              {order ? 'Invoice Summary' : 'Need Assistance?'}
            </h2>
            {order ? (
              <>
                <div className="summary-line">
                  <span>Subtotal</span>
                  <span>{formatPrice(order.subtotal, currencySymbol)}</span>
                </div>
                {order.discountAmount > 0 ? (
                  <div className="summary-line">
                    <span>Discount</span>
                    <span>−{formatPrice(order.discountAmount, currencySymbol)}</span>
                  </div>
                ) : null}
                <div className="summary-line">
                  <span>Shipping ({order.shippingMethod})</span>
                  <span>
                    {order.shippingFee === 0 ? 'Free' : formatPrice(order.shippingFee, currencySymbol)}
                  </span>
                </div>
                <div className="summary-total">
                  <span>Total</span>
                  <span>{formatPrice(order.totalAmount, currencySymbol)}</span>
                </div>
                <div className="address-card">
                  <strong>{order.shippingAddress.fullName}</strong>
                  <p>{order.shippingAddress.line1}</p>
                  <p>
                    {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                    {order.shippingAddress.postalCode}
                  </p>
                </div>
              </>
            ) : (
              <p className="category-desc">
                Orders placed in checkout are saved automatically in Strapi 5 &amp; local history. Use the lookup bar above to check any order ID.
              </p>
            )}
            <Button href="/contact" variant="outline" fullWidth size="sm">
              Contact Studio Concierge
            </Button>
            <Button href="/shop" variant="primary" fullWidth size="sm">
              Continue Shopping
            </Button>
          </aside>
        </div>
      </div>
    </>
  );
}
