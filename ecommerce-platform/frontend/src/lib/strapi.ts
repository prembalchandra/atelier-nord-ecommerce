import type {
  Category,
  Coupon,
  Product,
  Review,
} from '@/types/product';
import type { Order } from '@/types/order';
import type {
  BlogPost,
  CmsPageData,
  GlobalSettings,
  HomePageData,
  StrapiListResponse,
  StrapiMedia,
  StrapiSingleResponse,
} from '@/types/strapi';

const STRAPI_URL = (process.env.NEXT_PUBLIC_STRAPI_URL || 'http://localhost:1337').replace(/\/$/, '');
const STRAPI_API_TOKEN = process.env.STRAPI_API_TOKEN;

export function resolveMediaUrl(
  media?: StrapiMedia | null,
  fallbackUrl?: string | null,
): string {
  const raw = media?.url || fallbackUrl || '';
  if (!raw) return '/images/hero-living.webp';
  if (raw.startsWith('http://') || raw.startsWith('https://') || raw.startsWith('/images/')) {
    return raw;
  }
  return `${STRAPI_URL}${raw.startsWith('/') ? '' : '/'}${raw}`;
}

interface FetchOptions {
  revalidate?: number | false;
  tags?: string[];
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  token?: string;
}

async function strapiRequest<T>(path: string, options: FetchOptions = {}): Promise<T | null> {
  const { revalidate = 60, tags, method = 'GET', body, token } = options;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  const authToken = token || (typeof window === 'undefined' ? STRAPI_API_TOKEN : undefined);
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  try {
    const fetchInit: RequestInit & { next?: { revalidate?: number | false; tags?: string[] } } = {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    };

    if (method === 'GET' && typeof window === 'undefined') {
      fetchInit.next = { revalidate, ...(tags ? { tags } : {}) };
    } else {
      fetchInit.cache = 'no-store';
    }

    const res = await fetch(`${STRAPI_URL}${path}`, fetchInit);
    if (!res.ok) {
      return null;
    }
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getGlobalSettings(): Promise<GlobalSettings | null> {
  const query = new URLSearchParams({
    'populate[logo]': 'true',
    'populate[footerLogo]': 'true',
    'populate[favicon]': 'true',
    'populate[headerNav]': 'true',
    'populate[footerColumns][populate][links]': 'true',
    'populate[brandHighlights]': 'true',
    'populate[defaultSeo][populate][ogImage]': 'true',
    'populate[trackingPageSections][on][sections.split-content][populate][image]': 'true',
    'populate[trackingPageSections][on][sections.split-content][populate][cta]': 'true',
    'populate[trackingPageSections][on][sections.metrics-band][populate][items]': 'true',
    'populate[trackingPageSections][on][sections.pillars-grid][populate][items]': 'true',
    'populate[trackingPageSections][on][sections.promo-banner][populate]': '*',
    'populate[trackingPageSections][on][sections.testimonials][populate]': '*',
    'populate[trackingPageSections][on][sections.newsletter][populate]': '*',
    'populate[trackingPageSections][on][sections.faq-list][populate][items]': 'true',
    'populate[wishlistPageSections][on][sections.split-content][populate][image]': 'true',
    'populate[wishlistPageSections][on][sections.split-content][populate][cta]': 'true',
    'populate[wishlistPageSections][on][sections.product-carousel][populate][cta]': 'true',
    'populate[wishlistPageSections][on][sections.product-carousel][populate][products][populate][images]': 'true',
    'populate[wishlistPageSections][on][sections.product-carousel][populate][products][populate][category]': 'true',
    'populate[wishlistPageSections][on][sections.metrics-band][populate][items]': 'true',
    'populate[wishlistPageSections][on][sections.pillars-grid][populate][items]': 'true',
    'populate[wishlistPageSections][on][sections.promo-banner][populate]': '*',
    'populate[wishlistPageSections][on][sections.testimonials][populate]': '*',
    'populate[wishlistPageSections][on][sections.faq-list][populate][items]': 'true',
    'populate[wishlistPageSections][on][sections.newsletter][populate]': '*',
  });
  const res = await strapiRequest<StrapiSingleResponse<GlobalSettings>>(
    `/api/global?${query.toString()}`,
    { revalidate: 60, tags: ['global'] },
  );
  return res?.data ?? null;
}

export async function getHomePage(): Promise<HomePageData | null> {
  const query = new URLSearchParams({
    'populate[seo][populate][ogImage]': 'true',
    'populate[sections][on][sections.hero-banner][populate][image]': 'true',
    'populate[sections][on][sections.hero-banner][populate][primaryCta]': 'true',
    'populate[sections][on][sections.hero-banner][populate][secondaryCta]': 'true',
    'populate[sections][on][sections.hero-banner][populate][slides][populate]': '*',
    'populate[sections][on][sections.category-grid][populate][cta]': 'true',
    'populate[sections][on][sections.category-grid][populate][categories][populate][image]': 'true',
    'populate[sections][on][sections.product-carousel][populate][cta]': 'true',
    'populate[sections][on][sections.product-carousel][populate][products][populate][images]': 'true',
    'populate[sections][on][sections.product-carousel][populate][products][populate][category]': 'true',
    'populate[sections][on][sections.flash-sale][populate][cta]': 'true',
    'populate[sections][on][sections.flash-sale][populate][products][populate][images]': 'true',
    'populate[sections][on][sections.flash-sale][populate][products][populate][category]': 'true',
    'populate[sections][on][sections.promo-banner][populate][image]': 'true',
    'populate[sections][on][sections.promo-banner][populate][cta]': 'true',
    'populate[sections][on][sections.promo-banner][populate][highlights]': 'true',
    'populate[sections][on][sections.testimonials][populate][items]': 'true',
    'populate[sections][on][sections.newsletter][populate]': '*',
  });
  const res = await strapiRequest<StrapiSingleResponse<HomePageData>>(
    `/api/home-page?${query.toString()}`,
    { revalidate: 60, tags: ['home-page'] },
  );
  return res?.data ?? null;
}

export async function getCategories(): Promise<Category[]> {
  const query = new URLSearchParams({
    'filters[isVisible][$eq]': 'true',
    'sort[0]': 'displayOrder:asc',
    'populate[image]': 'true',
    'populate[subCategories][populate][image]': 'true',
    'pagination[pageSize]': '50',
  });
  const res = await strapiRequest<StrapiListResponse<Category>>(
    `/api/categories?${query.toString()}`,
    { revalidate: 60, tags: ['categories'] },
  );
  return res?.data ?? [];
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const query = new URLSearchParams({
    'filters[slug][$eq]': slug,
    'populate[image]': 'true',
    'populate[seo][populate][ogImage]': 'true',
  });
  const res = await strapiRequest<StrapiListResponse<Category>>(
    `/api/categories?${query.toString()}`,
    { revalidate: 60, tags: ['categories', `category:${slug}`] },
  );
  return res?.data?.[0] ?? null;
}

export interface ProductQueryParams {
  category?: string;
  search?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStockOnly?: boolean;
  saleOnly?: boolean;
  sort?: string;
  page?: number;
  pageSize?: number;
}

export async function getProducts(params: ProductQueryParams = {}): Promise<{
  items: Product[];
  total: number;
  pageCount: number;
}> {
  const query = new URLSearchParams({
    'filters[isVisible][$eq]': 'true',
    'populate[images]': 'true',
    'populate[category]': 'true',
    'populate[variants]': 'true',
    'pagination[page]': String(params.page || 1),
    'pagination[pageSize]': String(params.pageSize || 24),
  });

  if (params.category) {
    query.set('filters[category][slug][$eq]', params.category);
  }
  if (params.brand) {
    query.set('filters[brand][$eq]', params.brand);
  }
  if (params.minPrice !== undefined) {
    query.set('filters[price][$gte]', String(params.minPrice));
  }
  if (params.maxPrice !== undefined) {
    query.set('filters[price][$lte]', String(params.maxPrice));
  }
  if (params.minRating !== undefined) {
    query.set('filters[rating][$gte]', String(params.minRating));
  }
  if (params.inStockOnly) {
    query.set('filters[stockQuantity][$gt]', '0');
  }
  if (params.saleOnly) {
    query.set('filters[discountPrice][$notNull]', 'true');
  }
  if (params.search) {
    query.set('filters[$or][0][title][$containsi]', params.search);
    query.set('filters[$or][1][shortDescription][$containsi]', params.search);
    query.set('filters[$or][2][brand][$containsi]', params.search);
  }

  switch (params.sort) {
    case 'price-asc':
      query.set('sort[0]', 'price:asc');
      break;
    case 'price-desc':
      query.set('sort[0]', 'price:desc');
      break;
    case 'rating':
      query.set('sort[0]', 'rating:desc');
      break;
    case 'newest':
      query.set('sort[0]', 'createdAt:desc');
      break;
    default:
      query.set('sort[0]', 'isFeatured:desc');
      query.set('sort[1]', 'createdAt:desc');
      break;
  }

  const res = await strapiRequest<StrapiListResponse<Product>>(
    `/api/products?${query.toString()}`,
    { revalidate: 30, tags: ['products'] },
  );

  return {
    items: res?.data ?? [],
    total: res?.meta?.pagination?.total ?? res?.data?.length ?? 0,
    pageCount: res?.meta?.pagination?.pageCount ?? 1,
  };
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const query = new URLSearchParams({
    'filters[slug][$eq]': slug,
    'populate[images]': 'true',
    'populate[category]': 'true',
    'populate[variants]': 'true',
    'populate[specifications]': 'true',
    'populate[reviews]': 'true',
    'populate[seo][populate][ogImage]': 'true',
  });
  const res = await strapiRequest<StrapiListResponse<Product>>(
    `/api/products?${query.toString()}`,
    { revalidate: 30, tags: ['products', `product:${slug}`] },
  );
  return res?.data?.[0] ?? null;
}

export async function getCmsPageBySlug(slug: string): Promise<CmsPageData | null> {
  const query = new URLSearchParams({
    'filters[slug][$eq]': slug,
    'populate[heroImage]': 'true',
    'populate[faqItems]': 'true',
    'populate[highlights]': 'true',
    'populate[contactChannels]': 'true',
    'populate[seo][populate][ogImage]': 'true',
    'populate[sections][on][sections.split-content][populate][image]': 'true',
    'populate[sections][on][sections.split-content][populate][cta]': 'true',
    'populate[sections][on][sections.metrics-band][populate][items]': 'true',
    'populate[sections][on][sections.pillars-grid][populate][items]': 'true',
    'populate[sections][on][sections.product-carousel][populate][cta]': 'true',
    'populate[sections][on][sections.product-carousel][populate][products][populate][images]': 'true',
    'populate[sections][on][sections.product-carousel][populate][products][populate][category]': 'true',
    'populate[sections][on][sections.promo-banner][populate]': '*',
    'populate[sections][on][sections.testimonials][populate]': '*',
    'populate[sections][on][sections.faq-list][populate][items]': 'true',
    'populate[sections][on][sections.newsletter][populate]': '*',
    'populate[sections][on][sections.map-embed][populate]': '*',
    'populate[bottomSections][on][sections.split-content][populate][image]': 'true',
    'populate[bottomSections][on][sections.split-content][populate][cta]': 'true',
    'populate[bottomSections][on][sections.metrics-band][populate][items]': 'true',
    'populate[bottomSections][on][sections.pillars-grid][populate][items]': 'true',
    'populate[bottomSections][on][sections.product-carousel][populate][cta]': 'true',
    'populate[bottomSections][on][sections.product-carousel][populate][products][populate][images]': 'true',
    'populate[bottomSections][on][sections.product-carousel][populate][products][populate][category]': 'true',
    'populate[bottomSections][on][sections.promo-banner][populate]': '*',
    'populate[bottomSections][on][sections.testimonials][populate]': '*',
    'populate[bottomSections][on][sections.faq-list][populate][items]': 'true',
    'populate[bottomSections][on][sections.newsletter][populate]': '*',
    'populate[bottomSections][on][sections.map-embed][populate]': '*',
  });
  const res = await strapiRequest<StrapiListResponse<CmsPageData>>(
    `/api/pages?${query.toString()}`,
    { revalidate: 60, tags: ['pages', `page:${slug}`] },
  );
  return res?.data?.[0] ?? null;
}

export async function validateCoupon(code: string): Promise<Coupon | null> {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return null;
  const query = new URLSearchParams({
    'filters[code][$eqi]': normalized,
    'filters[isActive][$eq]': 'true',
  });
  const res = await strapiRequest<StrapiListResponse<Coupon>>(
    `/api/coupons?${query.toString()}`,
    { method: 'GET' },
  );
  return res?.data?.[0] ?? null;
}

export async function getOrderByNumber(orderNumber: string): Promise<Order | null> {
  const query = new URLSearchParams({
    'filters[orderNumber][$eq]': orderNumber,
  });
  const res = await strapiRequest<StrapiListResponse<Order>>(
    `/api/orders?${query.toString()}`,
    { revalidate: false },
  );
  return res?.data?.[0] ?? null;
}

export async function createOrderInStrapi(payload: Partial<Order>): Promise<Order | null> {
  const res = await strapiRequest<StrapiSingleResponse<Order>>('/api/orders', {
    method: 'POST',
    body: { data: payload },
  });
  return res?.data ?? null;
}

export async function submitProductReview(payload: {
  product: string;
  authorName: string;
  rating: number;
  title?: string;
  comment: string;
}): Promise<Review | null> {
  const res = await strapiRequest<StrapiSingleResponse<Review>>('/api/reviews', {
    method: 'POST',
    body: { data: payload },
  });
  return res?.data ?? null;
}

export async function getBlogPosts(category?: string): Promise<BlogPost[]> {
  const query = new URLSearchParams({
    'filters[isVisible][$eq]': 'true',
    'populate[coverImage]': 'true',
    'sort[0]': 'isFeatured:desc',
    'sort[1]': 'publishedDate:desc',
    'pagination[pageSize]': '50',
  });
  if (category) {
    query.set('filters[category][$eqi]', category);
  }
  const res = await strapiRequest<StrapiListResponse<BlogPost>>(
    `/api/blog-posts?${query.toString()}`,
    { revalidate: 60, tags: ['blog-posts'] },
  );
  return res?.data ?? [];
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  const query = new URLSearchParams({
    'filters[slug][$eq]': slug,
    'populate[coverImage]': 'true',
    'populate[seo][populate][ogImage]': 'true',
  });
  const res = await strapiRequest<StrapiListResponse<BlogPost>>(
    `/api/blog-posts?${query.toString()}`,
    { revalidate: 60, tags: ['blog-posts', `blog:${slug}`] },
  );
  return res?.data?.[0] ?? null;
}

export { STRAPI_URL };
