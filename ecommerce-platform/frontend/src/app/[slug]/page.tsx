import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCmsPageBySlug, getGlobalSettings, resolveMediaUrl } from '@/lib/strapi';
import { buildMetadata } from '@/lib/seo';
import { SectionRenderer } from '@/sections/SectionRenderer';
import { ContactFormClient } from '@/components/cms/ContactFormClient';
import { RichContent } from '@/components/cms/RichContent';
import { PageHeroBanner } from '@/sections/PageHeroBanner';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = await getCmsPageBySlug(slug);
  return buildMetadata(page?.seo, {
    title: page?.title || slug,
    description: page?.summary,
    path: `/${slug}`,
  });
}

export default async function CmsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [page, settings] = await Promise.all([getCmsPageBySlug(slug), getGlobalSettings()]);

  if (!page) {
    notFound();
  }

  const currencySymbol = settings?.currencySymbol || '$';
  const hasDynamicSections = Array.isArray(page.sections) && page.sections.length > 0;
  const cmsHeroImage = page.heroImage
    ? resolveMediaUrl(page.heroImage)
    : slug === 'about'
      ? '/images/promo-craft.webp'
      : slug === 'contact'
        ? '/images/blog-ceramics.webp'
        : slug === 'faq'
          ? '/images/blog-lighting.webp'
          : '/images/blog-audio.webp';

  return (
    <>
      <PageHeroBanner
        eyebrow={page.eyebrow}
        title={page.title}
        subtitle={page.summary}
        meta={page.lastUpdatedLabel}
        imageUrl={cmsHeroImage}
        imageAlt={page.heroImageAlt || page.title}
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: page.title }]}
      />

      {/* Dynamic Zone Sections — 100% Add/Edit/Reorder/Hide in Strapi 5 Admin */}
      {hasDynamicSections ? (
        <SectionRenderer sections={page.sections!} currencySymbol={currencySymbol} />
      ) : null}

      {page.pageType === 'contact' ? (
        <section className="container contact-grid">
          <div className="contact-card">
            <h2>{page.contactCardTitle || 'Direct Channels'}</h2>
            {Array.isArray(page.contactChannels) && page.contactChannels.length > 0 ? (
              page.contactChannels
                .filter((item) => item.isVisible !== false)
                .map((item, idx) => {
                  const isExternal =
                    typeof item.href === 'string' && /^https?:\/\//i.test(item.href);
                  return (
                    <div key={`${item.label}-${idx}`} className="contact-channel-item">
                      <span className="form-label">{item.label}</span>
                      {item.href ? (
                        <a
                          href={item.href}
                          className="contact-channel-link"
                          target={isExternal ? '_blank' : undefined}
                          rel={isExternal ? 'noopener noreferrer' : undefined}
                        >
                          {item.value}
                        </a>
                      ) : (
                        <p className="contact-channel-value">{item.value}</p>
                      )}
                    </div>
                  );
                })
            ) : (
              <>
                {settings?.contactEmail ? (
                  <div className="contact-channel-item">
                    <span className="form-label">Email</span>
                    <p className="contact-channel-value">{settings.contactEmail}</p>
                  </div>
                ) : null}
                {settings?.contactPhone ? (
                  <div className="contact-channel-item">
                    <span className="form-label">Phone</span>
                    <p className="contact-channel-value">{settings.contactPhone}</p>
                  </div>
                ) : null}
                {settings?.contactAddress ? (
                  <div className="contact-channel-item">
                    <span className="form-label">Showroom</span>
                    <p className="contact-channel-value">{settings.contactAddress}</p>
                  </div>
                ) : null}
              </>
            )}
            <RichContent content={page.content} className="category-desc" />
          </div>
          <div className="checkout-section">
            <h2 className="checkout-section-title">{page.contactFormTitle || 'Send a Message'}</h2>
            <ContactFormClient />
          </div>
        </section>
      ) : page.faqItems && page.faqItems.length > 0 ? (
        <section className="container section-spacing">
          <div className="section-header">
            <div className="section-heading-group">
              <span className="eyebrow">Common Questions</span>
              <h2 className="section-title">Frequently Asked Questions</h2>
              <RichContent content={page.content} />
            </div>
          </div>
          <div className="faq-list">
            {page.faqItems.map((item, idx) => (
              <details key={`${item.question}-${idx}`} className="faq-item">
                <summary className="faq-summary">
                  <span>{item.question}</span>
                  <span>+</span>
                </summary>
                <p className="faq-answer">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      ) : !hasDynamicSections ? (
        <section className="container cms-prose">
          <RichContent content={page.content} />
        </section>
      ) : null}

      {/* Bottom Dynamic Zone (e.g. Product Slider) — 100% Editable in Strapi 5 Admin */}
      {page.bottomSections && page.bottomSections.length > 0 ? (
        <SectionRenderer sections={page.bottomSections} currencySymbol={currencySymbol} />
      ) : null}
    </>
  );
}
