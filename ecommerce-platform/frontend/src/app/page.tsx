import type { Metadata } from 'next';
import { Headphones, Leaf, ShieldCheck, Sparkles, Truck, Undo2 } from 'lucide-react';
import { getGlobalSettings, getHomePage } from '@/lib/strapi';
import { buildMetadata } from '@/lib/seo';
import { SectionRenderer } from '@/sections/SectionRenderer';
import { Button } from '@/components/ui/Button';
import type { BrandHighlight } from '@/types/strapi';

export const revalidate = 60;

function StripIcon({ iconKey }: { iconKey: BrandHighlight['iconKey'] }) {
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

export async function generateMetadata(): Promise<Metadata> {
  const home = await getHomePage();
  return buildMetadata(home?.seo, {
    title: home?.title,
    path: '/',
  });
}

export default async function HomePage() {
  const [home, settings] = await Promise.all([getHomePage(), getGlobalSettings()]);
  const currencySymbol = settings?.currencySymbol || '$';
  const highlights = settings?.brandHighlights || [];

  if (!home || !home.sections || home.sections.length === 0) {
    return (
      <section className="section-spacing">
        <div className="container">
          <div className="empty-state">
            <h1 className="empty-state-title">Strapi 5 CMS Not Connected</h1>
            <p className="empty-state-copy">
              Start the Strapi 5 backend with MySQL 8+ to populate dynamic homepage sections,
              navigation, banners, categories, and live product inventory.
            </p>
            <Button href="/shop" variant="primary">
              Go to Shop
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <SectionRenderer sections={home.sections} currencySymbol={currencySymbol} />

      {highlights.length > 0 ? (
        <section className="highlights-strip" aria-label="Brand guarantees">
          <div className="container">
            <div className="highlights-grid">
              {highlights.map((item) => (
                <div key={item.title} className="highlight-item">
                  <span className="highlight-icon" aria-hidden="true">
                    <StripIcon iconKey={item.iconKey} />
                  </span>
                  <div>
                    <p className="highlight-title">{item.title}</p>
                    <p className="highlight-desc">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
