import type { DynamicSection } from '@/types/strapi';
import { HeroBanner } from './HeroBanner';
import { CategoryGrid } from './CategoryGrid';
import { ProductCarousel } from './ProductCarousel';
import { FlashSaleSection } from './FlashSaleSection';
import { PromoBanner } from './PromoBanner';
import { TestimonialsSection } from './TestimonialsSection';
import { NewsletterSection } from './NewsletterSection';
import { OfferBannerCards } from './OfferBannerCards';
import { SplitContentSection } from './SplitContentSection';
import { MetricsBandSection } from './MetricsBandSection';
import { PillarsGridSection } from './PillarsGridSection';
import { FaqListSection } from './FaqListSection';
import { MapEmbedSection } from './MapEmbedSection';

export function SectionRenderer({
  sections,
  currencySymbol = '$',
}: {
  sections: DynamicSection[];
  currencySymbol?: string;
}) {
  return (
    <>
      {sections
        .filter((s) => s.isVisible !== false)
        .map((section, idx) => {
          const key = `${section.__component}-${section.id ?? idx}`;
          switch (section.__component) {
            case 'sections.hero-banner':
              return <HeroBanner key={key} data={section} />;
            case 'sections.category-grid':
              return (
                <div key={key}>
                  <CategoryGrid data={section} />
                  <OfferBannerCards />
                </div>
              );
            case 'sections.product-carousel':
              return <ProductCarousel key={key} data={section} currencySymbol={currencySymbol} />;
            case 'sections.flash-sale':
              return <FlashSaleSection key={key} data={section} currencySymbol={currencySymbol} />;
            case 'sections.promo-banner':
              return <PromoBanner key={key} data={section} />;
            case 'sections.testimonials':
              return <TestimonialsSection key={key} data={section} />;
            case 'sections.newsletter':
              return <NewsletterSection key={key} data={section} />;
            case 'sections.split-content':
              return <SplitContentSection key={key} data={section} />;
            case 'sections.metrics-band':
              return <MetricsBandSection key={key} data={section} />;
            case 'sections.pillars-grid':
              return <PillarsGridSection key={key} data={section} />;
            case 'sections.faq-list':
              return <FaqListSection key={key} data={section} />;
            case 'sections.map-embed':
              return <MapEmbedSection key={key} data={section} />;
            default:
              return null;
          }
        })}
    </>
  );
}
