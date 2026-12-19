import type { Metadata, Viewport } from "next";
import { site } from "@/content/site";
import CookieConsent from "@/components/CookieConsent";
import "./globals.css";

const channelBanner = {
  url: "/images/channel-banner.jpg",
  width: 1200,
  height: 675,
  alt: `${site.brand.fullName} — otwarta Biblia w złotym świetle`,
};

export const metadata: Metadata = {
  metadataBase: new URL(site.seo.url),
  title: site.seo.title,
  description: site.seo.description,
  applicationName: site.brand.fullName,
  authors: [{ name: "Krzysztof Radzimski" }],
  openGraph: {
    type: "website",
    locale: "pl_PL",
    url: site.seo.url,
    siteName: site.brand.fullName,
    title: site.seo.title,
    description: site.seo.description,
    images: [channelBanner],
  },
  twitter: {
    card: "summary_large_image",
    title: site.seo.title,
    description: site.seo.description,
    images: [channelBanner],
  },
  icons: {
    icon: { url: "/images/favicon.png", type: "image/png", sizes: "64x64" },
    apple: { url: "/logo.png", type: "image/png", sizes: "180x180" },
  },
};

export const viewport: Viewport = {
  themeColor: "#05151b",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl">
      <head>
        <link
          rel="preload"
          href="/fonts/GentiumPlus-Regular.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        {children}
        <CookieConsent />
      </body>
    </html>
  );
}
