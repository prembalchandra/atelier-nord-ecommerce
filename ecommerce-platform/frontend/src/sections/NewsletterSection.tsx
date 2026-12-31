'use client';

import { useState, type FormEvent } from 'react';
import type { NewsletterSectionData } from '@/types/strapi';

export function NewsletterSection({ data }: { data: NewsletterSectionData }) {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (data.isVisible === false) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setEmail('');
  };

  return (
    <section className="section-spacing">
      <div className="container">
        <div className="newsletter-box">
          <div>
            {data.eyebrow ? <span className="eyebrow">{data.eyebrow}</span> : null}
            <h2 className="section-title">{data.title}</h2>
            {data.description ? <p className="section-subtitle">{data.description}</p> : null}
          </div>

          <div>
            {submitted ? (
              <div className="notice-banner notice-banner-success" role="status">
                {data.successMessage}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="newsletter-form">
                <input
                  type="email"
                  required
                  className="form-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={data.inputPlaceholder}
                  aria-label={data.inputPlaceholder}
                />
                <button type="submit" className="btn btn-primary">
                  {data.submitLabel}
                </button>
              </form>
            )}
            {data.privacyNote ? <p className="newsletter-note">{data.privacyNote}</p> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
