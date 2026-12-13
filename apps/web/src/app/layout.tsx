import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { HOMEPAGE_SEO } from "@pdftoolkit/seo";
import { DOMAIN_CONFIG } from "@pdftoolkit/config";
import { AppChrome } from "@/components/layout/app-chrome";
import { AdvertisementProvider } from "@/components/ads/advertisement-provider";
import {
  GoogleAnalytics,
  GoogleTagManagerNoScript,
} from "@/components/analytics/google-analytics";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#e5322d",
};

export const metadata: Metadata = {
  metadataBase: new URL(DOMAIN_CONFIG.canonicalOrigin),
  applicationName: DOMAIN_CONFIG.brandName,
  title: HOMEPAGE_SEO.title,
  description: HOMEPAGE_SEO.description,
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: ["/favicon.ico"],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  alternates: {
    canonical: HOMEPAGE_SEO.canonicalUrl,
  },
  openGraph: {
    title: HOMEPAGE_SEO.title,
    description: HOMEPAGE_SEO.description,
    url: HOMEPAGE_SEO.canonicalUrl,
    siteName: HOMEPAGE_SEO.siteName,
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: `${DOMAIN_CONFIG.brandName} — ${DOMAIN_CONFIG.tagline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: HOMEPAGE_SEO.title,
    description: HOMEPAGE_SEO.description,
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    ...(process.env.NEXT_PUBLIC_GSC_VERIFICATION
      ? { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION }
      : {}),
    other: {
      "msvalidate.01":
        process.env.NEXT_PUBLIC_BING_VERIFICATION ||
        "4B2C023DCFC92A660C61218203F6DC38",
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4477770967729392"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-[var(--color-background)] text-[var(--color-body)]">
        <GoogleTagManagerNoScript />
        <GoogleAnalytics />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[var(--radius-button)] focus:bg-[var(--color-primary)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to main content
        </a>
        <AdvertisementProvider>
          <AppChrome>{children}</AppChrome>
        </AdvertisementProvider>
      </body>
    </html>
  );
}
