import type { TestimonialsSectionData } from '@/types/strapi';

export function TestimonialsSection({ data }: { data: TestimonialsSectionData }) {
  if (data.isVisible === false || !data.items || data.items.length === 0) return null;

  return (
    <section className="section-spacing">
      <div className="container">
        <div className="section-header">
          <div className="section-heading-group">
            {data.eyebrow ? <span className="eyebrow">{data.eyebrow}</span> : null}
            <h2 className="section-title">{data.title}</h2>
            {data.subtitle ? <p className="section-subtitle">{data.subtitle}</p> : null}
          </div>
        </div>

        <div className="testimonials-grid">
          {data.items.map((item, idx) => (
            <article key={`${item.authorName}-${idx}`} className="testimonial-card">
              <div className="stars-row" aria-label={`${item.rating} out of 5 stars`}>
                {'★'.repeat(Math.max(1, Math.min(5, item.rating)))}
              </div>
              <p className="testimonial-quote">&ldquo;{item.quote}&rdquo;</p>
              <div className="testimonial-author">
                <p className="testimonial-name">{item.authorName}</p>
                <p className="testimonial-role">
                  {item.authorRole || ''}
                  {item.productRef ? ` · ${item.productRef}` : ''}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
