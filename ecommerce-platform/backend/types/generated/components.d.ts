import type { Schema, Struct } from '@strapi/strapi';

export interface ProductSpecification extends Struct.ComponentSchema {
  collectionName: 'components_product_specifications';
  info: {
    displayName: 'Specification';
    icon: 'bulletList';
  };
  attributes: {
    group: Schema.Attribute.String;
    key: Schema.Attribute.String & Schema.Attribute.Required;
    value: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface ProductVariant extends Struct.ComponentSchema {
  collectionName: 'components_product_variants';
  info: {
    displayName: 'Product Variant';
    icon: 'layers';
  };
  attributes: {
    colorHex: Schema.Attribute.String;
    colorName: Schema.Attribute.String;
    label: Schema.Attribute.String & Schema.Attribute.Required;
    priceDelta: Schema.Attribute.Decimal & Schema.Attribute.DefaultTo<0>;
    size: Schema.Attribute.String;
    sku: Schema.Attribute.String & Schema.Attribute.Required;
    stockQuantity: Schema.Attribute.Integer &
      Schema.Attribute.SetMinMax<
        {
          min: 0;
        },
        number
      > &
      Schema.Attribute.DefaultTo<0>;
  };
}

export interface SectionsCategoryGrid extends Struct.ComponentSchema {
  collectionName: 'components_sections_category_grids';
  info: {
    displayName: 'Category Grid';
    icon: 'grid';
  };
  attributes: {
    categories: Schema.Attribute.Relation<
      'oneToMany',
      'api::category.category'
    >;
    cta: Schema.Attribute.Component<'shared.button', false>;
    eyebrow: Schema.Attribute.String;
    isVisible: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
    maxItems: Schema.Attribute.Integer & Schema.Attribute.DefaultTo<4>;
    subtitle: Schema.Attribute.Text;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SectionsFaqList extends Struct.ComponentSchema {
  collectionName: 'components_sections_faq_lists';
  info: {
    displayName: 'FAQ List';
    icon: 'question';
  };
  attributes: {
    eyebrow: Schema.Attribute.String;
    isVisible: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
    items: Schema.Attribute.Component<'shared.faq-item', true>;
    subtitle: Schema.Attribute.Text;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SectionsFlashSale extends Struct.ComponentSchema {
  collectionName: 'components_sections_flash_sales';
  info: {
    displayName: 'Flash Sale Section';
    icon: 'clock';
  };
  attributes: {
    badgeLabel: Schema.Attribute.String & Schema.Attribute.Required;
    cta: Schema.Attribute.Component<'shared.button', false>;
    endsAt: Schema.Attribute.DateTime & Schema.Attribute.Required;
    isVisible: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
    liveViewersLabel: Schema.Attribute.String;
    products: Schema.Attribute.Relation<'oneToMany', 'api::product.product'>;
    subtitle: Schema.Attribute.Text;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SectionsHeroBanner extends Struct.ComponentSchema {
  collectionName: 'components_sections_hero_banners';
  info: {
    displayName: 'Hero Banner';
    icon: 'picture';
  };
  attributes: {
    alignment: Schema.Attribute.Enumeration<['left', 'center']> &
      Schema.Attribute.DefaultTo<'left'>;
    anchorId: Schema.Attribute.String;
    eyebrow: Schema.Attribute.String;
    headline: Schema.Attribute.String & Schema.Attribute.Required;
    image: Schema.Attribute.Media<'images'>;
    imageAlt: Schema.Attribute.String;
    isVisible: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
    primaryCta: Schema.Attribute.Component<'shared.button', false>;
    secondaryCta: Schema.Attribute.Component<'shared.button', false>;
    slides: Schema.Attribute.Component<'shared.hero-slide', true>;
    subheadline: Schema.Attribute.Text;
  };
}

export interface SectionsMetricsBand extends Struct.ComponentSchema {
  collectionName: 'components_sections_metrics_bands';
  info: {
    displayName: 'Metrics Band';
    icon: 'chartPie';
  };
  attributes: {
    isVisible: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
    items: Schema.Attribute.Component<'shared.metric-item', true>;
  };
}

export interface SectionsNewsletter extends Struct.ComponentSchema {
  collectionName: 'components_sections_newsletters';
  info: {
    displayName: 'Newsletter Section';
    icon: 'mail';
  };
  attributes: {
    description: Schema.Attribute.Text;
    eyebrow: Schema.Attribute.String;
    inputPlaceholder: Schema.Attribute.String & Schema.Attribute.Required;
    isVisible: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
    privacyNote: Schema.Attribute.String;
    submitLabel: Schema.Attribute.String & Schema.Attribute.Required;
    successMessage: Schema.Attribute.String & Schema.Attribute.Required;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SectionsPillarsGrid extends Struct.ComponentSchema {
  collectionName: 'components_sections_pillars_grids';
  info: {
    displayName: 'Pillars Grid';
    icon: 'grid';
  };
  attributes: {
    eyebrow: Schema.Attribute.String;
    isVisible: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
    items: Schema.Attribute.Component<'shared.brand-highlight', true>;
    subtitle: Schema.Attribute.Text;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SectionsProductCarousel extends Struct.ComponentSchema {
  collectionName: 'components_sections_product_carousels';
  info: {
    displayName: 'Product Carousel';
    icon: 'shoppingCart';
  };
  attributes: {
    cta: Schema.Attribute.Component<'shared.button', false>;
    eyebrow: Schema.Attribute.String;
    filterMode: Schema.Attribute.Enumeration<
      ['featured', 'bestseller', 'new', 'manual']
    > &
      Schema.Attribute.DefaultTo<'featured'>;
    isVisible: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
    maxItems: Schema.Attribute.Integer & Schema.Attribute.DefaultTo<8>;
    products: Schema.Attribute.Relation<'oneToMany', 'api::product.product'>;
    subtitle: Schema.Attribute.Text;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SectionsPromoBanner extends Struct.ComponentSchema {
  collectionName: 'components_sections_promo_banners';
  info: {
    displayName: 'Promo Banner';
    icon: 'sparkle';
  };
  attributes: {
    cta: Schema.Attribute.Component<'shared.button', false>;
    description: Schema.Attribute.Text;
    eyebrow: Schema.Attribute.String;
    highlights: Schema.Attribute.Component<'shared.brand-highlight', true>;
    image: Schema.Attribute.Media<'images'>;
    imageAlt: Schema.Attribute.String;
    isVisible: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
    layout: Schema.Attribute.Enumeration<
      ['split-left', 'split-right', 'full-width']
    > &
      Schema.Attribute.DefaultTo<'split-right'>;
    title: Schema.Attribute.String & Schema.Attribute.Required;
    tone: Schema.Attribute.Enumeration<['light', 'stone', 'accent']> &
      Schema.Attribute.DefaultTo<'stone'>;
  };
}

export interface SectionsSplitContent extends Struct.ComponentSchema {
  collectionName: 'components_sections_split_contents';
  info: {
    displayName: 'Split Content';
    icon: 'layout';
  };
  attributes: {
    cta: Schema.Attribute.Component<'shared.button', false>;
    description: Schema.Attribute.Text & Schema.Attribute.Required;
    eyebrow: Schema.Attribute.String;
    image: Schema.Attribute.Media<'images'>;
    imageAlt: Schema.Attribute.String;
    isVisible: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
    layout: Schema.Attribute.Enumeration<['image-right', 'image-left']> &
      Schema.Attribute.DefaultTo<'image-right'>;
    secondaryDescription: Schema.Attribute.Text;
    title: Schema.Attribute.String & Schema.Attribute.Required;
    tone: Schema.Attribute.Enumeration<['light', 'stone']> &
      Schema.Attribute.DefaultTo<'light'>;
  };
}

export interface SectionsTestimonials extends Struct.ComponentSchema {
  collectionName: 'components_sections_testimonials';
  info: {
    displayName: 'Testimonials Section';
    icon: 'quote';
  };
  attributes: {
    eyebrow: Schema.Attribute.String;
    isVisible: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
    items: Schema.Attribute.Component<'shared.testimonial-item', true>;
    subtitle: Schema.Attribute.Text;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedBrandHighlight extends Struct.ComponentSchema {
  collectionName: 'components_shared_brand_highlights';
  info: {
    displayName: 'Brand Highlight';
    icon: 'star';
  };
  attributes: {
    description: Schema.Attribute.String & Schema.Attribute.Required;
    iconKey: Schema.Attribute.Enumeration<
      ['shipping', 'warranty', 'returns', 'craft', 'support', 'eco']
    > &
      Schema.Attribute.DefaultTo<'craft'>;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedButton extends Struct.ComponentSchema {
  collectionName: 'components_shared_buttons';
  info: {
    displayName: 'Button';
    icon: 'cursor';
  };
  attributes: {
    href: Schema.Attribute.String & Schema.Attribute.Required;
    isExternal: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    label: Schema.Attribute.String & Schema.Attribute.Required;
    variant: Schema.Attribute.Enumeration<
      ['primary', 'secondary', 'outline', 'ghost']
    > &
      Schema.Attribute.DefaultTo<'primary'>;
  };
}

export interface SharedFaqItem extends Struct.ComponentSchema {
  collectionName: 'components_shared_faq_items';
  info: {
    displayName: 'FAQ Item';
    icon: 'question';
  };
  attributes: {
    answer: Schema.Attribute.Text & Schema.Attribute.Required;
    category: Schema.Attribute.String;
    question: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedFooterColumn extends Struct.ComponentSchema {
  collectionName: 'components_shared_footer_columns';
  info: {
    displayName: 'Footer Column';
    icon: 'layout';
  };
  attributes: {
    heading: Schema.Attribute.String & Schema.Attribute.Required;
    isVisible: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
    links: Schema.Attribute.Component<'shared.link', true>;
  };
}

export interface SharedHeroSlide extends Struct.ComponentSchema {
  collectionName: 'components_shared_hero_slides';
  info: {
    displayName: 'Hero Slide';
    icon: 'slideshow';
  };
  attributes: {
    eyebrow: Schema.Attribute.String;
    headline: Schema.Attribute.String & Schema.Attribute.Required;
    image: Schema.Attribute.Media<'images'>;
    imageAlt: Schema.Attribute.String;
    primaryCta: Schema.Attribute.Component<'shared.button', false>;
    secondaryCta: Schema.Attribute.Component<'shared.button', false>;
    subheadline: Schema.Attribute.Text;
  };
}

export interface SharedLink extends Struct.ComponentSchema {
  collectionName: 'components_shared_links';
  info: {
    displayName: 'Link';
    icon: 'link';
  };
  attributes: {
    href: Schema.Attribute.String & Schema.Attribute.Required;
    isExternal: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    isVisible: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
    label: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedMediaItem extends Struct.ComponentSchema {
  collectionName: 'components_shared_media_items';
  info: {
    displayName: 'Media Item';
    icon: 'picture';
  };
  attributes: {
    alt: Schema.Attribute.String & Schema.Attribute.Required;
    caption: Schema.Attribute.String;
    file: Schema.Attribute.Media<'images'>;
  };
}

export interface SharedMetricItem extends Struct.ComponentSchema {
  collectionName: 'components_shared_metric_items';
  info: {
    displayName: 'Metric Item';
    icon: 'chartBubble';
  };
  attributes: {
    label: Schema.Attribute.String & Schema.Attribute.Required;
    value: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedSeo extends Struct.ComponentSchema {
  collectionName: 'components_shared_seos';
  info: {
    displayName: 'SEO';
    icon: 'search';
  };
  attributes: {
    canonicalUrl: Schema.Attribute.String;
    metaDescription: Schema.Attribute.Text &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 160;
      }>;
    metaKeywords: Schema.Attribute.Text;
    metaTitle: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 70;
      }>;
    ogImage: Schema.Attribute.Media<'images'>;
    preventIndexing: Schema.Attribute.Boolean &
      Schema.Attribute.DefaultTo<false>;
  };
}

export interface SharedTestimonialItem extends Struct.ComponentSchema {
  collectionName: 'components_shared_testimonial_items';
  info: {
    displayName: 'Testimonial Item';
    icon: 'quote';
  };
  attributes: {
    authorName: Schema.Attribute.String & Schema.Attribute.Required;
    authorRole: Schema.Attribute.String;
    isVerified: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
    productRef: Schema.Attribute.String;
    quote: Schema.Attribute.Text & Schema.Attribute.Required;
    rating: Schema.Attribute.Integer &
      Schema.Attribute.SetMinMax<
        {
          max: 5;
          min: 1;
        },
        number
      > &
      Schema.Attribute.DefaultTo<5>;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'product.specification': ProductSpecification;
      'product.variant': ProductVariant;
      'sections.category-grid': SectionsCategoryGrid;
      'sections.faq-list': SectionsFaqList;
      'sections.flash-sale': SectionsFlashSale;
      'sections.hero-banner': SectionsHeroBanner;
      'sections.metrics-band': SectionsMetricsBand;
      'sections.newsletter': SectionsNewsletter;
      'sections.pillars-grid': SectionsPillarsGrid;
      'sections.product-carousel': SectionsProductCarousel;
      'sections.promo-banner': SectionsPromoBanner;
      'sections.split-content': SectionsSplitContent;
      'sections.testimonials': SectionsTestimonials;
      'shared.brand-highlight': SharedBrandHighlight;
      'shared.button': SharedButton;
      'shared.faq-item': SharedFaqItem;
      'shared.footer-column': SharedFooterColumn;
      'shared.hero-slide': SharedHeroSlide;
      'shared.link': SharedLink;
      'shared.media-item': SharedMediaItem;
      'shared.metric-item': SharedMetricItem;
      'shared.seo': SharedSeo;
      'shared.testimonial-item': SharedTestimonialItem;
    }
  }
}
