import type { Metadata } from 'next';
import { getBlogPosts, getProducts, resolveMediaUrl } from '@/lib/strapi';
import { PageHeroBanner } from '@/sections/PageHeroBanner';
import { BlogCatalogClient } from '@/components/cms/BlogCatalogClient';
import { ProductSwiper } from '@/components/product/ProductSwiper';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'The Journal — Atelier Nord',
  description: 'Editorial essays on architectural lighting, tactile ceramics, acoustic craft, and calm modern living.',
};

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const sp = await searchParams;
  const [allPosts, { items: products }] = await Promise.all([
    getBlogPosts(),
    getProducts({ pageSize: 12 }),
  ]);

  const enrichedPosts = allPosts.map((post) => ({
    ...post,
    resolvedCoverUrl: post.coverImage
      ? resolveMediaUrl(post.coverImage)
      : post.coverImageUrl || '/images/blog-lighting.webp',
  }));

  return (
    <>
      <PageHeroBanner
        eyebrow="Atelier Nord Editorial"
        title="The Journal"
        subtitle="Quiet essays on architectural lighting, high-fire stoneware, acoustic objects, and thoughtful spaces designed to endure."
        imageUrl="/images/blog-lighting.webp"
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Journal' }]}
      />

      <BlogCatalogClient posts={enrichedPosts} initialCategory={sp.category || ''} />

      {products.length > 0 ? (
        <ProductSwiper
          products={products}
          eyebrow="Featured in These Stories"
          title="Shop the Studio"
          ctaLabel="Browse All"
          ctaHref="/shop"
          surface
          autoplay
        />
      ) : null}
    </>
  );
}
