import type { Product } from '@/types/product';
import { resolveMediaUrl } from './strapi';

export function formatPrice(amount: number, symbol = '$'): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `${symbol}${safe.toLocaleString('en-US', {
    minimumFractionDigits: safe % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function getProductPrimaryImage(product: Product): string {
  if (product.images && product.images.length > 0) {
    return resolveMediaUrl(product.images[0]);
  }
  if (product.imageUrls && product.imageUrls.length > 0) {
    return resolveMediaUrl(null, product.imageUrls[0]);
  }
  return '/images/prod-lamp.webp';
}

export function getProductGallery(product: Product): string[] {
  const out: string[] = [];
  if (product.images && product.images.length > 0) {
    for (const img of product.images) {
      out.push(resolveMediaUrl(img));
    }
  }
  if (product.imageUrls && product.imageUrls.length > 0) {
    for (const url of product.imageUrls) {
      const resolved = resolveMediaUrl(null, url);
      if (!out.includes(resolved)) out.push(resolved);
    }
  }
  return out.length > 0 ? out : ['/images/prod-lamp.webp'];
}

export function getEffectivePrice(product: Product): number {
  return product.discountPrice && product.discountPrice > 0 && product.discountPrice < product.price
    ? product.discountPrice
    : product.price;
}
