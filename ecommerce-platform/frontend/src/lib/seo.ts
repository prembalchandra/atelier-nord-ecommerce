import type { Metadata } from 'next';
import type { StrapiSeo } from '@/types/strapi';
import { resolveMediaUrl } from './strapi';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

export function buildMetadata(
  seo?: StrapiSeo | null,
  fallback?: { title?: string; description?: string; path?: string },
): Metadata {
  const title = seo?.metaTitle || fallback?.title;
  const description = seo?.metaDescription || fallback?.description;
  const ogImageUrl = seo?.ogImage ? resolveMediaUrl(seo.ogImage) : undefined;
  const canonical = seo?.canonicalUrl || (fallback?.path ? `${SITE_URL}${fallback.path}` : undefined);

  return {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    ...(seo?.metaKeywords ? { keywords: seo.metaKeywords } : {}),
    ...(seo?.preventIndexing ? { robots: { index: false, follow: false } } : {}),
    ...(canonical ? { alternates: { canonical } } : {}),
    openGraph: {
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
      type: 'website',
      ...(canonical ? { url: canonical } : {}),
      ...(ogImageUrl ? { images: [{ url: ogImageUrl }] } : {}),
    },
    twitter: {
      card: ogImageUrl ? 'summary_large_image' : 'summary',
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
      ...(ogImageUrl ? { images: [ogImageUrl] } : {}),
    },
  };
}
