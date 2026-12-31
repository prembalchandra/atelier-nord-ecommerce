'use client';

import { useEffect, useState } from 'react';
import type { FlashSaleSectionData } from '@/types/strapi';
import { getSocket } from '@/lib/socket';
import { ProductSwiper } from '@/components/product/ProductSwiper';
import { Button } from '@/components/ui/Button';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function calcTimeLeft(endsAt: string): TimeLeft {
  const diff = Math.max(0, new Date(endsAt).getTime() - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export function FlashSaleSection({
  data,
  currencySymbol = '$',
}: {
  data: FlashSaleSectionData;
  currencySymbol?: string;
}) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [viewers, setViewers] = useState(1);

  useEffect(() => {
    setTimeLeft(calcTimeLeft(data.endsAt));
    const timer = window.setInterval(() => {
      setTimeLeft(calcTimeLeft(data.endsAt));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [data.endsAt]);

  useEffect(() => {
    const socket = getSocket();
    socket.emit('flash-sale:join');
    const onViewers = (payload: { count?: number }) => {
      if (typeof payload?.count === 'number') setViewers(Math.max(1, payload.count));
    };
    socket.on('flash-sale:viewers', onViewers);
    return () => {
      socket.off('flash-sale:viewers', onViewers);
    };
  }, []);

  if (data.isVisible === false) return null;

  const products = (data.products || []).filter((p) => p.isVisible !== false).slice(0, 4);
  if (products.length === 0) return null;

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <section id="flash-sale" className="section-spacing">
      <div className="container">
        <div className="flash-sale-shell">
          <div className="flash-sale-top">
            <div className="section-heading-group">
              <div className="flash-meta-row">
                <span className="badge badge-accent">{data.badgeLabel}</span>
                {data.liveViewersLabel ? (
                  <span className="live-dot">
                    {viewers} {data.liveViewersLabel}
                  </span>
                ) : null}
              </div>
              <h2 className="section-title">{data.title}</h2>
              {data.subtitle ? <p className="section-subtitle">{data.subtitle}</p> : null}
            </div>

            <div className="countdown-group" aria-label="Flash sale countdown">
              <div className="countdown-box">
                <span className="countdown-num">{pad(timeLeft.days)}</span>
                <span className="countdown-label">Days</span>
              </div>
              <div className="countdown-box">
                <span className="countdown-num">{pad(timeLeft.hours)}</span>
                <span className="countdown-label">Hrs</span>
              </div>
              <div className="countdown-box">
                <span className="countdown-num">{pad(timeLeft.minutes)}</span>
                <span className="countdown-label">Min</span>
              </div>
              <div className="countdown-box">
                <span className="countdown-num">{pad(timeLeft.seconds)}</span>
                <span className="countdown-label">Sec</span>
              </div>
            </div>
          </div>

          <ProductSwiper
            products={products}
            currencySymbol={currencySymbol}
            showHeader={false}
            autoplay
          />

          {data.cta ? (
            <div className="product-card-actions">
              <Button href={data.cta.href} variant={data.cta.variant || 'primary'}>
                {data.cta.label}
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
