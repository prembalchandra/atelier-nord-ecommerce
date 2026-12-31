'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import type { GlobalSettings } from '@/types/strapi';
import { useCart } from '@/context/CartContext';
import { resolveMediaUrl } from '@/lib/strapi';
import { CartDrawer } from './CartDrawer';

interface HeaderProps {
  settings: GlobalSettings | null;
}

export function Header({ settings }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { itemCount, wishlist, openDrawer } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const siteName = settings?.siteName || '';
  const navLinks = (settings?.headerNav || []).filter((item) => item.isVisible !== false);
  const currencySymbol = settings?.currencySymbol || '$';
  const freeThreshold = settings?.freeShippingThreshold ?? 150;

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    setMenuOpen(false);
  };

  return (
    <>
      {settings?.announcementEnabled && settings?.announcementText ? (
        <div className="announcement-bar">
          {settings.announcementHref ? (
            <Link href={settings.announcementHref}>{settings.announcementText}</Link>
          ) : (
            <span>{settings.announcementText}</span>
          )}
        </div>
      ) : null}

      <header className="site-header">
        <div className="container header-inner">
          <Link href="/" className="brand-mark" aria-label={siteName || 'Home'}>
            <Image
              src={
                settings?.logo
                  ? resolveMediaUrl(settings.logo)
                  : '/images/atelier-nord-logo.webp'
              }
              alt={siteName || 'Atelier Nord'}
              width={180}
              height={48}
              className="brand-logo-img"
              priority
            />
          </Link>

          <nav className="desktop-nav" aria-label="Primary navigation">
            {navLinks.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return link.isExternal ? (
                <a
                  key={`${link.label}-${link.href}`}
                  href={link.href}
                  className="nav-link"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={`${link.label}-${link.href}`}
                  href={link.href}
                  className={`nav-link ${active ? 'nav-link-active' : ''}`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="header-actions">
            <form onSubmit={handleSearch} className="header-search-form" role="search">
              <Search size={14} aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={settings?.searchPlaceholder || 'Search catalog…'}
                aria-label="Search products"
              />
            </form>

            <Link href="/wishlist" className="icon-btn cart-trigger" aria-label="Wishlist">
              <Heart size={19} />
              {wishlist.length > 0 ? <span className="count-pill">{wishlist.length}</span> : null}
            </Link>

            <Link href="/account" className="icon-btn" aria-label="Account">
              <User size={19} />
            </Link>

            <button
              type="button"
              className="icon-btn cart-trigger"
              aria-label="Open shopping cart"
              onClick={openDrawer}
            >
              <ShoppingBag size={19} />
              {itemCount > 0 ? <span className="count-pill">{itemCount}</span> : null}
            </button>

            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {menuOpen ? (
        <div className="mobile-nav-panel">
          <form onSubmit={handleSearch} className="coupon-row" role="search">
            <input
              type="search"
              className="form-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={settings?.searchPlaceholder || 'Search catalog…'}
              aria-label="Search products"
            />
            <button type="submit" className="btn btn-primary btn-sm">
              Go
            </button>
          </form>
          <nav className="mobile-nav-links" aria-label="Mobile navigation">
            {navLinks.map((link) => (
              <Link
                key={`m-${link.label}-${link.href}`}
                href={link.href}
                className="nav-link"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      ) : null}

      <CartDrawer currencySymbol={currencySymbol} freeShippingThreshold={freeThreshold} />
    </>
  );
}
