import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getGlobalSettings, getProductBySlug, getProducts } from '@/lib/strapi';
import { buildMetadata } from '@/lib/seo';
import { ProductDetailClient } from '@/components/product/ProductDetailClient';
import { ProductSwiper } from '@/components/product/ProductSwiper';
import { PageHeroBanner } from '@/sections/PageHeroBanner';
import { getProductPrimaryImage } from '@/lib/format';

export const revalidate = 30;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  return buildMetadata(product?.seo, {
    title: product?.title || slug,
    description: product?.shortDescription || product?.description,
    path: `/product/${slug}`,
  });
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([getProductBySlug(slug), getGlobalSettings()]);

  if (!product) {
    notFound();
  }

  const { items: relatedAll } = await getProducts({
    pageSize: 12,
  });
  const related = relatedAll.filter((p) => p.slug !== product.slug);
  const currencySymbol = settings?.currencySymbol || '$';

  return (
    <>
      <PageHeroBanner
        eyebrow={product.category?.name || product.brand || 'Studio Edition'}
        title={product.title}
        subtitle={product.shortDescription}
        imageUrl={getProductPrimaryImage(product)}
        imageAlt={product.title}
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Shop', href: '/shop' },
          ...(product.category
            ? [{ label: product.category.name, href: `/category/${product.category.slug}` }]
            : []),
          { label: product.title },
        ]}
        meta={`SKU: ${product.sku}`}
        tone="navy"
      />

      <div className="container section-spacing">
      <ProductDetailClient
        product={product}
        currencySymbol={currencySymbol}
        freeShippingThreshold={settings?.freeShippingThreshold ?? 150}
      />

      {related.length > 0 ? (
        <ProductSwiper
          products={related}
          currencySymbol={currencySymbol}
          eyebrow="Pair With"
          title="Related Objects"
          subtitle="Swipe through curated companions from our studio collection."
          ctaLabel="View All"
          ctaHref="/shop"
          autoplay
        />
      ) : null}
      </div>
    </>
  );
}
