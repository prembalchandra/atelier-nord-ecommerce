'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, type ReactNode } from 'react';
import { ensureGsapRegistered, gsap } from '@/lib/gsap';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeroBannerProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  imageUrl?: string;
  imageAlt?: string;
  breadcrumbs?: BreadcrumbItem[];
  tone?: 'navy' | 'ivory';
  meta?: string;
  children?: ReactNode;
}

export function PageHeroBanner({
  eyebrow,
  title,
  subtitle,
  imageUrl = '/images/promo-craft.webp',
  imageAlt,
  breadcrumbs,
  tone = 'ivory',
  meta,
  children,
}: PageHeroBannerProps) {
  const scopeRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!ensureGsapRegistered() || !scopeRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.phb-animate', {
        y: 18,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, scopeRef);
    return () => ctx.revert();
  }, [title]);

  return (
    <section
      ref={scopeRef}
      className="page-hero page-hero-ivory"
      aria-label={title}
    >
      <div className="page-hero-media">
        <Image
          src={imageUrl}
          alt={imageAlt || title}
          width={1920}
          height={900}
          priority
          sizes="100vw"
        />
      </div>
      <div className="page-hero-scrim" aria-hidden="true" />
      <div className="container page-hero-inner">
        {breadcrumbs && breadcrumbs.length > 0 ? (
          <nav className="page-hero-crumbs phb-animate" aria-label="Breadcrumb">
            {breadcrumbs.map((crumb, idx) => (
              <span key={`${crumb.label}-${idx}`} className="crumb-entry">
                {crumb.href ? (
                  <Link href={crumb.href}>{crumb.label}</Link>
                ) : (
                  <span aria-current="page">{crumb.label}</span>
                )}
                {idx < breadcrumbs.length - 1 ? <span className="crumb-sep">/</span> : null}
              </span>
            ))}
          </nav>
        ) : null}

        {eyebrow ? (
          <div className="phb-animate">
            <span className="page-hero-eyebrow">
              <span className="eyebrow-rule" aria-hidden="true" />
              {eyebrow}
            </span>
          </div>
        ) : null}

        <h1 className="page-hero-title phb-animate">{title}</h1>

        {subtitle ? <p className="page-hero-subtitle phb-animate">{subtitle}</p> : null}

        {meta ? <p className="page-hero-meta phb-animate">{meta}</p> : null}

        {children ? <div className="page-hero-slot phb-animate">{children}</div> : null}
      </div>
      <div className="page-hero-gold-bar" aria-hidden="true" />
    </section>
  );
}
