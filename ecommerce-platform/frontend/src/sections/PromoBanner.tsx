import Image from 'next/image';
import { Leaf, ShieldCheck, Sparkles, Truck, Undo2, Headphones } from 'lucide-react';
import type { BrandHighlight, PromoBannerSection } from '@/types/strapi';
import { resolveMediaUrl } from '@/lib/strapi';
import { Button } from '@/components/ui/Button';

function HighlightIcon({ iconKey }: { iconKey: BrandHighlight['iconKey'] }) {
  switch (iconKey) {
    case 'shipping':
      return <Truck size={18} />;
    case 'warranty':
      return <ShieldCheck size={18} />;
    case 'returns':
      return <Undo2 size={18} />;
    case 'eco':
      return <Leaf size={18} />;
    case 'support':
      return <Headphones size={18} />;
    default:
      return <Sparkles size={18} />;
  }
}

export function PromoBanner({ data }: { data: PromoBannerSection }) {
  if (data.isVisible === false) return null;

  const imgUrl = data.image
    ? resolveMediaUrl(data.image)
    : data.imageUrl || '/images/promo-craft.webp';
  const toneClass =
    data.tone === 'stone'
      ? 'section-surface'
      : data.tone === 'accent'
        ? 'promo-tone-accent'
        : '';

  return (
    <section className={`section-spacing ${toneClass}`}>
      <div className="container">
        <div className={`promo-grid ${data.layout === 'split-left' ? 'promo-grid-reverse' : ''}`}>
          <div className="promo-content">
            {data.eyebrow ? <span className="eyebrow">{data.eyebrow}</span> : null}
            <h2 className="section-title">{data.title}</h2>
            {data.description ? <p className="section-subtitle">{data.description}</p> : null}

            {data.highlights && data.highlights.length > 0 ? (
              <div className="promo-highlights">
                {data.highlights.map((item) => (
                  <div key={item.title} className="highlight-item">
                    <span className="highlight-icon" aria-hidden="true">
                      <HighlightIcon iconKey={item.iconKey} />
                    </span>
                    <div>
                      <p className="highlight-title">{item.title}</p>
                      <p className="highlight-desc">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}

            {data.cta ? (
              <Button href={data.cta.href} variant={data.cta.variant || 'primary'}>
                {data.cta.label}
              </Button>
            ) : null}
          </div>

          <div className="promo-media">
            <Image
              src={imgUrl}
              alt={data.imageAlt || data.title}
              width={960}
              height={720}
              loading="lazy"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
