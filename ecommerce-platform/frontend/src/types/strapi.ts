export interface StrapiMediaFormat {
  url: string;
  width: number;
  height: number;
  ext: string;
  mime: string;
}

export interface StrapiMedia {
  id: number;
  documentId?: string;
  url: string;
  alternativeText?: string | null;
  caption?: string | null;
  width?: number;
  height?: number;
  formats?: {
    thumbnail?: StrapiMediaFormat;
    small?: StrapiMediaFormat;
    medium?: StrapiMediaFormat;
    large?: StrapiMediaFormat;
  };
}

export interface StrapiSeo {
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  canonicalUrl?: string;
  ogImage?: StrapiMedia | null;
  preventIndexing?: boolean;
}

export interface StrapiLink {
  id?: number;
  label: string;
  href: string;
  isExternal?: boolean;
  isVisible?: boolean;
}

export interface StrapiButton {
  id?: number;
  label: string;
  href: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  isExternal?: boolean;
}

export interface FooterColumn {
  id?: number;
  heading: string;
  isVisible?: boolean;
  links: StrapiLink[];
}

export interface BrandHighlight {
  id?: number;
  title: string;
  description: string;
  iconKey: 'shipping' | 'warranty' | 'returns' | 'craft' | 'support' | 'eco';
}

export interface TestimonialItem {
  id?: number;
  quote: string;
  authorName: string;
  authorRole?: string;
  rating: number;
  productRef?: string;
  isVerified?: boolean;
}

export interface FaqItem {
  id?: number;
  question: string;
  answer: string;
  category?: string;
}

export interface ContactChannelItem {
  id?: number;
  label: string;
  value: string;
  href?: string;
  isVisible?: boolean;
}

export interface GlobalSettings {
  siteName: string;
  siteTagline?: string;
  currencyCode: string;
  currencySymbol: string;
  logo?: StrapiMedia | null;
  footerLogo?: StrapiMedia | null;
  favicon?: StrapiMedia | null;
  announcementEnabled: boolean;
  announcementText?: string;
  announcementHref?: string;
  headerNav: StrapiLink[];
  footerColumns: FooterColumn[];
  footerTagline?: string;
  copyrightText?: string;
  contactEmail?: string;
  contactPhone?: string;
  contactAddress?: string;
  brandHighlights?: BrandHighlight[];
  freeShippingThreshold: number;
  standardShippingFee: number;
  expressShippingFee: number;
  searchPlaceholder?: string;
  aiWidgetLabel?: string;
  aiWelcomeMessage?: string;
  defaultSeo?: StrapiSeo;
  trackingPageSections?: DynamicSection[];
  wishlistPageSections?: DynamicSection[];
}

export interface HeroBannerSection {
  __component: 'sections.hero-banner';
  id?: number;
  isVisible?: boolean;
  anchorId?: string;
  eyebrow?: string;
  headline: string;
  subheadline?: string;
  image?: StrapiMedia | null;
  imageUrl?: string;
  imageAlt?: string;
  alignment?: 'left' | 'center';
  primaryCta?: StrapiButton;
  secondaryCta?: StrapiButton;
  slides?: Array<{
    id?: number;
    eyebrow?: string;
    headline: string;
    subheadline?: string;
    image?: StrapiMedia | null;
    imageUrl?: string;
    imageAlt?: string;
    primaryCta?: StrapiButton;
    secondaryCta?: StrapiButton;
  }>;
}

export interface CategoryGridSection {
  __component: 'sections.category-grid';
  id?: number;
  isVisible?: boolean;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  maxItems?: number;
  cta?: StrapiButton;
  categories?: import('./product').Category[];
}

export interface ProductCarouselSection {
  __component: 'sections.product-carousel';
  id?: number;
  isVisible?: boolean;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  filterMode?: 'featured' | 'bestseller' | 'new' | 'manual';
  maxItems?: number;
  cta?: StrapiButton;
  products?: import('./product').Product[];
}

export interface FlashSaleSectionData {
  __component: 'sections.flash-sale';
  id?: number;
  isVisible?: boolean;
  badgeLabel: string;
  title: string;
  subtitle?: string;
  endsAt: string;
  liveViewersLabel?: string;
  cta?: StrapiButton;
  products?: import('./product').Product[];
}

export interface PromoBannerSection {
  __component: 'sections.promo-banner';
  id?: number;
  isVisible?: boolean;
  eyebrow?: string;
  title: string;
  description?: string;
  image?: StrapiMedia | null;
  imageUrl?: string;
  imageAlt?: string;
  layout?: 'split-left' | 'split-right' | 'full-width';
  tone?: 'light' | 'stone' | 'accent';
  cta?: StrapiButton;
  highlights?: BrandHighlight[];
}

export interface TestimonialsSectionData {
  __component: 'sections.testimonials';
  id?: number;
  isVisible?: boolean;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  items: TestimonialItem[];
}

export interface NewsletterSectionData {
  __component: 'sections.newsletter';
  id?: number;
  isVisible?: boolean;
  eyebrow?: string;
  title: string;
  description?: string;
  inputPlaceholder: string;
  submitLabel: string;
  successMessage: string;
  privacyNote?: string;
}

export interface MetricItem {
  id?: number;
  value: string;
  label: string;
}

export interface SplitContentSection {
  __component: 'sections.split-content';
  id?: number;
  isVisible?: boolean;
  eyebrow?: string;
  title: string;
  description: string;
  secondaryDescription?: string;
  image?: StrapiMedia | null;
  imageUrl?: string;
  imageAlt?: string;
  layout?: 'image-right' | 'image-left';
  tone?: 'light' | 'stone';
  cta?: StrapiButton;
}

export interface MetricsBandSection {
  __component: 'sections.metrics-band';
  id?: number;
  isVisible?: boolean;
  items: MetricItem[];
}

export interface PillarsGridSection {
  __component: 'sections.pillars-grid';
  id?: number;
  isVisible?: boolean;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  items: BrandHighlight[];
}

export interface FaqListSection {
  __component: 'sections.faq-list';
  id?: number;
  isVisible?: boolean;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  items: FaqItem[];
}

export interface MapEmbedSection {
  __component: 'sections.map-embed';
  id?: number;
  isVisible?: boolean;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  addressLabel?: string;
  hoursLabel?: string;
  mapEmbedUrl: string;
  directionsLabel?: string;
  directionsUrl?: string;
}

export type DynamicSection =
  | HeroBannerSection
  | CategoryGridSection
  | ProductCarouselSection
  | FlashSaleSectionData
  | PromoBannerSection
  | TestimonialsSectionData
  | NewsletterSectionData
  | SplitContentSection
  | MetricsBandSection
  | PillarsGridSection
  | FaqListSection
  | MapEmbedSection;

export interface HomePageData {
  title: string;
  sections: DynamicSection[];
  seo?: StrapiSeo;
}

export interface CmsPageData {
  id?: number;
  documentId?: string;
  title: string;
  slug: string;
  eyebrow?: string;
  summary?: string;
  heroImage?: StrapiMedia | null;
  heroImageAlt?: string;
  content?: string;
  pageType: 'standard' | 'contact' | 'faq' | 'policy';
  faqItems?: FaqItem[];
  highlights?: BrandHighlight[];
  contactCardTitle?: string;
  contactChannels?: ContactChannelItem[];
  contactFormTitle?: string;
  sections?: DynamicSection[];
  bottomSections?: DynamicSection[];
  lastUpdatedLabel?: string;
  seo?: StrapiSeo;
}

export interface BlogPost {
  id?: number;
  documentId?: string;
  title: string;
  slug: string;
  eyebrow?: string;
  category?: string;
  excerpt: string;
  content: string;
  coverImage?: StrapiMedia | null;
  coverImageUrl?: string;
  coverImageAlt?: string;
  authorName: string;
  authorRole?: string;
  readTime?: string;
  publishedDate?: string;
  isFeatured?: boolean;
  isVisible?: boolean;
  seo?: StrapiSeo;
}

export interface StrapiListResponse<T> {
  data: T[];
  meta?: {
    pagination?: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
}

export interface StrapiSingleResponse<T> {
  data: T | null;
}
