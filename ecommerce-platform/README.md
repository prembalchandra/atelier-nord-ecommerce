# Atelier Nord — Headless E-Commerce Platform

A modern, production-ready headless e-commerce architecture built with **Next.js App Router (TypeScript)**, **standalone vanilla CSS**, **GSAP (`ScrollTrigger`, `SplitText`)**, **Strapi 5 Headless CMS**, **MySQL 8+**, **Socket.io WebSockets**, **AI Smart Shopping Assistant**, and **HD WebP studio imagery**.

## Monorepo Architecture

```text
ecommerce-platform/
├── frontend/          # Next.js 15 (App Router, RSC/ISR, Vanilla CSS, GSAP, AI API)
├── backend/           # Strapi 5 Headless CMS + MySQL 8+ + lifecycle webhooks + auto-seed
└── realtime-server/   # Dedicated Socket.io server for live stock, viewers & order tracking
```

## Quick Start

### 1. MySQL 8+ Database
Create an empty UTF-8 database:
```sql
CREATE DATABASE ecommerce_strapi CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Realtime WebSocket Server (`:4001`)
```bash
cd realtime-server
cp .env.example .env
npm install
npm run dev
```

### 3. Strapi 5 Backend (`:1337`)
```bash
cd backend
cp .env.example .env   # Configure MySQL 8+ credentials & random secrets
npm install
npm run develop
```
On first boot (`AUTO_SEED_ON_BOOT=true`), `src/index.js` seeds `Global`, `Home Page` (Dynamic Zone), `Categories`, `Products`, `Reviews`, `Coupons`, and `Pages` (`about`, `contact`, `faq`, `privacy-policy`, `terms`, `return-policy`, `shipping-policy`).

In Strapi Admin (`http://localhost:1337/admin`), enable **Public** role read permissions (`find`, `findOne`) for:
- `global`, `home-page`, `product`, `category`, `page`, `coupon` (and `create` on `order` and `review` for guest checkout/reviews, or authenticate via JWT).

### 4. Next.js Frontend (`:3000`)
```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

## Strict Styling & Performance Rules Followed
- **Zero Tailwind CSS, zero CSS Modules, zero inline styles**: all styling lives in 7 semantic `.css` files under `frontend/src/styles/`.
- **Zero hardcoded frontend text/navigation/banners**: all content, links, footer columns, announcement bar, and dynamic sections are fetched from Strapi 5 with ISR (`revalidate`).
- **GPU-only GSAP motion**: `HeroBanner` animates `transform` & `opacity` only via `gsap` + `SplitText` with `prefers-reduced-motion` respect.
- **Core Web Vitals**: `next/font/google`, explicit `width`/`height` + `aspect-ratio` (`CLS < 0.1`), `priority` strictly on the LCP hero image, `loading="lazy"` below the fold, and `next/dynamic(..., { ssr: false })` on the AI widget.
- **HD WebP Media**: all generated studio photos in `frontend/public/images/` are converted to compressed `.webp`.

## AI Image Generation Prompts (Studio Asset Set)
1. **Hero Banner (16:9):** Minimalist Scandinavian architectural console table in pale travertine stone holding a cordless brushed-aluminum dome table lamp glowing softly warm and a matte chalk ceramic vessel, clean negative space on the left, morning daylight, zero text.
2. **Category Cards (4:3 / 1:1):** Isolated studio shots of (a) brushed-aluminum task lamp, (b) matte chalk stoneware pitcher & tumblers, (c) pale warm-gray acoustic wool wireless speaker, (d) solid white oak desk organizer tray — neutral `#F4F4F1` backdrop, zero text.
3. **Product Shots (1:1):** Centered studio product photography with subtle contact shadows on `#F7F7F5` seamless backdrop, no logos or watermarks.
