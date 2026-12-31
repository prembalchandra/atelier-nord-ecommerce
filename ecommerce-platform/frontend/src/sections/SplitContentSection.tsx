import Image from 'next/image';
import type { SplitContentSection as SplitContentData } from '@/types/strapi';
import { resolveMediaUrl } from '@/lib/strapi';
import { Button } from '@/components/ui/Button';

export function SplitContentSection({ data }: { data: SplitContentData }) {
  if (data.isVisible === false) return null;

  const imgUrl = data.image
    ? resolveMediaUrl(data.image)
    : data.imageUrl || '/images/promo-craft.webp';
  const toneClass = data.tone === 'stone' ? 'section-surface' : '';
  const reverseClass = data.layout === 'image-left' ? 'promo-grid-reverse' : '';

  return (
    <section className={`section-spacing ${toneClass}`}>
      <div className="container">
        <div className={`promo-grid ${reverseClass}`}>
          <div className="promo-content">
            {data.eyebrow ? <span className="eyebrow">{data.eyebrow}</span> : null}
            <h2 className="section-title">{data.title}</h2>
            <p className="section-subtitle">{data.description}</p>
            {data.secondaryDescription ? (
              <p className="section-subtitle">{data.secondaryDescription}</p>
            ) : null}
            {data.cta ? (
              <Button
                href={data.cta.href}
                variant={data.cta.variant || 'primary'}
                isExternal={data.cta.isExternal}
              >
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
