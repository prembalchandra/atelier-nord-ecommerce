'use client';

import { useMemo, useState } from 'react';
import { LayoutGrid, List } from 'lucide-react';
import type { Category, Product } from '@/types/product';
import { ProductCard } from './ProductCard';
import { ProductSwiper } from './ProductSwiper';
import { getEffectivePrice } from '@/lib/format';

interface CatalogBrowserProps {
  products: Product[];
  categories: Category[];
  initialCategory?: string;
  initialSaleOnly?: boolean;
  currencySymbol?: string;
}

const PAGE_SIZE = 9;

export function CatalogBrowser({
  products,
  categories,
  initialCategory = '',
  initialSaleOnly = false,
  currencySymbol = '$',
}: CatalogBrowserProps) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedBrand, setSelectedBrand] = useState('');
  const [maxPrice, setMaxPrice] = useState(600);
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [saleOnly, setSaleOnly] = useState(initialSaleOnly);
  const [sortBy, setSortBy] = useState('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(1);

  const brands = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.brand) set.add(p.brand);
    });
    return Array.from(set).sort();
  }, [products]);

  const filtered = useMemo(() => {
    const result = products.filter((p) => {
      const price = getEffectivePrice(p);
      if (selectedCategory && p.category?.slug !== selectedCategory) return false;
      if (selectedBrand && p.brand !== selectedBrand) return false;
      if (price > maxPrice) return false;
      if (minRating > 0 && (p.rating || 0) < minRating) return false;
      if (inStockOnly && p.stockQuantity <= 0) return false;
      if (saleOnly && !(p.discountPrice && p.discountPrice < p.price)) return false;
      return true;
    });

    switch (sortBy) {
      case 'price-asc':
        return [...result].sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
      case 'price-desc':
        return [...result].sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
      case 'rating':
        return [...result].sort((a, b) => (b.rating || 0) - (a.rating || 0));
      case 'newest':
        return [...result].sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)));
      default:
        return [...result].sort(
          (a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)),
        );
    }
  }, [products, selectedCategory, selectedBrand, maxPrice, minRating, inStockOnly, saleOnly, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const resetFilters = () => {
    setSelectedCategory(initialCategory);
    setSelectedBrand('');
    setMaxPrice(600);
    setMinRating(0);
    setInStockOnly(false);
    setSaleOnly(false);
    setPage(1);
  };

  return (
    <>
      <div className="container shop-layout">
      <aside className="filter-sidebar" aria-label="Catalog filters">
        {!initialCategory && categories.length > 0 ? (
          <div className="filter-group">
            <h2 className="filter-heading">Category</h2>
            <label className="filter-option">
              <input
                type="radio"
                name="category"
                checked={selectedCategory === ''}
                onChange={() => {
                  setSelectedCategory('');
                  setPage(1);
                }}
              />
              <span>All Departments</span>
            </label>
            {categories.map((cat) => (
              <label key={cat.slug} className="filter-option">
                <input
                  type="radio"
                  name="category"
                  checked={selectedCategory === cat.slug}
                  onChange={() => {
                    setSelectedCategory(cat.slug);
                    setPage(1);
                  }}
                />
                <span>{cat.name}</span>
              </label>
            ))}
          </div>
        ) : null}

        {brands.length > 0 ? (
          <div className="filter-group">
            <h2 className="filter-heading">Brand</h2>
            <select
              className="form-select"
              value={selectedBrand}
              onChange={(e) => {
                setSelectedBrand(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by brand"
            >
              <option value="">All Brands</option>
              {brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <div className="filter-group">
          <h2 className="filter-heading">Max Price ({currencySymbol}{maxPrice})</h2>
          <input
            type="range"
            min={50}
            max={600}
            step={10}
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(Number(e.target.value));
              setPage(1);
            }}
            aria-label="Maximum price"
          />
        </div>

        <div className="filter-group">
          <h2 className="filter-heading">Minimum Rating</h2>
          <select
            className="form-select"
            value={minRating}
            onChange={(e) => {
              setMinRating(Number(e.target.value));
              setPage(1);
            }}
            aria-label="Minimum rating"
          >
            <option value={0}>Any rating</option>
            <option value={4.5}>4.5★ &amp; up</option>
            <option value={4.8}>4.8★ &amp; up</option>
          </select>
        </div>

        <div className="filter-group">
          <h2 className="filter-heading">Availability</h2>
          <label className="filter-option">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => {
                setInStockOnly(e.target.checked);
                setPage(1);
              }}
            />
            <span>In stock only</span>
          </label>
          <label className="filter-option">
            <input
              type="checkbox"
              checked={saleOnly}
              onChange={(e) => {
                setSaleOnly(e.target.checked);
                setPage(1);
              }}
            />
            <span>On sale / Flash offers</span>
          </label>
        </div>

        <button type="button" className="btn btn-outline btn-sm" onClick={resetFilters}>
          Reset Filters
        </button>
      </aside>

      <div>
        <div className="shop-toolbar">
          <p className="category-desc">
            Showing <strong>{filtered.length}</strong> product{filtered.length === 1 ? '' : 's'}
          </p>
          <div className="toolbar-controls">
            <select
              className="form-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>

            <div className="view-toggle" role="group" aria-label="View mode">
              <button
                type="button"
                className={`view-toggle-btn ${viewMode === 'grid' ? 'view-toggle-btn-active' : ''}`}
                aria-label="Grid view"
                onClick={() => setViewMode('grid')}
              >
                <LayoutGrid size={16} />
              </button>
              <button
                type="button"
                className={`view-toggle-btn ${viewMode === 'list' ? 'view-toggle-btn-active' : ''}`}
                aria-label="List view"
                onClick={() => setViewMode('list')}
              >
                <List size={16} />
              </button>
            </div>
          </div>
        </div>

        {paginated.length === 0 ? (
          <div className="empty-state">
            <h2 className="empty-state-title">No matching products</h2>
            <p className="empty-state-copy">
              Try adjusting your filters or price range to discover available pieces.
            </p>
            <button type="button" className="btn btn-primary" onClick={resetFilters}>
              Clear Filters
            </button>
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'catalog-product-grid' : 'product-list'}>
            {paginated.map((product) => (
              <ProductCard
                key={product.slug}
                product={product}
                currencySymbol={currencySymbol}
                viewMode={viewMode}
              />
            ))}
          </div>
        )}

        {totalPages > 1 ? (
          <div className="product-card-actions" aria-label="Pagination">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </button>
            <span className="pdp-sku">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </button>
          </div>
        ) : null}
      </div>
    </div>

      {products.length > 1 ? (
        <div className="shop-featured-swiper-bottom">
          <ProductSwiper
            products={products}
            currencySymbol={currencySymbol}
            eyebrow="Spotlight"
            title={initialCategory ? 'Featured in this department' : 'Featured Editions'}
            surface
            autoplay
          />
        </div>
      ) : null}
    </>
  );
}
