import type { Metadata } from 'next';
import { getCategories, getGlobalSettings, getProducts } from '@/lib/strapi';
import { CatalogBrowser } from '@/components/product/CatalogBrowser';
import { PageHeroBanner } from '@/sections/PageHeroBanner';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Shop All Products',
  description: 'Explore minimalist lighting, ceramics, audio, and architectural workspace essentials.',
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; category?: string }>;
}) {
  const sp = await searchParams;
  const [{ items }, categories, settings] = await Promise.all([
    getProducts({ pageSize: 100 }),
    getCategories(),
    getGlobalSettings(),
  ]);

  return (
    <>
      <PageHeroBanner
        eyebrow="Full Collection"
        title="Shop the Atelier"
        subtitle="Architectural lighting, tactile stoneware, and precision acoustic editions — synchronized live with warehouse inventory."
        imageUrl="/images/hero-living.webp"
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Shop' }]}
        tone="navy"
      />

      <CatalogBrowser
        products={items}
        categories={categories}
        initialCategory={sp.category || ''}
        initialSaleOnly={sp.filter === 'sale'}
        currencySymbol={settings?.currencySymbol || '$'}
      />
    </>
  );
}
