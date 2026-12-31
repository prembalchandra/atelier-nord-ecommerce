import Image from 'next/image';
import Link from 'next/link';
import type { CategoryGridSection } from '@/types/strapi';
import { resolveMediaUrl } from '@/lib/strapi';
import { Button } from '@/components/ui/Button';

export function CategoryGrid({ data }: { data: CategoryGridSection }) {
  if (data.isVisible === false) return null;

  const categories = (data.categories || [])
    .filter((c) => c.isVisible !== false)
    .slice(0, data.maxItems || 4);

  if (categories.length === 0) return null;

  return (
    <section className="section-spacing">
      <div className="container">
        <div className="section-header">
          <div className="section-heading-group">
            {data.eyebrow ? <span className="eyebrow">{data.eyebrow}</span> : null}
            <h2 className="section-title">{data.title}</h2>
            {data.subtitle ? <p className="section-subtitle">{data.subtitle}</p> : null}
          </div>
          {data.cta ? (
            <Button href={data.cta.href} variant={data.cta.variant || 'ghost'}>
              {data.cta.label} →
            </Button>
          ) : null}
        </div>

        <div className="category-grid">
          {categories.map((cat) => {
            const imgUrl = cat.image
              ? resolveMediaUrl(cat.image)
              : cat.imageUrl || '/images/cat-lighting.webp';
            return (
              <Link key={cat.slug} href={`/category/${cat.slug}`} className="category-card">
                <div className="category-media">
                  <Image
                    src={imgUrl}
                    alt={cat.imageAlt || cat.name}
                    width={640}
                    height={480}
                    loading="lazy"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />
                </div>
                <div className="category-info">
                  <h3 className="category-name">{cat.name}</h3>
                  <span className="category-arrow">Explore →</span>
                </div>
                {cat.description ? <p className="category-desc">{cat.description}</p> : null}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
