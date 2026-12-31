'use strict';

const fs = require('node:fs');
const path = require('node:path');
const seedData = require('./data/seed.json');

const MEDIA_MANIFEST = [
  { folder: 'Brand', file: 'atelier-nord-logo.webp', alt: 'Atelier Nord logo' },
  { folder: 'Brand', file: 'atelier-nord-logo-light.webp', alt: 'Atelier Nord light logo for dark footer' },
  { folder: 'Banners', file: 'hero-living.webp', alt: 'Minimalist studio living scene with aluminum lamp and ceramic vessel' },
  { folder: 'Banners', file: 'promo-craft.webp', alt: 'Detail of sustainable brushed aluminum, stoneware, and solid oak' },
  { folder: 'Categories', file: 'cat-lighting.webp', alt: 'Lighting category — brushed aluminum task lamp' },
  { folder: 'Categories', file: 'cat-ceramics.webp', alt: 'Ceramics category — matte stoneware carafe and tumblers' },
  { folder: 'Categories', file: 'cat-audio.webp', alt: 'Audio category — minimalist acoustic wool wireless speaker' },
  { folder: 'Categories', file: 'cat-workspace.webp', alt: 'Workspace category — oak desk tray and slate pen stand' },
  { folder: 'Products', file: 'prod-lamp.webp', alt: 'Solis Table Lamp studio product shot' },
  { folder: 'Products', file: 'prod-carafe.webp', alt: 'Kova Ceramic Carafe Set studio product shot' },
  { folder: 'Products', file: 'prod-speaker.webp', alt: 'Aural One Wireless Speaker studio product shot' },
  { folder: 'Products', file: 'prod-headphones.webp', alt: 'Mono Studio Headphones studio product shot' },
  { folder: 'Products', file: 'prod-tray.webp', alt: 'Vesper Desk Tray studio product shot' },
  { folder: 'Blog', file: 'blog-lighting.webp', alt: 'Lighting Quiet Rooms editorial cover' },
  { folder: 'Blog', file: 'blog-ceramics.webp', alt: 'Inside the Kiln stoneware editorial cover' },
  { folder: 'Blog', file: 'blog-audio.webp', alt: 'Designing Sound Objects editorial cover' },
];

const PRODUCT_IMAGE_MAP = {
  'solis-table-lamp': ['prod-lamp.webp', 'cat-lighting.webp'],
  'kova-ceramic-carafe-set': ['prod-carafe.webp', 'cat-ceramics.webp'],
  'aural-one-wireless-speaker': ['prod-speaker.webp', 'cat-audio.webp'],
  'mono-studio-headphones': ['prod-headphones.webp', 'cat-audio.webp'],
  'vesper-desk-tray': ['prod-tray.webp', 'cat-workspace.webp'],
  'luma-linear-desk-bar': ['cat-lighting.webp', 'prod-lamp.webp'],
  'sora-espresso-cups': ['cat-ceramics.webp', 'prod-carafe.webp'],
  'forma-modular-pen-stand': ['cat-workspace.webp', 'prod-tray.webp'],
};

const CATEGORY_IMAGE_MAP = {
  lighting: 'cat-lighting.webp',
  ceramics: 'cat-ceramics.webp',
  audio: 'cat-audio.webp',
  workspace: 'cat-workspace.webp',
};

const BLOG_IMAGE_MAP = {
  'lighting-quiet-rooms': 'blog-lighting.webp',
  'inside-the-kiln-matte-stoneware': 'blog-ceramics.webp',
  'designing-sound-objects': 'blog-audio.webp',
};

async function emitRealtimeWebhook(eventType, payload) {
  const url = process.env.REALTIME_WEBHOOK_URL;
  if (!url) return;

  try {
    await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-webhook-secret': process.env.REALTIME_WEBHOOK_SECRET || '',
      },
      body: JSON.stringify({
        event: eventType,
        data: payload,
        timestamp: new Date().toISOString(),
      }),
    });
  } catch (err) {
    strapi.log.warn(`[realtime-webhook] Failed to emit ${eventType}: ${err.message}`);
  }
}

async function ensureMediaFolder(strapi, name) {
  const existing = await strapi
    .query('plugin::upload.folder')
    .findOne({ where: { name, parent: null } });
  if (existing) return existing;

  const folderService = strapi.plugin('upload').service('folder');
  if (folderService && typeof folderService.create === 'function') {
    return folderService.create({ name, parent: null });
  }

  const all = await strapi.query('plugin::upload.folder').findMany({});
  const nextPathId = all.reduce((max, f) => Math.max(max, Number(f.pathId) || 0), 0) + 1;
  return strapi.query('plugin::upload.folder').create({
    data: {
      name,
      pathId: nextPathId,
      path: `/${nextPathId}`,
      parent: null,
    },
  });
}

async function ensureMediaLibraryAssets(strapi) {
  const uploadDir = path.join(strapi.dirs.static.public, 'uploads');
  const fileMap = {};
  const folderMap = {};

  for (const item of MEDIA_MANIFEST) {
    if (!folderMap[item.folder]) {
      folderMap[item.folder] = await ensureMediaFolder(strapi, item.folder);
    }
    const folder = folderMap[item.folder];
    const sourcePath = path.join(uploadDir, item.file);
    if (!fs.existsSync(sourcePath)) {
      strapi.log.warn(`[media] Missing file on disk: ${sourcePath}`);
      continue;
    }

    const existing = await strapi
      .query('plugin::upload.file')
      .findOne({ where: { name: item.file } });

    if (existing) {
      // Ensure folder placement is correct even if previously created at root
      if (existing.folderPath !== folder.path) {
        await strapi.query('plugin::upload.file').update({
          where: { id: existing.id },
          data: { folder: folder.id, folderPath: folder.path },
        });
      }
      fileMap[item.file] = existing;
      continue;
    }

    const stat = fs.statSync(sourcePath);
    const uploadService = strapi.plugin('upload').service('upload');
    const uploaded = await uploadService.upload({
      data: {
        fileInfo: {
          name: item.file,
          alternativeText: item.alt,
          caption: item.alt,
          folder: folder.id,
        },
      },
      files: {
        filepath: sourcePath,
        originalFilename: item.file,
        mimetype: 'image/webp',
        size: stat.size,
      },
    });

    const savedFile = Array.isArray(uploaded) ? uploaded[0] : uploaded;
    if (savedFile) {
      // Explicitly guarantee folderPath matches Media Library folder
      await strapi.query('plugin::upload.file').update({
        where: { id: savedFile.id },
        data: { folder: folder.id, folderPath: folder.path },
      });
      fileMap[item.file] = savedFile;
      strapi.log.info(`[media] Uploaded ${item.file} -> folder "${item.folder}"`);
    }
  }

  return fileMap;
}

async function seedIfEmpty(strapi) {
  if (process.env.AUTO_SEED_ON_BOOT === 'false') return;

  try {
    const existingGlobal = await strapi.documents('api::global.global').findFirst();
    if (!existingGlobal) {
      strapi.log.info('[seed] Initializing Strapi 5 store catalog and CMS content...');

      await strapi.documents('api::global.global').create({
        data: seedData.global,
      });

      const categoryDocMap = {};
      for (const cat of seedData.categories) {
        const created = await strapi.documents('api::category.category').create({
          data: cat,
          status: 'published',
        });
        categoryDocMap[cat.slug] = created.documentId;
      }

      const productDocIds = [];
      const flashSaleDocIds = [];
      for (const prod of seedData.products) {
        const { categorySlug, ...rest } = prod;
        const created = await strapi.documents('api::product.product').create({
          data: {
            ...rest,
            category: categorySlug ? categoryDocMap[categorySlug] : undefined,
          },
          status: 'published',
        });
        productDocIds.push(created.documentId);
        if (prod.isFlashSale) flashSaleDocIds.push(created.documentId);

        const matchingReviews = seedData.reviews.filter((r) => r.productSlug === prod.slug);
        for (const rev of matchingReviews) {
          const { productSlug, ...reviewData } = rev;
          await strapi.documents('api::review.review').create({
            data: { ...reviewData, product: created.documentId },
            status: 'published',
          });
        }
      }

      for (const coupon of seedData.coupons) {
        await strapi.documents('api::coupon.coupon').create({ data: coupon });
      }

      for (const page of seedData.pages) {
        await strapi.documents('api::page.page').create({
          data: page,
          status: 'published',
        });
      }

      const sections = seedData.homePage.sections.map((section) => {
        if (section.__component === 'sections.category-grid') {
          return { ...section, categories: Object.values(categoryDocMap) };
        }
        if (section.__component === 'sections.product-carousel') {
          return { ...section, products: productDocIds };
        }
        if (section.__component === 'sections.flash-sale') {
          return {
            ...section,
            products: flashSaleDocIds.length ? flashSaleDocIds : productDocIds.slice(0, 4),
          };
        }
        return section;
      });

      await strapi.documents('api::home-page.home-page').create({
        data: {
          title: seedData.homePage.title,
          seo: seedData.homePage.seo,
          sections,
        },
        status: 'published',
      });
      strapi.log.info('[seed] Strapi 5 initial content seeded successfully.');
    }

    // Ensure Blog Posts exist even when upgrading an already-seeded database
    const existingBlogs = await strapi.documents('api::blog-post.blog-post').findMany({ limit: 5 });
    if (!existingBlogs || existingBlogs.length === 0) {
      for (const post of seedData.blogPosts || []) {
        await strapi.documents('api::blog-post.blog-post').create({
          data: post,
          status: 'published',
        });
      }
      strapi.log.info('[seed] Seeded initial Blog Posts.');
    }
  } catch (err) {
    strapi.log.error(`[seed] Error seeding database: ${err.message}`);
  }
}

async function syncMediaRelationsAndNav(strapi, fileMap) {
  try {
    // 1. Update Global logo, footerLogo, favicon, and ensure Journal link is in nav & footer
    const globalDoc = await strapi.documents('api::global.global').findFirst({
      populate: ['headerNav', 'footerColumns', 'footerColumns.links', 'logo', 'footerLogo', 'favicon'],
    });
    if (globalDoc) {
      const hasBlogNav = (globalDoc.headerNav || []).some((l) => l.href === '/blog');
      const nextNav = hasBlogNav
        ? globalDoc.headerNav
        : [
            ...(globalDoc.headerNav || []).slice(0, 5),
            { label: 'Journal', href: '/blog', isExternal: false, isVisible: true },
            ...(globalDoc.headerNav || []).slice(5),
          ];

      const needsTrackFix = (globalDoc.footerColumns || []).some((col) =>
        (col.links || []).some((l) => l.href === '/order/AN-2026-1042'),
      );
      const nextFooterCols = (globalDoc.footerColumns || []).map((col) => {
        let links = col.links || [];
        if (col.heading === 'Studio' && !links.some((l) => l.href === '/blog')) {
          links = [
            ...links.slice(0, 1),
            { label: 'Journal / Blog', href: '/blog', isExternal: false, isVisible: true },
            ...links.slice(1),
          ];
        }
        links = links.map((l) =>
          l.href === '/order/AN-2026-1042' ? { ...l, href: '/order' } : l,
        );
        return { ...col, links };
      });

      const updateData = {};
      if (!globalDoc.logo && fileMap['atelier-nord-logo.webp']) {
        updateData.logo = fileMap['atelier-nord-logo.webp'].id;
      }
      if (!globalDoc.footerLogo && fileMap['atelier-nord-logo-light.webp']) {
        updateData.footerLogo = fileMap['atelier-nord-logo-light.webp'].id;
      }
      if (!globalDoc.favicon && fileMap['atelier-nord-logo.webp']) {
        updateData.favicon = fileMap['atelier-nord-logo.webp'].id;
      }
      if (!hasBlogNav || needsTrackFix) {
        updateData.headerNav = nextNav.map(({ id, ...rest }) => rest);
        updateData.footerColumns = nextFooterCols.map(({ id, links, ...colRest }) => ({
          ...colRest,
          links: (links || []).map(({ id: _lid, ...lRest }) => lRest),
        }));
      }

      if (Object.keys(updateData).length > 0) {
        await strapi.documents('api::global.global').update({
          documentId: globalDoc.documentId,
          data: updateData,
        });
      }
    }

    // 2. Link Category images from Media Library "Categories" folder
    const categories = await strapi.documents('api::category.category').findMany({
      populate: ['image'],
      status: 'published',
    });
    for (const cat of categories) {
      const targetFile = CATEGORY_IMAGE_MAP[cat.slug];
      if (targetFile && fileMap[targetFile] && !cat.image) {
        await strapi.documents('api::category.category').update({
          documentId: cat.documentId,
          data: { image: fileMap[targetFile].id },
          status: 'published',
        });
      }
    }

    // 3. Link Product images from Media Library "Products" folder
    const products = await strapi.documents('api::product.product').findMany({
      populate: ['images'],
      status: 'published',
    });
    for (const prod of products) {
      const targetFiles = PRODUCT_IMAGE_MAP[prod.slug] || [];
      const ids = targetFiles.map((f) => fileMap[f]?.id).filter(Boolean);
      if (ids.length > 0 && (!prod.images || prod.images.length === 0)) {
        await strapi.documents('api::product.product').update({
          documentId: prod.documentId,
          data: { images: ids },
          status: 'published',
        });
      }
    }

    // 4. Link Blog cover images from Media Library "Blog" folder
    const blogs = await strapi.documents('api::blog-post.blog-post').findMany({
      populate: ['coverImage'],
      status: 'published',
    });
    for (const post of blogs) {
      const targetFile = BLOG_IMAGE_MAP[post.slug];
      if (targetFile && fileMap[targetFile] && !post.coverImage) {
        await strapi.documents('api::blog-post.blog-post').update({
          documentId: post.documentId,
          data: { coverImage: fileMap[targetFile].id },
          status: 'published',
        });
      }
    }

    // 5. Link Home Page hero & promo images from Media Library "Banners" folder
    const home = await strapi.documents('api::home-page.home-page').findFirst({
      populate: ['sections'],
      status: 'published',
    });
    if (home && Array.isArray(home.sections)) {
      let changed = false;
      const populatedHome = await strapi.documents('api::home-page.home-page').findFirst({
        populate: {
          sections: {
            on: {
              'sections.hero-banner': { populate: ['image', 'primaryCta', 'secondaryCta', 'slides'] },
              'sections.category-grid': { populate: ['cta', 'categories'] },
              'sections.product-carousel': { populate: ['cta', 'products'] },
              'sections.flash-sale': { populate: ['cta', 'products'] },
              'sections.promo-banner': { populate: ['image', 'cta', 'highlights'] },
              'sections.testimonials': { populate: ['items'] },
              'sections.newsletter': { populate: '*' },
            },
          },
        },
        status: 'published',
      });

      const nextSections = (populatedHome?.sections || []).map((sec) => {
        const clean = { ...sec };
        delete clean.id;
        if (clean.primaryCta) {
          const { id, ...rest } = clean.primaryCta;
          clean.primaryCta = rest;
        }
        if (clean.secondaryCta) {
          const { id, ...rest } = clean.secondaryCta;
          clean.secondaryCta = rest;
        }
        if (clean.cta) {
          const { id, ...rest } = clean.cta;
          clean.cta = rest;
        }
        if (Array.isArray(clean.highlights)) {
          clean.highlights = clean.highlights.map(({ id, ...rest }) => rest);
        }
        if (Array.isArray(clean.items)) {
          clean.items = clean.items.map(({ id, ...rest }) => rest);
        }
        if (Array.isArray(clean.categories)) {
          clean.categories = clean.categories.map((c) => c.documentId || c.id);
        }
        if (Array.isArray(clean.products)) {
          clean.products = clean.products.map((p) => p.documentId || p.id);
        }
        if (clean.__component === 'sections.hero-banner' && !clean.image && fileMap['hero-living.webp']) {
          clean.image = fileMap['hero-living.webp'].id;
          changed = true;
        } else if (clean.image && typeof clean.image === 'object') {
          clean.image = clean.image.id;
        }
        if (clean.__component === 'sections.promo-banner' && !clean.image && fileMap['promo-craft.webp']) {
          clean.image = fileMap['promo-craft.webp'].id;
          changed = true;
        }
        return clean;
      });

      if (changed) {
        await strapi.documents('api::home-page.home-page').update({
          documentId: home.documentId,
          data: { sections: nextSections },
          status: 'published',
        });
      }
    }

    // 6. Populate About & FAQ dynamic-zone sections with real Media Library images & products
    const allProductDocs = await strapi.documents('api::product.product').findMany({
      status: 'published',
      limit: 20,
    });
    const allProdDocIds = allProductDocs.map((p) => p.documentId);

    const aboutPage = await strapi.documents('api::page.page').findFirst({
      filters: { slug: 'about' },
      populate: ['sections', 'bottomSections'],
      status: 'published',
    });
    if (aboutPage && (!aboutPage.sections || aboutPage.sections.length === 0)) {
      await strapi.documents('api::page.page').update({
        documentId: aboutPage.documentId,
        data: {
          sections: [
            {
              __component: 'sections.split-content',
              isVisible: true,
              eyebrow: 'Origin & Ethos',
              title: 'Designed for quiet longevity',
              description:
                'We partner directly with small-batch foundries, ceramic kilns, and acoustic engineers across Scandinavia, Japan, and California. Every edition is tested in real homes for months before entering our permanent collection.',
              secondaryDescription:
                'Our digital storefront runs on the same philosophy: uncluttered spaces, honest specifications, live inventory transparency, and immediate support when you need guidance.',
              image: fileMap['blog-ceramics.webp']?.id,
              imageAlt: 'Hand-thrown matte stoneware vessels in natural studio light',
              layout: 'image-right',
              tone: 'light',
              cta: { label: 'Explore Collection →', href: '/shop', variant: 'primary', isExternal: false },
            },
            {
              __component: 'sections.metrics-band',
              isVisible: true,
              items: [
                { value: '85%', label: 'Recycled anodized aluminum chassis' },
                { value: '1,280°C', label: 'High-fire matte stoneware kilns' },
                { value: '5 Years', label: 'Modular studio repair warranty' },
                { value: '30 Days', label: 'Complimentary in-home trial' },
              ],
            },
            {
              __component: 'sections.pillars-grid',
              isVisible: true,
              eyebrow: 'Three Pillars',
              title: 'How every edition is built',
              subtitle:
                'From first aluminum billet to final protective pulp box, we remove excess rather than adding it.',
              items: [
                {
                  title: 'Architectural Restraint',
                  description:
                    'Proportions are tested in lived-in apartments and studios so every lamp, tray, and speaker harmonizes effortlessly.',
                  iconKey: 'craft',
                },
                {
                  title: 'Responsible Sourcing',
                  description:
                    'FSC-certified solid oak, natural merino felt, lead-free glazes, and 100% plastic-free molded pulp packaging.',
                  iconKey: 'eco',
                },
                {
                  title: 'Built to Be Repaired',
                  description:
                    'Replaceable USB-C batteries, removable opal diffusers, and serviceable drivers keep pieces out of landfills.',
                  iconKey: 'warranty',
                },
              ],
            },
            {
              __component: 'sections.split-content',
              isVisible: true,
              eyebrow: 'Partner Ateliers',
              title: 'Crafted across three workshops',
              description:
                'Our lighting housings are CNC-milled in northern Europe, ceramics thrown by family-owned kilns in Japan, and acoustic systems tuned in San Francisco.',
              image: fileMap['blog-lighting.webp']?.id,
              imageAlt: 'Evening light study with brass and opal desk lamp',
              layout: 'image-left',
              tone: 'light',
              cta: { label: 'Read Our Journal', href: '/blog', variant: 'outline', isExternal: false },
            },
          ],
          bottomSections: [
            {
              __component: 'sections.product-carousel',
              isVisible: true,
              eyebrow: 'From Our Workshops',
              title: 'Signature Editions',
              subtitle: 'Explore the complete catalog crafted across our partner ateliers.',
              filterMode: 'manual',
              maxItems: 12,
              cta: { label: 'Explore All', href: '/shop', variant: 'outline', isExternal: false },
              products: allProdDocIds,
            },
          ],
        },
        status: 'published',
      });
      strapi.log.info('[seed] Populated editable About page dynamic-zone sections.');
    }

    // Ensure About page bottomSections include Company, Testimonials ("Trusted by architects & homes"), and FAQ
    const aboutForBottom = await strapi.documents('api::page.page').findFirst({
      filters: { slug: 'about' },
      populate: ['bottomSections'],
      status: 'published',
    });
    if (aboutForBottom && (!aboutForBottom.bottomSections || aboutForBottom.bottomSections.length < 4)) {
      await strapi.documents('api::page.page').update({
        documentId: aboutForBottom.documentId,
        data: {
          bottomSections: [
            {
              __component: 'sections.product-carousel',
              isVisible: true,
              eyebrow: 'From Our Workshops',
              title: 'Signature Editions',
              subtitle: 'Explore the complete catalog crafted across our partner ateliers.',
              filterMode: 'manual',
              maxItems: 12,
              cta: { label: 'Explore All', href: '/shop', variant: 'outline', isExternal: false },
              products: allProdDocIds,
            },
            {
              __component: 'sections.split-content',
              isVisible: true,
              eyebrow: 'About Our Company',
              title: 'Built with transparency, crafted to endure',
              description:
                'Atelier Nord operates directly with small-batch foundries, family ceramic kilns, and acoustic engineers — removing traditional retail markups while backing every edition with a 5-year modular warranty.',
              secondaryDescription:
                'From raw aluminum extrusion to carbon-neutral doorstep delivery, every stage is thoughtfully traceable.',
              image: fileMap['promo-craft.webp']?.id,
              imageAlt: 'Atelier Nord brushed aluminum, matte stoneware, and oak craft materials',
              layout: 'image-right',
              tone: 'stone',
              cta: { label: 'Contact Concierge →', href: '/contact', variant: 'primary', isExternal: false },
            },
            {
              __component: 'sections.testimonials',
              isVisible: true,
              eyebrow: 'Verified Collectors',
              title: 'Trusted by architects & homes',
              subtitle: 'Notes from studios and households living with our objects every day.',
              items: [
                {
                  quote: 'Every proportion feels intentional. The Solis Lamp completely transformed the atmosphere of our reading nook.',
                  authorName: 'Elena Rostova',
                  authorRole: 'Interior Architect, Copenhagen',
                  rating: 5,
                  productRef: 'Solis Table Lamp',
                  isVerified: true,
                },
                {
                  quote: 'Fastest shipping I have experienced and live order tracking updated to the exact minute our Aural One arrived.',
                  authorName: 'David Okafor',
                  authorRole: 'Sound Designer, London',
                  rating: 5,
                  productRef: 'Aural One Wireless Speaker',
                  isVerified: true,
                },
                {
                  quote: 'The matte glaze on the Kova carafe feels extraordinary in hand. Zero drips, timeless silhouette.',
                  authorName: 'Sora Takahashi',
                  authorRole: 'Ceramic Collector, Kyoto',
                  rating: 5,
                  productRef: 'Kova Ceramic Carafe Set',
                  isVerified: true,
                },
              ],
            },
            {
              __component: 'sections.faq-list',
              isVisible: true,
              eyebrow: 'Studio FAQ',
              title: 'Frequently Asked Questions',
              subtitle: 'Clear answers about our workshops, materials, warranties, and global delivery.',
              items: [
                {
                  question: 'Where are Atelier Nord editions manufactured?',
                  answer: 'Our lighting housings are CNC-milled in northern Europe, ceramics thrown in small family kilns in Japan, and acoustic hardware engineered in San Francisco.',
                  category: 'Studio',
                },
                {
                  question: 'Do your products include a repair warranty?',
                  answer: 'Yes. Every lighting and acoustic object carries a 5-year studio warranty covering electronics, replaceable batteries, and structural hardware.',
                  category: 'Warranty',
                },
                {
                  question: 'Do you offer trade pricing for architects & interior designers?',
                  answer: 'Yes. Contact our studio concierge via /contact with your project scope for trade catalogs and volume lead times.',
                  category: 'Trade',
                },
                {
                  question: 'How sustainable is your packaging?',
                  answer: 'Every shipment travels 100% plastic-free inside custom molded pulp inserts with carbon-neutral insured courier delivery.',
                  category: 'Sustainability',
                },
              ],
            },
          ],
        },
        status: 'published',
      });
      strapi.log.info('[seed] Updated About page bottomSections (Slider + Company + Testimonials + FAQ).');
    }

    const faqPage = await strapi.documents('api::page.page').findFirst({
      filters: { slug: 'faq' },
      populate: ['sections', 'bottomSections'],
      status: 'published',
    });
    if (faqPage && (!faqPage.sections || faqPage.sections.length === 0)) {
      await strapi.documents('api::page.page').update({
        documentId: faqPage.documentId,
        data: {
          sections: [
            {
              __component: 'sections.split-content',
              isVisible: true,
              eyebrow: 'About Our Products',
              title: 'Architectural craft built to last',
              description:
                'Every Atelier Nord edition is machined from recycled 6061 aluminum, kiln-fired matte stoneware, solid FSC oak, and acoustic-grade woven wool.',
              secondaryDescription:
                'Rather than sealing electronics inside disposable shells, our lighting and audio objects feature replaceable batteries, removable opal glass shades, and a 5-year studio warranty.',
              image: fileMap['promo-craft.webp']?.id,
              imageAlt: 'Recycled brushed aluminum, stoneware, and solid oak studio materials',
              layout: 'image-right',
              tone: 'light',
              cta: { label: 'Explore Collection →', href: '/shop', variant: 'primary', isExternal: false },
            },
            {
              __component: 'sections.split-content',
              isVisible: true,
              eyebrow: 'Care, Delivery & Trial',
              title: 'Honest stock & effortless ownership',
              description:
                'Every product page syncs live with our warehouse via WebSockets so availability is always accurate before checkout. Orders ship insured in plastic-free molded pulp packaging.',
              secondaryDescription:
                'Experience any piece in your own home with our 30-day complimentary trial, easy returns, and direct concierge support for sizing or specification questions.',
              image: fileMap['blog-lighting.webp']?.id,
              imageAlt: 'Warm brushed brass and opal desk lamp beside midnight navy armchair',
              layout: 'image-left',
              tone: 'stone',
              cta: { label: 'Ask Concierge', href: '/contact', variant: 'outline', isExternal: false },
            },
          ],
          bottomSections: [
            {
              __component: 'sections.product-carousel',
              isVisible: true,
              eyebrow: 'From Our Workshops',
              title: 'Signature Editions',
              subtitle: 'Swipe through our studio catalog backed by a 5-year repair warranty.',
              filterMode: 'manual',
              maxItems: 12,
              cta: { label: 'Explore All', href: '/shop', variant: 'outline', isExternal: false },
              products: allProdDocIds,
            },
          ],
        },
        status: 'published',
      });
      strapi.log.info('[seed] Populated editable FAQ page dynamic-zone sections.');
    }

    // 7. Populate Global trackingPageSections (About Company + Newsletter) for /order/[id]
    const globalForTracking = await strapi.documents('api::global.global').findFirst({
      populate: ['trackingPageSections'],
    });
    if (
      globalForTracking &&
      (!globalForTracking.trackingPageSections || globalForTracking.trackingPageSections.length === 0)
    ) {
      await strapi.documents('api::global.global').update({
        documentId: globalForTracking.documentId,
        data: {
          trackingPageSections: [
            {
              __component: 'sections.split-content',
              isVisible: true,
              eyebrow: 'About Our Company',
              title: 'Atelier Nord — Objects built to endure',
              description:
                'We partner directly with small-batch foundries, ceramic kilns, and acoustic engineers to craft calm, repairable everyday objects. Every shipment travels carbon-neutral with full transit insurance and our 5-year studio warranty.',
              secondaryDescription:
                'Questions about your delivery or finishes? Our studio concierge team is here Monday through Friday.',
              image: fileMap['promo-craft.webp']?.id,
              imageAlt: 'Atelier Nord brushed aluminum, matte stoneware, and oak materials',
              layout: 'image-right',
              tone: 'stone',
              cta: { label: 'Learn About Our Studio →', href: '/about', variant: 'primary', isExternal: false },
            },
            {
              __component: 'sections.newsletter',
              isVisible: true,
              eyebrow: 'Private Dispatch',
              title: 'Receive quiet releases first',
              description:
                'Occasional notes on new studio editions, archive restocks, and private member invitations. No clutter.',
              inputPlaceholder: 'Enter your email address',
              submitLabel: 'Subscribe',
              successMessage: 'Thank you for subscribing to the Atelier Nord dispatch.',
              privacyNote: 'We respect your inbox. Unsubscribe anytime.',
            },
          ],
        },
      });
      strapi.log.info('[seed] Populated editable Global trackingPageSections (Company + Newsletter).');
    }

    // 8. Populate Global wishlistPageSections (6 editable sections) for /wishlist
    const globalForWishlist = await strapi.documents('api::global.global').findFirst({
      populate: ['wishlistPageSections'],
    });
    if (
      globalForWishlist &&
      (!globalForWishlist.wishlistPageSections || globalForWishlist.wishlistPageSections.length === 0)
    ) {
      await strapi.documents('api::global.global').update({
        documentId: globalForWishlist.documentId,
        data: {
          wishlistPageSections: [
            {
              __component: 'sections.split-content',
              isVisible: true,
              eyebrow: 'About Atelier Nord',
              title: 'A calmer way to collect enduring objects',
              description:
                'Save lighting, ceramics, acoustic hardware, and workspace essentials into your private wishlist. Every item stays isolated to your signed-in account and syncs with live studio inventory.',
              secondaryDescription:
                'When you are ready, move any favorite directly into your shopping bag for insured carbon-neutral delivery.',
              image: fileMap['promo-craft.webp']?.id,
              imageAlt: 'Atelier Nord minimalist sustainable craft materials',
              layout: 'image-right',
              tone: 'stone',
              cta: { label: 'Read Our Story →', href: '/about', variant: 'primary', isExternal: false },
            },
            {
              __component: 'sections.product-carousel',
              isVisible: true,
              eyebrow: 'Curated For You',
              title: 'Trending Editions',
              subtitle: 'Swipe through our most-saved studio objects with real-time stock status.',
              filterMode: 'manual',
              maxItems: 12,
              cta: { label: 'Shop All Products', href: '/shop', variant: 'outline', isExternal: false },
              products: allProdDocIds,
            },
            {
              __component: 'sections.split-content',
              isVisible: true,
              eyebrow: 'About Our Products',
              title: 'Honest materials, built to be repaired',
              description:
                'Our pieces combine recycled anodized aluminum, high-fire matte stoneware, solid FSC white oak, and woven acoustic wool — zero disposable plastic shells.',
              secondaryDescription:
                'Replaceable batteries, removable opal diffusers, and serviceable components keep every edition looking timeless for decades.',
              image: fileMap['blog-ceramics.webp']?.id,
              imageAlt: 'Wheel-thrown matte stoneware pitchers and bowls on linen',
              layout: 'image-left',
              tone: 'stone',
              cta: { label: 'Explore Lighting & Ceramics', href: '/shop', variant: 'outline', isExternal: false },
            },
            {
              __component: 'sections.pillars-grid',
              isVisible: true,
              eyebrow: 'Studio Guarantees',
              title: 'Why collectors choose Atelier Nord',
              subtitle: 'Every order includes transparent fulfillment and long-term care.',
              items: [
                {
                  title: 'Insured Global Shipping',
                  description: 'Complimentary carbon-neutral express delivery on orders over $150.',
                  iconKey: 'shipping',
                },
                {
                  title: '5-Year Studio Warranty',
                  description: 'Full coverage for electronics, batteries, finishes, and hardware.',
                  iconKey: 'warranty',
                },
                {
                  title: '30-Day Home Trial',
                  description: 'Experience each piece in your space with free complimentary returns.',
                  iconKey: 'returns',
                },
              ],
            },
            {
              __component: 'sections.faq-list',
              isVisible: true,
              eyebrow: 'Help Center',
              title: 'Wishlist & Order FAQ',
              subtitle: 'Quick answers about saved items, live inventory, shipping, and returns.',
              items: [
                {
                  question: 'Are my wishlist items private to my account?',
                  answer: 'Yes. Each signed-in user has their own completely isolated wishlist and shopping cart. Logging out clears the screen while keeping your saved items safe for your next sign-in.',
                  category: 'Account',
                },
                {
                  question: 'Will my saved products show live stock updates?',
                  answer: 'Yes. Product availability synchronizes directly from Strapi 5 and WebSockets so you always see accurate stock before adding to your bag.',
                  category: 'Inventory',
                },
                {
                  question: 'How fast do orders ship once placed?',
                  answer: 'In-stock editions dispatch the same business day before 2 PM PST. You receive an instant email confirmation and live tracking link.',
                  category: 'Shipping',
                },
                {
                  question: 'What if an object does not fit my room?',
                  answer: 'Every piece includes a 30-day complimentary home trial with free return labels and prompt refunds.',
                  category: 'Returns',
                },
              ],
            },
            {
              __component: 'sections.newsletter',
              isVisible: true,
              eyebrow: 'Private Dispatch',
              title: 'Receive quiet releases first',
              description:
                'Occasional notes on new studio editions, archive restocks, and private member invitations. No clutter.',
              inputPlaceholder: 'Enter your email address',
              submitLabel: 'Subscribe',
              successMessage: 'Thank you for subscribing to the Atelier Nord dispatch.',
              privacyNote: 'We respect your inbox. Unsubscribe anytime.',
            },
          ],
        },
      });
      strapi.log.info('[seed] Populated editable Global wishlistPageSections (6 sections).');
    }

    // 9. Ensure "wishlist" & "order" exist inside CMS Page (api::page.page) with heroImage + all editable sections
    const existingWishlistPage = await strapi.documents('api::page.page').findFirst({
      filters: { slug: 'wishlist' },
      status: 'published',
    });
    if (!existingWishlistPage) {
      await strapi.documents('api::page.page').create({
        data: {
          title: 'Wishlist',
          slug: 'wishlist',
          eyebrow: 'Saved Collection',
          summary: 'Your curated archive of studio objects, ready to move to your bag anytime.',
          heroImage: fileMap['cat-lighting.webp']?.id,
          heroImageAlt: 'Saved wishlist collection banner',
          pageType: 'standard',
          seo: {
            metaTitle: 'Wishlist — Atelier Nord',
            metaDescription: 'Your curated archive of studio objects, ready to move to your bag anytime.',
          },
          bottomSections: [
            {
              __component: 'sections.split-content',
              isVisible: true,
              eyebrow: 'About Atelier Nord',
              title: 'A calmer way to collect enduring objects',
              description:
                'Save lighting, ceramics, acoustic hardware, and workspace essentials into your private wishlist. Every item stays isolated to your signed-in account and syncs with live studio inventory.',
              secondaryDescription:
                'When you are ready, move any favorite directly into your shopping bag for insured carbon-neutral delivery.',
              image: fileMap['promo-craft.webp']?.id,
              imageAlt: 'Atelier Nord minimalist sustainable craft materials',
              layout: 'image-right',
              tone: 'stone',
              cta: { label: 'Read Our Story →', href: '/about', variant: 'primary', isExternal: false },
            },
            {
              __component: 'sections.product-carousel',
              isVisible: true,
              eyebrow: 'Curated For You',
              title: 'Trending Editions',
              subtitle: 'Swipe through our most-saved studio objects with real-time stock status.',
              filterMode: 'manual',
              maxItems: 12,
              cta: { label: 'Shop All Products', href: '/shop', variant: 'outline', isExternal: false },
              products: allProdDocIds,
            },
            {
              __component: 'sections.split-content',
              isVisible: true,
              eyebrow: 'About Our Products',
              title: 'Honest materials, built to be repaired',
              description:
                'Our pieces combine recycled anodized aluminum, high-fire matte stoneware, solid FSC white oak, and woven acoustic wool — zero disposable plastic shells.',
              secondaryDescription:
                'Replaceable batteries, removable opal diffusers, and serviceable components keep every edition looking timeless for decades.',
              image: fileMap['blog-ceramics.webp']?.id,
              imageAlt: 'Wheel-thrown matte stoneware pitchers and bowls on linen',
              layout: 'image-left',
              tone: 'stone',
              cta: { label: 'Explore Lighting & Ceramics', href: '/shop', variant: 'outline', isExternal: false },
            },
            {
              __component: 'sections.pillars-grid',
              isVisible: true,
              eyebrow: 'Studio Guarantees',
              title: 'Why collectors choose Atelier Nord',
              subtitle: 'Every order includes transparent fulfillment and long-term care.',
              items: [
                {
                  title: 'Insured Global Shipping',
                  description: 'Complimentary carbon-neutral express delivery on orders over $150.',
                  iconKey: 'shipping',
                },
                {
                  title: '5-Year Studio Warranty',
                  description: 'Full coverage for electronics, batteries, finishes, and hardware.',
                  iconKey: 'warranty',
                },
                {
                  title: '30-Day Home Trial',
                  description: 'Experience each piece in your space with free complimentary returns.',
                  iconKey: 'returns',
                },
              ],
            },
            {
              __component: 'sections.faq-list',
              isVisible: true,
              eyebrow: 'Help Center',
              title: 'Wishlist & Order FAQ',
              subtitle: 'Quick answers about saved items, live inventory, shipping, and returns.',
              items: [
                {
                  question: 'Are my wishlist items private to my account?',
                  answer: 'Yes. Each signed-in user has their own completely isolated wishlist and shopping cart.',
                  category: 'Account',
                },
                {
                  question: 'Will my saved products show live stock updates?',
                  answer: 'Yes. Product availability synchronizes directly from Strapi 5 and WebSockets.',
                  category: 'Inventory',
                },
                {
                  question: 'How fast do orders ship once placed?',
                  answer: 'In-stock editions dispatch the same business day before 2 PM PST with live tracking.',
                  category: 'Shipping',
                },
                {
                  question: 'What if an object does not fit my room?',
                  answer: 'Every piece includes a 30-day complimentary home trial with free return labels.',
                  category: 'Returns',
                },
              ],
            },
            {
              __component: 'sections.newsletter',
              isVisible: true,
              eyebrow: 'Private Dispatch',
              title: 'Receive quiet releases first',
              description:
                'Occasional notes on new studio editions, archive restocks, and private member invitations. No clutter.',
              inputPlaceholder: 'Enter your email address',
              submitLabel: 'Subscribe',
              successMessage: 'Thank you for subscribing to the Atelier Nord dispatch.',
              privacyNote: 'We respect your inbox. Unsubscribe anytime.',
            },
          ],
        },
        status: 'published',
      });
      strapi.log.info('[seed] Created CMS Page "wishlist" with 6 editable bottom sections.');
    }

    const existingOrderPage = await strapi.documents('api::page.page').findFirst({
      filters: { slug: 'order' },
      status: 'published',
    });
    if (!existingOrderPage) {
      await strapi.documents('api::page.page').create({
        data: {
          title: 'Track Your Order',
          slug: 'order',
          eyebrow: 'Live Fulfillment',
          summary: 'Enter your order number or tracking ID to view real-time shipping milestones and delivery status.',
          heroImage: fileMap['cat-workspace.webp']?.id,
          heroImageAlt: 'Order tracking banner',
          pageType: 'standard',
          seo: {
            metaTitle: 'Track Your Order — Atelier Nord',
            metaDescription: 'Enter your order number or tracking ID to view live shipping milestones.',
          },
          bottomSections: [
            {
              __component: 'sections.split-content',
              isVisible: true,
              eyebrow: 'About Our Company',
              title: 'Atelier Nord — Objects built to endure',
              description:
                'We partner directly with small-batch foundries, ceramic kilns, and acoustic engineers to craft calm, repairable everyday objects. Every shipment travels carbon-neutral with full transit insurance and our 5-year studio warranty.',
              secondaryDescription:
                'Questions about your delivery or finishes? Our studio concierge team is here Monday through Friday.',
              image: fileMap['promo-craft.webp']?.id,
              imageAlt: 'Atelier Nord studio materials',
              layout: 'image-right',
              tone: 'stone',
              cta: { label: 'Learn About Our Studio →', href: '/about', variant: 'primary', isExternal: false },
            },
            {
              __component: 'sections.newsletter',
              isVisible: true,
              eyebrow: 'Private Dispatch',
              title: 'Receive quiet releases first',
              description:
                'Occasional notes on new studio editions, archive restocks, and private member invitations. No clutter.',
              inputPlaceholder: 'Enter your email address',
              submitLabel: 'Subscribe',
              successMessage: 'Thank you for subscribing to the Atelier Nord dispatch.',
              privacyNote: 'We respect your inbox. Unsubscribe anytime.',
            },
          ],
        },
        status: 'published',
      });
      strapi.log.info('[seed] Created CMS Page "order" with Company & Newsletter sections.');
    }

    // Backfill heroImage on existing CMS Pages if missing
    const heroMap = {
      about: 'promo-craft.webp',
      contact: 'blog-ceramics.webp',
      faq: 'blog-lighting.webp',
      'privacy-policy': 'blog-audio.webp',
      terms: 'blog-audio.webp',
      'return-policy': 'blog-audio.webp',
      'shipping-policy': 'blog-audio.webp',
    };
    const allCmsPages = await strapi.documents('api::page.page').findMany({
      populate: ['heroImage'],
      status: 'published',
      limit: 50,
    });
    for (const p of allCmsPages) {
      const target = heroMap[p.slug];
      if (target && fileMap[target] && !p.heroImage) {
        await strapi.documents('api::page.page').update({
          documentId: p.documentId,
          data: { heroImage: fileMap[target].id },
          status: 'published',
        });
      }
    }

    // 10. Ensure "contact" CMS Page has editable Direct Channels & Location Map
    const contactPage = await strapi.documents('api::page.page').findFirst({
      filters: { slug: 'contact' },
      populate: ['bottomSections', 'contactChannels'],
      status: 'published',
    });
    if (contactPage) {
      const globalDoc = await strapi.documents('api::global.global').findFirst();
      const contactUpdate = {};

      if (!contactPage.contactCardTitle) {
        contactUpdate.contactCardTitle = 'Direct Channels';
      }
      if (!contactPage.contactFormTitle) {
        contactUpdate.contactFormTitle = 'Send a Message';
      }
      if (!contactPage.contactChannels || contactPage.contactChannels.length === 0) {
        const email = globalDoc?.contactEmail || 'concierge@ateliernord.example';
        const phone = globalDoc?.contactPhone || '+1 (415) 555-0194';
        const address =
          globalDoc?.contactAddress || '420 Jackson Square, Suite 300, San Francisco, CA 94111';
        contactUpdate.contactChannels = [
          {
            label: 'Email',
            value: email,
            href: `mailto:${email}`,
            isVisible: true,
          },
          {
            label: 'Phone',
            value: phone,
            href: `tel:${phone.replace(/[^+\d]/g, '')}`,
            isVisible: true,
          },
          {
            label: 'Showroom',
            value: address,
            href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`,
            isVisible: true,
          },
        ];
      }
      if (!contactPage.bottomSections || contactPage.bottomSections.length === 0) {
        contactUpdate.bottomSections = [
          {
            __component: 'sections.map-embed',
            isVisible: true,
            eyebrow: 'Visit Our Showroom',
            title: 'Find the Atelier Nord Studio',
            subtitle: 'Experience our lighting, ceramics, and acoustic collection in person.',
            addressLabel: '420 Jackson Square, Suite 300, San Francisco, CA 94111',
            hoursLabel: 'Mon – Fri · 9:00 AM – 6:00 PM PST',
            mapEmbedUrl:
              'https://maps.google.com/maps?q=420%20Jackson%20Square%20San%20Francisco%20CA%2094111&t=&z=15&ie=UTF8&iwloc=&output=embed',
            directionsLabel: 'Get Directions →',
            directionsUrl:
              'https://www.google.com/maps/search/?api=1&query=420+Jackson+Square+San+Francisco+CA+94111',
          },
        ];
      }

      if (Object.keys(contactUpdate).length > 0) {
        await strapi.documents('api::page.page').update({
          documentId: contactPage.documentId,
          data: contactUpdate,
          status: 'published',
        });
        strapi.log.info(
          `[seed] Updated Contact CMS Page fields: ${Object.keys(contactUpdate).join(', ')}`,
        );
      }
    }

    strapi.log.info('[media] Synced Media Library folders & linked all relations.');
  } catch (err) {
    strapi.log.error(`[media] Sync failed: ${err.message}`);
  }
}

async function ensurePublicPermissions(strapi) {
  try {
    const publicRole = await strapi
      .query('plugin::users-permissions.role')
      .findOne({ where: { type: 'public' } });
    if (!publicRole) return;

    const actions = [
      'api::global.global.find',
      'api::home-page.home-page.find',
      'api::category.category.find',
      'api::category.category.findOne',
      'api::product.product.find',
      'api::product.product.findOne',
      'api::blog-post.blog-post.find',
      'api::blog-post.blog-post.findOne',
      'api::page.page.find',
      'api::page.page.findOne',
      'api::coupon.coupon.find',
      'api::coupon.coupon.findOne',
      'api::order.order.find',
      'api::order.order.findOne',
      'api::order.order.create',
      'api::review.review.find',
      'api::review.review.create',
    ];

    for (const action of actions) {
      const existing = await strapi
        .query('plugin::users-permissions.permission')
        .findOne({ where: { role: publicRole.id, action } });
      if (!existing) {
        await strapi.query('plugin::users-permissions.permission').create({
          data: { role: publicRole.id, action },
        });
      }
    }
    strapi.log.info('[seed] Verified Public role API permissions.');
  } catch (err) {
    strapi.log.warn(`[seed] Could not auto-set Public permissions: ${err.message}`);
  }
}

module.exports = {
  register() {},

  async bootstrap({ strapi }) {
    strapi.db.lifecycles.subscribe({
      models: ['api::product.product', 'api::order.order'],

      async afterUpdate(event) {
        const { model, result } = event;
        if (!result) return;

        if (model.uid === 'api::product.product') {
          await emitRealtimeWebhook('stock.updated', {
            productId: result.documentId || result.id,
            slug: result.slug,
            sku: result.sku,
            title: result.title,
            stockQuantity: result.stockQuantity,
            price: result.price,
            discountPrice: result.discountPrice,
          });
        }

        if (model.uid === 'api::order.order') {
          await emitRealtimeWebhook('order.updated', {
            orderId: result.documentId || result.id,
            orderNumber: result.orderNumber,
            orderStatus: result.orderStatus,
            paymentStatus: result.paymentStatus,
            statusHistory: result.statusHistory,
            estimatedDelivery: result.estimatedDelivery,
            trackingNumber: result.trackingNumber,
          });

          // Automatically trigger Order Delivered email when Strapi Admin marks order delivered
          if (result.orderStatus === 'delivered' && result.customerEmail) {
            const frontUrl = (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/$/, '');
            try {
              await fetch(`${frontUrl}/api/order-email`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type: 'delivered', order: result }),
              });
            } catch (err) {
              strapi.log.warn(`[order-email] Delivered email hook failed: ${err.message}`);
            }
          }
        }
      },

      async afterCreate(event) {
        const { model, result } = event;
        if (!result) return;

        if (model.uid === 'api::order.order') {
          await emitRealtimeWebhook('order.created', {
            orderId: result.documentId || result.id,
            orderNumber: result.orderNumber,
            orderStatus: result.orderStatus,
            totalAmount: result.totalAmount,
          });
        }
      },
    });

    await ensurePublicPermissions(strapi);
    await seedIfEmpty(strapi);
    const fileMap = await ensureMediaLibraryAssets(strapi);
    await syncMediaRelationsAndNav(strapi, fileMap);
  },
};
