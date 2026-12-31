import Image from 'next/image';
import { Button } from '@/components/ui/Button';

export interface OfferCardItem {
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  imageUrl: string;
  imageAlt: string;
}

const DEFAULT_OFFERS: OfferCardItem[] = [
  {
    eyebrow: 'Lighting Offer · Save 18%',
    title: 'Architectural lamps built for dusk',
    description: 'Enjoy limited studio savings on cordless anodized aluminum table lamps and linear task lights.',
    ctaLabel: 'Shop Lighting Offers',
    ctaHref: '/category/lighting',
    imageUrl: '/images/blog-lighting.webp',
    imageAlt: 'Warm brushed-brass desk lamp beside midnight navy armchair',
  },
  {
    eyebrow: 'Audio Offer · Free Express',
    title: 'Reference acoustic objects',
    description: 'Pair wireless Hi-Fi speakers and noise-cancelling studio headphones with complimentary express delivery.',
    ctaLabel: 'Shop Audio Offers',
    ctaHref: '/category/audio',
    imageUrl: '/images/blog-audio.webp',
    imageAlt: 'Minimalist acoustic wool wireless speaker on a clean plinth',
  },
];

export function OfferBannerCards({ items = DEFAULT_OFFERS }: { items?: OfferCardItem[] }) {
  return (
    <section className="section-spacing" aria-label="Featured offers">
      <div className="container">
        <div className="offer-duo-grid">
          {items.slice(0, 2).map((item) => (
            <article key={item.title} className="offer-card">
              <div className="offer-card-media">
                <Image
                  src={item.imageUrl}
                  alt={item.imageAlt}
                  width={960}
                  height={600}
                  loading="lazy"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
              <div className="offer-card-scrim" aria-hidden="true" />
              <div className="offer-card-body">
                <span className="badge badge-accent">{item.eyebrow}</span>
                <h2 className="offer-card-title">{item.title}</h2>
                <p className="offer-card-desc">{item.description}</p>
                <Button href={item.ctaHref} variant="primary" size="sm">
                  {item.ctaLabel} →
                </Button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
