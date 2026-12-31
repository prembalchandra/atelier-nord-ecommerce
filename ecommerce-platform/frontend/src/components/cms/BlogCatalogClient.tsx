'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { BlogPost } from '@/types/strapi';
import { Button } from '@/components/ui/Button';

interface BlogCatalogClientProps {
  posts: Array<BlogPost & { resolvedCoverUrl: string }>;
  initialCategory?: string;
}

export function BlogCatalogClient({ posts, initialCategory = '' }: BlogCatalogClientProps) {
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');

  const categories = useMemo(
    () => Array.from(new Set(posts.map((p) => p.category).filter(Boolean) as string[])),
    [posts],
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      if (
        activeCategory &&
        (post.category || '').toLowerCase() !== activeCategory.toLowerCase()
      ) {
        return false;
      }
      if (!q) return true;
      const haystack = [post.title, post.excerpt, post.category || '', post.authorName || '']
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [posts, activeCategory, searchQuery]);

  const featured = filtered.find((p) => p.isFeatured) || filtered[0] || null;
  const rest = featured ? filtered.filter((p) => p.slug !== featured.slug) : [];

  return (
    <section className="section-spacing">
      <div className="container">
        <div className="blog-toolbar">
          <nav className="blog-filter-bar-left" aria-label="Journal categories">
            <button
              type="button"
              className={`blog-chip ${!activeCategory ? 'blog-chip-active' : ''}`}
              onClick={() => setActiveCategory('')}
            >
              All Stories
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`blog-chip ${activeCategory.toLowerCase() === cat.toLowerCase() ? 'blog-chip-active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </nav>

          <div className="blog-search-wrap" role="search">
            <Search size={15} className="blog-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="blog-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles, topics, authors…"
              aria-label="Search blog articles"
            />
          </div>
        </div>

        {!featured ? (
          <div className="empty-state">
            <h2 className="empty-state-title">No matching stories</h2>
            <p className="empty-state-copy">
              Try a different keyword or select &ldquo;All Stories&rdquo; to browse every journal essay.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setActiveCategory('');
                setSearchQuery('');
              }}
            >
              Reset Search
            </button>
          </div>
        ) : (
          <>
            <article className="blog-featured-card">
              <Link href={`/blog/${featured.slug}`} className="blog-featured-media">
                <Image
                  src={featured.resolvedCoverUrl}
                  alt={featured.coverImageAlt || featured.title}
                  width={1280}
                  height={800}
                  priority
                  sizes="(max-width: 1024px) 100vw, 55vw"
                />
              </Link>
              <div className="blog-featured-body">
                <div className="blog-meta-row">
                  <span className="badge badge-accent">{featured.category || 'Featured'}</span>
                  {featured.publishedDate ? <span>{featured.publishedDate}</span> : null}
                  {featured.readTime ? <span>· {featured.readTime}</span> : null}
                </div>
                <Link href={`/blog/${featured.slug}`}>
                  <h2 className="blog-featured-title">{featured.title}</h2>
                </Link>
                <p className="blog-excerpt">{featured.excerpt}</p>
                <div className="blog-meta-row">
                  <strong>{featured.authorName}</strong>
                  {featured.authorRole ? <span>· {featured.authorRole}</span> : null}
                </div>
                <Button href={`/blog/${featured.slug}`} variant="primary">
                  Read Essay →
                </Button>
              </div>
            </article>

            {rest.length > 0 ? (
              <div className={rest.length === 2 ? 'blog-grid' : 'blog-grid-3'}>
                {rest.map((post) => (
                  <article key={post.slug} className="blog-card">
                    <Link href={`/blog/${post.slug}`} className="blog-card-media">
                      <Image
                        src={post.resolvedCoverUrl}
                        alt={post.coverImageAlt || post.title}
                        width={960}
                        height={600}
                        loading="lazy"
                        sizes="(max-width: 1024px) 100vw, 50vw"
                      />
                    </Link>
                    <div className="blog-card-body">
                      <div className="blog-meta-row">
                        <span className="eyebrow">{post.category || post.eyebrow || 'Journal'}</span>
                        {post.readTime ? <span>{post.readTime}</span> : null}
                      </div>
                      <Link href={`/blog/${post.slug}`}>
                        <h3 className="blog-card-title">{post.title}</h3>
                      </Link>
                      <p className="blog-excerpt">{post.excerpt}</p>
                      <div className="blog-card-footer">
                        <span>
                          By {post.authorName}
                          {post.publishedDate ? ` · ${post.publishedDate}` : ''}
                        </span>
                        <Link href={`/blog/${post.slug}`} className="read-link">
                          Read →
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}
