'use client';

import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import type { Swiper as SwiperInstance } from 'swiper';
import 'swiper/css';
import 'swiper/css/pagination';
import type { Product } from '@/types/product';
import { ProductCard } from './ProductCard';
import { Button } from '@/components/ui/Button';

interface ProductSwiperProps {
  products: Product[];
  currencySymbol?: string;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaHref?: string;
  ctaVariant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  autoplay?: boolean;
  showHeader?: boolean;
  surface?: boolean;
  id?: string;
}

export function ProductSwiper({
  products,
  currencySymbol = '$',
  eyebrow,
  title,
  subtitle,
  ctaLabel,
  ctaHref,
  ctaVariant = 'outline',
  autoplay = true,
  showHeader = true,
  surface = false,
  id,
}: ProductSwiperProps) {
  const swiperRef = useRef<SwiperInstance | null>(null);
  const paginationElRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [totalSnaps, setTotalSnaps] = useState(0);

  const visible = (products || []).filter((p) => p.isVisible !== false);
  if (visible.length === 0) return null;

  // Only show prev/next buttons, dots & autoplay when strictly more than 4 cards exist
  const hasControls = visible.length > 4;

  const sliderContent = (
    <div className="pswiper-wrap">
      {hasControls ? (
        <>
          <Swiper
            modules={[Navigation, Pagination, Autoplay]}
            onSwiper={(instance) => {
              swiperRef.current = instance;
              setTotalSnaps(instance.snapGrid?.length || visible.length);
            }}
            onSlideChange={(instance) => {
              setActiveIndex(instance.realIndex);
            }}
            spaceBetween={24}
            slidesPerView={1.15}
            loop
            grabCursor
            autoplay={
              autoplay
                ? { delay: 4200, disableOnInteraction: false, pauseOnMouseEnter: true }
                : false
            }
            breakpoints={{
              560: { slidesPerView: 2, spaceBetween: 20 },
              900: { slidesPerView: 3, spaceBetween: 24 },
              1200: { slidesPerView: 4, spaceBetween: 24 },
            }}
            className="product-swiper-clean"
          >
            {visible.map((product) => (
              <SwiperSlide key={product.slug} className="product-swiper-slide">
                <ProductCard product={product} currencySymbol={currencySymbol} />
              </SwiperSlide>
            ))}
          </Swiper>

          <div className="pswiper-bottom-bar" aria-label="Slider navigation">
            <button
              type="button"
              className="carousel-arrow-btn"
              aria-label="Previous products"
              onClick={() => swiperRef.current?.slidePrev()}
            >
              <ChevronLeft size={18} />
            </button>

            <div ref={paginationElRef} className="pswiper-dots" role="tablist" aria-label="Slide indicators">
              {Array.from({ length: Math.min(visible.length, Math.max(totalSnaps, visible.length)) }).map(
                (_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={activeIndex === idx}
                    aria-label={`Go to slide ${idx + 1}`}
                    className={`pswiper-dot ${activeIndex === idx ? 'pswiper-dot-active' : ''}`}
                    onClick={() => swiperRef.current?.slideToLoop(idx)}
                  />
                ),
              )}
            </div>

            <button
              type="button"
              className="carousel-arrow-btn"
              aria-label="Next products"
              onClick={() => swiperRef.current?.slideNext()}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </>
      ) : (
        <div className="product-grid">
          {visible.map((product) => (
            <ProductCard key={product.slug} product={product} currencySymbol={currencySymbol} />
          ))}
        </div>
      )}
    </div>
  );

  if (!showHeader) {
    return sliderContent;
  }

  return (
    <section id={id} className={`section-spacing ${surface ? 'section-surface' : ''}`}>
      <div className="container">
        <div className="section-header">
          <div className="section-heading-group">
            {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
            {title ? <h2 className="section-title">{title}</h2> : null}
            {subtitle ? <p className="section-subtitle">{subtitle}</p> : null}
          </div>

          {ctaLabel && ctaHref ? (
            <Button href={ctaHref} variant={ctaVariant}>
              {ctaLabel}
            </Button>
          ) : null}
        </div>

        {sliderContent}
      </div>
    </section>
  );
}
