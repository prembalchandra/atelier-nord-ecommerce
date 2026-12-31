import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getBlogPostBySlug, getBlogPosts, getProducts, resolveMediaUrl } from '@/lib/strapi';
import { buildMetadata } from '@/lib/seo';
import { Button } from '@/components/ui/Button';
import { RichContent } from '@/components/cms/RichContent';
import { ProductSwiper } from '@/components/product/ProductSwiper';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  return buildMetadata(post?.seo, {
    title: post?.title || slug,
    description: post?.excerpt,
    path: `/blog/${slug}`,
  });
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, allPosts, { items: products }] = await Promise.all([
    getBlogPostBySlug(slug),
    getBlogPosts(),
    getProducts({ pageSize: 12 }),
  ]);

  if (!post) {
    notFound();
  }

  const paragraphs = (post.content || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const related = allPosts.filter((p) => p.slug !== post.slug).slice(0, 2);
  const coverUrl = post.coverImage
    ? resolveMediaUrl(post.coverImage)
    : post.coverImageUrl || '/images/blog-lighting.webp';
  const initials = (post.authorName || 'A')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <article className="article-shell">
      <header className="article-header-clean">
        <div className="container article-header-inner">
          <nav className="article-crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span className="crumb-sep">/</span>
            <Link href="/blog">Journal</Link>
            {post.category ? (
              <>
                <span className="crumb-sep">/</span>
                <span>{post.category}</span>
              </>
            ) : null}
          </nav>

          <span className="badge badge-accent">{post.category || post.eyebrow || 'Editorial'}</span>
          <h1 className="article-title-clean">{post.title}</h1>
          <p className="article-lead">{post.excerpt}</p>

          <div className="article-byline">
            <span className="author-avatar" aria-hidden="true">
              {initials}
            </span>
            <div className="blog-meta-row">
              <strong>{post.authorName}</strong>
              {post.authorRole ? <span>· {post.authorRole}</span> : null}
              {post.publishedDate ? <span>· {post.publishedDate}</span> : null}
              {post.readTime ? <span>· {post.readTime}</span> : null}
            </div>
          </div>
        </div>
      </header>

      <figure className="article-figure">
        <div className="article-photo-frame">
          <Image
            src={coverUrl}
            alt={post.coverImageAlt || post.title}
            width={1280}
            height={720}
            priority
            sizes="(max-width: 1120px) 100vw, 1120px"
          />
        </div>
        {post.coverImageAlt ? (
          <figcaption className="article-caption">{post.coverImageAlt}</figcaption>
        ) : null}
      </figure>

      <div className="article-reading-col">
        {/<\/?[a-z][\s\S]*?>/i.test(post.content || '') ? (
          <RichContent content={post.content} />
        ) : (
          paragraphs.map((p, idx) => (
            <div key={idx}>
              <p>{p}</p>
              {idx === 0 && post.excerpt ? (
                <blockquote className="article-pullquote">&ldquo;{post.excerpt}&rdquo;</blockquote>
              ) : null}
            </div>
          ))
        )}

        <div className="article-author-card">
          <div className="article-author-left">
            <span className="author-avatar" aria-hidden="true">
              {initials}
            </span>
            <div>
              <p className="testimonial-name">{post.authorName}</p>
              <p className="testimonial-role">{post.authorRole || 'Atelier Nord Editorial'}</p>
            </div>
          </div>
          <Button href="/blog" variant="outline" size="sm">
            ← All Journal Stories
          </Button>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="section-spacing section-surface">
          <div className="container">
            <div className="section-header">
              <div className="section-heading-group">
                <span className="eyebrow">Continue Reading</span>
                <h2 className="section-title">More from the Journal</h2>
              </div>
              <Button href="/blog" variant="outline">
                View All Stories
              </Button>
            </div>
            <div className="blog-grid">
              {related.map((item) => (
                <article key={item.slug} className="blog-card">
                  <Link href={`/blog/${item.slug}`} className="blog-card-media">
                    <Image
                      src={
                        item.coverImage
                          ? resolveMediaUrl(item.coverImage)
                          : item.coverImageUrl || '/images/blog-ceramics.webp'
                      }
                      alt={item.coverImageAlt || item.title}
                      width={960}
                      height={600}
                      loading="lazy"
                    />
                  </Link>
                  <div className="blog-card-body">
                    <span className="eyebrow">{item.category || 'Journal'}</span>
                    <Link href={`/blog/${item.slug}`}>
                      <h3 className="blog-card-title">{item.title}</h3>
                    </Link>
                    <p className="blog-excerpt">{item.excerpt}</p>
                    <div className="blog-card-footer">
                      <span>{item.authorName}</span>
                      <Link href={`/blog/${item.slug}`} className="read-link">
                        Read →
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {products.length > 0 ? (
        <ProductSwiper
          products={products}
          eyebrow="Mentioned Editions"
          title="Explore Studio Objects"
          ctaLabel="Shop All"
          ctaHref="/shop"
          autoplay
        />
      ) : null}
    </article>
  );
}
