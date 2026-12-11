import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { JetBrains_Mono, Outfit, Playfair_Display } from 'next/font/google';
import { MotionProvider } from '@/components/animations/MotionProvider';
import { SITE_CONFIG } from '@/lib/site';
import { getPublicProfile, getPublicSiteSettings } from '@/lib/supabase-public';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: 'variable',
  variable: '--font-playfair',
  display: 'swap',
});

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-outfit',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

const isProductionDeploy =
  !process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'production';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || SITE_CONFIG.url;

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#080808',
  colorScheme: 'dark',
};

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getPublicProfile();

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: profile.seoTitle || SITE_CONFIG.title,
      template: `%s | ${profile.name}`,
    },
    description: profile.seoDescription || SITE_CONFIG.description,
    authors: [{ name: profile.name, url: siteUrl }],
    alternates: {
      canonical: '/',
    },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: siteUrl,
      siteName: profile.name,
      title: profile.seoTitle || SITE_CONFIG.title,
      description: profile.seoDescription || SITE_CONFIG.description,
    },
    twitter: {
      card: 'summary_large_image',
      title: profile.seoTitle || SITE_CONFIG.title,
      description: profile.seoDescription || SITE_CONFIG.description,
    },
    robots: isProductionDeploy
      ? { index: true, follow: true }
      : { index: false, follow: false },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const settings = await getPublicSiteSettings();
  const forceReducedMotion =
    !settings.animationPreferences.enableAnimations ||
    settings.animationPreferences.reducedMotion;

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${playfair.variable} ${outfit.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <MotionProvider forceReducedMotion={forceReducedMotion}>
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
