import type { MetadataRoute } from 'next';
import { getBlogPosts, getCategories, getProducts } from '@/lib/strapi';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ items: products }, categories, blogPosts] = await Promise.all([
    getProducts({ pageSize: 100 }),
    getCategories(),
    getBlogPosts(),
  ]);

  const staticRoutes = ['', '/shop', '/blog', '/search', '/about', '/contact', '/faq', '/privacy-policy', '/terms', '/return-policy', '/shipping-policy'];

  return [
    ...staticRoutes.map((route) => ({
      url: `${SITE_URL}${route}`,
      changeFrequency: 'weekly' as const,
      priority: route === '' ? 1 : 0.7,
    })),
    ...categories.map((cat) => ({
      url: `${SITE_URL}/category/${cat.slug}`,
      changeFrequency: 'daily' as const,
      priority: 0.8,
    })),
    ...products.map((prod) => ({
      url: `${SITE_URL}/product/${prod.slug}`,
      changeFrequency: 'daily' as const,
      priority: 0.9,
    })),
    ...blogPosts.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
  ];
}
