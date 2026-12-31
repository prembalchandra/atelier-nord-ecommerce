'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import type { HeroBannerSection } from '@/types/strapi';
import { resolveMediaUrl } from '@/lib/strapi';
import { ensureGsapRegistered, gsap, SplitText } from '@/lib/gsap';
import { Button } from '@/components/ui/Button';

export function HeroBanner({ data }: { data: HeroBannerSection }) {
  const scopeRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!ensureGsapRegistered() || !scopeRef.current) return;
    const ctx = gsap.context(() => {
      if (headlineRef.current) {
        try {
          const split = new SplitText(headlineRef.current, { type: 'words' });
          gsap.from(split.words, {
            y: 22,
            opacity: 0,
            duration: 0.7,
            stagger: 0.045,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          });
        } catch {
          gsap.from(headlineRef.current, {
            y: 18,
            opacity: 0,
            duration: 0.65,
            ease: 'power3.out',
          });
        }
      }
      gsap.from('.hero-stagger', {
        y: 14,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        delay: 0.15,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    }, scopeRef);
    return () => ctx.revert();
  }, []);

  if (data.isVisible === false) return null;

  const imageSrc = data.image
    ? resolveMediaUrl(data.image)
    : data.imageUrl || '/images/hero-living.webp';

  return (
    <section
      ref={scopeRef}
      id={data.anchorId || undefined}
      className="hero-section"
      aria-label={data.headline}
    >
      <div className="hero-frame">
        <div className="hero-media">
          <Image
            src={imageSrc}
            alt={data.imageAlt || data.headline}
            width={1920}
            height={1080}
            priority
            sizes="100vw"
          />
        </div>
        <div className="hero-scrim" aria-hidden="true" />
        <div className="container">
          <div className={`hero-content ${data.alignment === 'center' ? 'hero-content-center' : ''}`}>
            {data.eyebrow ? <span className="eyebrow hero-stagger">{data.eyebrow}</span> : null}
            <h1 ref={headlineRef} className="hero-headline">
              {data.headline}
            </h1>
            {data.subheadline ? (
              <p className="hero-subheadline hero-stagger">{data.subheadline}</p>
            ) : null}
            <div className="hero-actions hero-stagger">
              {data.primaryCta ? (
                <Button
                  href={data.primaryCta.href}
                  variant={data.primaryCta.variant || 'primary'}
                  size="lg"
                  isExternal={data.primaryCta.isExternal}
                >
                  {data.primaryCta.label}
                </Button>
              ) : null}
              {data.secondaryCta ? (
                <Button
                  href={data.secondaryCta.href}
                  variant={data.secondaryCta.variant || 'outline'}
                  size="lg"
                  isExternal={data.secondaryCta.isExternal}
                >
                  {data.secondaryCta.label}
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
