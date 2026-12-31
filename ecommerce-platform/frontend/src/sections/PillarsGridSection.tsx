import { Headphones, Leaf, ShieldCheck, Sparkles, Truck, Undo2 } from 'lucide-react';
import type { BrandHighlight, PillarsGridSection as PillarsGridData } from '@/types/strapi';

function PillarIcon({ iconKey }: { iconKey: BrandHighlight['iconKey'] }) {
  switch (iconKey) {
    case 'shipping':
      return <Truck size={20} />;
    case 'warranty':
      return <ShieldCheck size={20} />;
    case 'returns':
      return <Undo2 size={20} />;
    case 'eco':
      return <Leaf size={20} />;
    case 'support':
      return <Headphones size={20} />;
    default:
      return <Sparkles size={20} />;
  }
}

export function PillarsGridSection({ data }: { data: PillarsGridData }) {
  if (data.isVisible === false || !data.items || data.items.length === 0) return null;

  return (
    <section className="section-spacing section-surface">
      <div className="container">
        <div className="section-header">
          <div className="section-heading-group">
            {data.eyebrow ? <span className="eyebrow">{data.eyebrow}</span> : null}
            <h2 className="section-title">{data.title}</h2>
            {data.subtitle ? <p className="section-subtitle">{data.subtitle}</p> : null}
          </div>
        </div>
        <div className="pillars-grid">
          {data.items.map((item, idx) => (
            <article key={`${item.title}-${idx}`} className="pillar-card">
              <span className="highlight-icon" aria-hidden="true">
                <PillarIcon iconKey={item.iconKey} />
              </span>
              <h3 className="pillar-title">{item.title}</h3>
              <p className="category-desc">{item.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
