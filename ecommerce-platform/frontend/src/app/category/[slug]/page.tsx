import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCategories, getCategoryBySlug, getGlobalSettings, getProducts, resolveMediaUrl } from '@/lib/strapi';
import { buildMetadata } from '@/lib/seo';
import { CatalogBrowser } from '@/components/product/CatalogBrowser';
import { PageHeroBanner } from '@/sections/PageHeroBanner';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  return buildMetadata(category?.seo, {
    title: category?.name || slug,
    description: category?.description,
    path: `/category/${slug}`,
  });
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [category, { items }, categories, settings] = await Promise.all([
    getCategoryBySlug(slug),
    getProducts({ category: slug, pageSize: 100 }),
    getCategories(),
    getGlobalSettings(),
  ]);

  if (!category && items.length === 0) {
    notFound();
  }

  const bannerImage = category?.image
    ? resolveMediaUrl(category.image)
    : category?.imageUrl || '/images/promo-craft.webp';

  return (
    <>
      <PageHeroBanner
        eyebrow="Department"
        title={category?.name || slug}
        subtitle={category?.description}
        imageUrl={bannerImage}
        imageAlt={category?.imageAlt || category?.name || slug}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Shop', href: '/shop' },
          { label: category?.name || slug },
        ]}
        tone="navy"
      />

      <CatalogBrowser
        products={items}
        categories={categories}
        initialCategory={slug}
        currencySymbol={settings?.currencySymbol || '$'}
      />
    </>
  );
}
