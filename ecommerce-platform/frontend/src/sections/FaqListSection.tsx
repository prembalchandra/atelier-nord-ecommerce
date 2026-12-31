import type { FaqListSection as FaqListData } from '@/types/strapi';

export function FaqListSection({ data }: { data: FaqListData }) {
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

        <div className="faq-list">
          {data.items.map((item, idx) => (
            <details key={`${item.question}-${idx}`} className="faq-item">
              <summary className="faq-summary">
                <span>{item.question}</span>
                <span>+</span>
              </summary>
              <p className="faq-answer">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
