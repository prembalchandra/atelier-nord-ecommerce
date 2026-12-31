'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Sparkles, X } from 'lucide-react';

/**
 * Storage key used to show the New Year 2027 celebration popup only once.
 *
 * Easy Testing Guide:
 * 1. Browser DevTools Console: run `localStorage.removeItem('ny2027_popup_seen')` and refresh.
 * 2. Or pass `storageMode="session"` where `<NewYearPopup />` is rendered in `layout.tsx`
 *    to show it once per browser tab/session instead of permanently.
 */
const STORAGE_KEY = 'ny2027_popup_seen';
const EXIT_DURATION_MS = 380;

const BALLOON_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
const FIREWORK_IDS = [1, 2, 3, 4, 5, 6] as const;
const RAY_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
const CONFETTI_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18] as const;
const SPARKLE_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
const GLITTER_STAR_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16] as const;
const SHIMMER_FLAKE_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16] as const;

interface NewYearPopupProps {
  /** Use 'session' during testing to show once per tab, or 'local' for first-time visitors only. */
  storageMode?: 'local' | 'session';
}

function getStorage(mode: 'local' | 'session'): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return mode === 'session' ? window.sessionStorage : window.localStorage;
  } catch {
    return null;
  }
}

export function NewYearPopup({ storageMode = 'local' }: NewYearPopupProps) {
  const [isRendered, setIsRendered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const closeTimerRef = useRef<number | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const ctaButtonRef = useRef<HTMLButtonElement | null>(null);

  const handleClose = useCallback(() => {
    setIsVisible(false);

    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }

    closeTimerRef.current = window.setTimeout(() => {
      setIsRendered(false);
      document.documentElement.classList.remove('ny-popup-open');
      document.body.classList.remove('ny-popup-open');

      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    }, EXIT_DURATION_MS);
  }, []);

  // Trigger only on first visit (client-only to avoid Next.js hydration mismatches)
  useEffect(() => {
    const storage = getStorage(storageMode);
    let alreadySeen = false;

    try {
      alreadySeen = storage?.getItem(STORAGE_KEY) === 'true';
    } catch {
      alreadySeen = false;
    }

    if (alreadySeen) return;

    try {
      storage?.setItem(STORAGE_KEY, 'true');
    } catch {
      // Ignore storage write failures (e.g., strict private browsing quotas)
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    setIsRendered(true);
    document.documentElement.classList.add('ny-popup-open');
    document.body.classList.add('ny-popup-open');

    let innerRafId = 0;
    const rafId = window.requestAnimationFrame(() => {
      innerRafId = window.requestAnimationFrame(() => {
        setIsVisible(true);
        ctaButtonRef.current?.focus();
      });
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      if (innerRafId) {
        window.cancelAnimationFrame(innerRafId);
      }
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
      document.documentElement.classList.remove('ny-popup-open');
      document.body.classList.remove('ny-popup-open');
    };
  }, [storageMode]);

  // Close when pressing the Escape key
  useEffect(() => {
    if (!isRendered) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        handleClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isRendered, handleClose]);

  if (!isRendered) return null;

  return (
    <div
      className={`ny-overlay${isVisible ? ' ny-overlay--open' : ''}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      {/* Mini Firework Bursts ("chhote chhote bam") firing when popup opens */}
      <div className="ny-fireworks-layer" aria-hidden="true">
        {FIREWORK_IDS.map((fwId) => (
          <div key={fwId} className={`ny-firework ny-firework--${fwId}`}>
            <span className="ny-firework-core" />
            {RAY_IDS.map((rayId) => (
              <span key={rayId} className={`ny-ray ny-ray--${rayId}`} />
            ))}
          </div>
        ))}
      </div>

      {/* Confetti Pop Burst originating from behind the card on open */}
      <div className="ny-confetti-layer" aria-hidden="true">
        {CONFETTI_IDS.map((id) => (
          <span key={id} className={`ny-confetti ny-confetti--${id}`} />
        ))}
      </div>

      {/* Rising Colorful SVG Balloons Layer */}
      <div className="ny-balloons-layer" aria-hidden="true">
        {BALLOON_IDS.map((id) => (
          <span key={id} className={`ny-balloon ny-balloon--${id}`}>
            <svg
              className="ny-balloon-svg"
              viewBox="0 0 64 132"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              focusable="false"
            >
              <path
                className="ny-balloon-string"
                d="M32 75C26 89 39 101 31 114C26 121 30 126 32 131"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path className="ny-balloon-knot" d="M28 70L36 70L32 76Z" />
              <ellipse className="ny-balloon-body" cx="32" cy="37" rx="24" ry="30" />
              <path
                className="ny-balloon-body"
                d="M11 50C15 62 24 70 32 70C40 70 49 62 53 50"
              />
              <path
                className="ny-balloon-gloss"
                d="M21 20C15.5 26 14.5 34 17 42"
                stroke="white"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <circle className="ny-balloon-gloss-dot" cx="22" cy="14" r="2.2" fill="white" />
            </svg>
          </span>
        ))}
      </div>

      {/* Ambient Star Sparkles */}
      <div className="ny-sparkles-layer" aria-hidden="true">
        {SPARKLE_IDS.map((id) => (
          <span key={id} className={`ny-sparkle ny-sparkle--${id}`} />
        ))}
      </div>

      {/* Sparkling 4-Point Glitter Stars ("chamkile") */}
      <div className="ny-glitter-layer" aria-hidden="true">
        {GLITTER_STAR_IDS.map((id) => (
          <span key={id} className={`ny-glitter ny-glitter--${id}`} />
        ))}
      </div>

      {/* Falling Shimmer / Glitter Dust Flakes */}
      <div className="ny-shimmer-rain-layer" aria-hidden="true">
        {SHIMMER_FLAKE_IDS.map((id) => (
          <span key={id} className={`ny-flake ny-flake--${id}`} />
        ))}
      </div>

      {/* Radiant Golden Halo Behind Card */}
      <span className="ny-card-halo" aria-hidden="true" />

      {/* Centered Luxury Gala Celebration Card */}
      <div
        className={`ny-dialog${isVisible ? ' ny-dialog--open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ny2027-title"
        aria-describedby="ny2027-desc"
      >
        <span className="ny-dialog-frame" aria-hidden="true" />
        <span className="ny-dialog-sheen" aria-hidden="true" />

        {/* Corner Starlight Accents inside card */}
        <span className="ny-corner ny-corner--tl" aria-hidden="true">
          ✦
        </span>
        <span className="ny-corner ny-corner--tr" aria-hidden="true">
          ✦
        </span>
        <span className="ny-corner ny-corner--bl" aria-hidden="true">
          ✦
        </span>
        <span className="ny-corner ny-corner--br" aria-hidden="true">
          ✦
        </span>

        <button
          type="button"
          className="ny-close-btn"
          onClick={handleClose}
          aria-label="Close New Year 2027 greeting"
        >
          <X size={18} strokeWidth={2.2} aria-hidden="true" />
        </button>

        <div className="ny-badge" aria-hidden="true">
          <Sparkles size={14} strokeWidth={2} />
          <span>Season&apos;s Greetings</span>
        </div>

        <p className="ny-year" aria-hidden="true">
          2027
        </p>

        <h2 id="ny2027-title" className="ny-title">
          Happy New Year 2027!
        </h2>

        <div className="ny-divider" aria-hidden="true">
          <span className="ny-divider-line" />
          <span className="ny-divider-star">✦</span>
          <span className="ny-divider-line" />
        </div>

        <p id="ny2027-desc" className="ny-message">
          Wishing you a year filled with quiet elegance, bright moments, and timeless discoveries.
          Thank you for celebrating another wonderful chapter with us.
        </p>

        <div className="ny-actions">
          <button
            ref={ctaButtonRef}
            type="button"
            className="ny-cta-btn"
            onClick={handleClose}
          >
            <span>Explore Website</span>
            <ArrowRight size={17} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>

        <p className="ny-footer-note" aria-hidden="true">
          Atelier Nord · Welcome to 2027
        </p>
      </div>
    </div>
  );
}
