'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState, type FormEvent } from 'react';
import { Sparkles } from 'lucide-react';
import type { Product } from '@/types/product';
import { ProductCard } from '@/components/product/ProductCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { PageHeroBanner } from '@/sections/PageHeroBanner';

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setQuery(initialQuery);
    if (!initialQuery.trim()) {
      setResults([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetch('/api/ai-assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: initialQuery, mode: 'search' }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setResults(data.results || []);
      })
      .catch(() => {
        if (!cancelled) setResults([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [initialQuery]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <>
      <PageHeroBanner
        eyebrow="AI Semantic Search"
        title="Search the Studio"
        subtitle='Search naturally by material, room, mood, or budget — e.g. "warm reading lamp under $220".'
        imageUrl="/images/blog-audio.webp"
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Search' }]}
        tone="navy"
      >
        <form onSubmit={handleSubmit} className="search-hero-form">
          <input
            type="search"
            className="form-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Describe what you are looking for…"
            aria-label="Semantic search query"
          />
          <button type="submit" className="btn btn-secondary">
            <Sparkles size={15} />
            <span>Search</span>
          </button>
        </form>
      </PageHeroBanner>

      <section className="section-spacing">
        <div className="container">
          {loading ? (
            <div className="product-grid">
              <Skeleton variant="card" />
              <Skeleton variant="card" />
              <Skeleton variant="card" />
              <Skeleton variant="card" />
            </div>
          ) : initialQuery && results.length === 0 ? (
            <div className="empty-state">
              <h2 className="empty-state-title">No results for &ldquo;{initialQuery}&rdquo;</h2>
              <p className="empty-state-copy">
                Try broader terms such as lighting, ceramic, speaker, desk, or gifts under $120.
              </p>
            </div>
          ) : results.length > 0 ? (
            <div className="product-grid">
              {results.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="container section-spacing">Loading search…</div>}>
      <SearchContent />
    </Suspense>
  );
}
