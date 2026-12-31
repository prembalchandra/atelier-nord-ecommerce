import Image from 'next/image';
import Link from 'next/link';
import type { GlobalSettings } from '@/types/strapi';
import { resolveMediaUrl } from '@/lib/strapi';

interface FooterProps {
  settings: GlobalSettings | null;
}

export function Footer({ settings }: FooterProps) {
  const columns = (settings?.footerColumns || []).filter((col) => col.isVisible !== false);

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link href="/" className="brand-mark" aria-label={settings?.siteName || 'Home'}>
              <Image
                src={
                  settings?.logo
                    ? resolveMediaUrl(settings.logo)
                    : '/images/atelier-nord-logo.webp'
                }
                alt={settings?.siteName || 'Atelier Nord'}
                width={200}
                height={54}
                className="footer-logo-img"
                loading="lazy"
              />
            </Link>
            {settings?.footerTagline ? (
              <p className="footer-brand-copy">{settings.footerTagline}</p>
            ) : null}
            <div className="footer-contact-list">
              {settings?.contactEmail ? <span>{settings.contactEmail}</span> : null}
              {settings?.contactPhone ? <span>{settings.contactPhone}</span> : null}
              {settings?.contactAddress ? <span>{settings.contactAddress}</span> : null}
            </div>
          </div>

          {columns.map((col) => (
            <div key={col.heading}>
              <h3 className="footer-col-heading">{col.heading}</h3>
              <ul className="footer-col-links">
                {(col.links || [])
                  .filter((l) => l.isVisible !== false)
                  .map((link) => (
                    <li key={`${col.heading}-${link.label}`}>
                      {link.isExternal ? (
                        <a
                          href={link.href}
                          className="footer-link"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link href={link.href} className="footer-link">
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="footer-bottom">
          <span>{settings?.copyrightText || ''}</span>
          <span>{settings?.siteTagline || ''}</span>
        </div>
      </div>
    </footer>
  );
}
