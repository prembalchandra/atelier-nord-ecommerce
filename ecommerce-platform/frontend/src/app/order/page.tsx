import type { Metadata } from 'next';
import { getCmsPageBySlug, getGlobalSettings, resolveMediaUrl } from '@/lib/strapi';
import { buildMetadata } from '@/lib/seo';
import { OrderLookupClient } from '@/components/checkout/OrderLookupClient';
import { SectionRenderer } from '@/sections/SectionRenderer';

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getCmsPageBySlug('order');
  return buildMetadata(page?.seo, {
    title: page?.title || 'Track Your Order',
    description: page?.summary,
    path: '/order',
  });
}

export default async function OrderLandingPage() {
  const [page, settings] = await Promise.all([
    getCmsPageBySlug('order'),
    getGlobalSettings(),
  ]);
  const currencySymbol = settings?.currencySymbol || '$';

  const heroImageUrl = page?.heroImage
    ? resolveMediaUrl(page.heroImage)
    : '/images/cat-workspace.webp';
  const bottomSections =
    page?.bottomSections && page.bottomSections.length > 0
      ? page.bottomSections
      : settings?.trackingPageSections || [];

  return (
    <>
      <OrderLookupClient
        currencySymbol={currencySymbol}
        eyebrow={page?.eyebrow}
        title={page?.title || 'Track Your Order'}
        subtitle={page?.summary}
        imageUrl={heroImageUrl}
        imageAlt={page?.heroImageAlt || page?.title || 'Track Your Order'}
      />

      {page?.sections && page.sections.length > 0 ? (
        <SectionRenderer sections={page.sections} currencySymbol={currencySymbol} />
      ) : null}

      {bottomSections.length > 0 ? (
        <SectionRenderer sections={bottomSections} currencySymbol={currencySymbol} />
      ) : null}
    </>
  );
}
