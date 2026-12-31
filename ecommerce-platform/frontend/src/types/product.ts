import type { StrapiMedia, StrapiSeo } from './strapi';

export interface ProductVariant {
  id?: number;
  sku: string;
  label: string;
  colorName?: string;
  colorHex?: string;
  size?: string;
  priceDelta?: number;
  stockQuantity: number;
}

export interface ProductSpecification {
  id?: number;
  key: string;
  value: string;
  group?: string;
}

export interface Category {
  id?: number;
  documentId?: string;
  name: string;
  slug: string;
  description?: string;
  image?: StrapiMedia | null;
  imageUrl?: string;
  imageAlt?: string;
  displayOrder?: number;
  isVisible?: boolean;
  parentCategory?: Category | null;
  subCategories?: Category[];
  products?: Product[];
  seo?: StrapiSeo;
}

export interface Review {
  id?: number;
  documentId?: string;
  authorName: string;
  rating: number;
  title?: string;
  comment: string;
  verifiedPurchase?: boolean;
  createdAt?: string;
}

export interface Product {
  id?: number;
  documentId?: string;
  title: string;
  slug: string;
  sku: string;
  brand?: string;
  shortDescription?: string;
  description?: string;
  price: number;
  discountPrice?: number | null;
  stockQuantity: number;
  rating?: number;
  reviewCount?: number;
  images?: StrapiMedia[];
  imageUrls?: string[];
  category?: Category | null;
  variants?: ProductVariant[];
  specifications?: ProductSpecification[];
  reviews?: Review[];
  semanticTags?: string[];
  badge?: string | null;
  isFeatured?: boolean;
  isBestseller?: boolean;
  isNew?: boolean;
  isFlashSale?: boolean;
  isVisible?: boolean;
  seo?: StrapiSeo;
}

export interface Coupon {
  id?: number;
  documentId?: string;
  code: string;
  description?: string;
  discountType: 'percentage' | 'flat';
  value: number;
  minOrderAmount?: number;
  expiryDate?: string;
  isActive?: boolean;
}
