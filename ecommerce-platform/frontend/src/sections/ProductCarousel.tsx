import type { ProductCarouselSection } from '@/types/strapi';
import { ProductSwiper } from '@/components/product/ProductSwiper';

export function ProductCarousel({
  data,
  currencySymbol = '$',
}: {
  data: ProductCarouselSection;
  currencySymbol?: string;
}) {
  if (data.isVisible === false) return null;

  return (
    <ProductSwiper
      products={data.products || []}
      currencySymbol={currencySymbol}
      eyebrow={data.eyebrow}
      title={data.title}
      subtitle={data.subtitle}
      ctaLabel={data.cta?.label}
      ctaHref={data.cta?.href}
      ctaVariant={data.cta?.variant || 'outline'}
      surface
      autoplay
    />
  );
}
