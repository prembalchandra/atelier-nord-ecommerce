import type { Metadata } from 'next';
import { Cormorant_Garamond, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import '@/styles/variables.css';
import '@/styles/globals.css';
import '@/styles/layout.css';
import '@/styles/home.css';
import '@/styles/product.css';
import '@/styles/checkout.css';
import '@/styles/account.css';
import '@/styles/blog.css';
import '@/styles/new-year-popup.css';
import { getGlobalSettings } from '@/lib/strapi';
import { buildMetadata } from '@/lib/seo';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { AiAssistantLoader } from '@/components/ai/AiAssistantLoader';
import { NewYearPopup } from '@/components/ui/NewYearPopup';

const cormorantGaramond = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-cormorant-garamond',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getGlobalSettings();
  return buildMetadata(settings?.defaultSeo, {
    title: settings?.siteName || 'Storefront',
    description: settings?.siteTagline || 'Modern headless e-commerce powered by Strapi 5.',
  });
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const settings = await getGlobalSettings();

  return (
    <html
      lang="en"
      className={`${cormorantGaramond.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <AuthProvider>
          <CartProvider>
            <Header settings={settings} />
            <main id="main-content">{children}</main>
            <Footer settings={settings} />
            <AiAssistantLoader
              label={settings?.aiWidgetLabel || 'AI Assistant'}
              welcomeMessage={
                settings?.aiWelcomeMessage ||
                'Ask me for product recommendations, specs, sizing, or order tracking help.'
              }
              currencySymbol={settings?.currencySymbol || '$'}
            />
            <NewYearPopup />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
