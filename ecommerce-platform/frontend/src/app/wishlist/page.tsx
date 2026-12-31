import type { Metadata } from 'next';
import { getCmsPageBySlug, getGlobalSettings, resolveMediaUrl } from '@/lib/strapi';
import { buildMetadata } from '@/lib/seo';
import { PageHeroBanner } from '@/sections/PageHeroBanner';
import { WishlistClient } from '@/components/product/WishlistClient';
import { SectionRenderer } from '@/sections/SectionRenderer';

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getCmsPageBySlug('wishlist');
  return buildMetadata(page?.seo, {
    title: page?.title || 'Wishlist',
    description: page?.summary,
    path: '/wishlist',
  });
}

export default async function WishlistPage() {
  const [page, settings] = await Promise.all([
    getCmsPageBySlug('wishlist'),
    getGlobalSettings(),
  ]);
  const currencySymbol = settings?.currencySymbol || '$';

  const heroImageUrl = page?.heroImage
    ? resolveMediaUrl(page.heroImage)
    : '/images/cat-lighting.webp';
  const bottomSections =
    page?.bottomSections && page.bottomSections.length > 0
      ? page.bottomSections
      : settings?.wishlistPageSections || [];

  return (
    <>
      <PageHeroBanner
        eyebrow={page?.eyebrow}
        title={page?.title || 'Wishlist'}
        subtitle={page?.summary}
        imageUrl={heroImageUrl}
        imageAlt={page?.heroImageAlt || page?.title || 'Wishlist'}
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: page?.title || 'Wishlist' }]}
      />

      {page?.sections && page.sections.length > 0 ? (
        <SectionRenderer sections={page.sections} currencySymbol={currencySymbol} />
      ) : null}

      <WishlistClient currencySymbol={currencySymbol} />

      {bottomSections.length > 0 ? (
        <SectionRenderer sections={bottomSections} currencySymbol={currencySymbol} />
      ) : null}
    </>
  );
}
