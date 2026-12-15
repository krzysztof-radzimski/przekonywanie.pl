import type { Metadata, Viewport } from "next";
import { site } from "@/content/site";
import CookieConsent from "@/components/CookieConsent";
import "./globals.css";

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
    images: [{ url: "/images/galilee.webp", width: 1983, height: 793, alt: "Świt nad Jeziorem Galilejskim" }],
  },
  twitter: {
    card: "summary_large_image",
    title: site.seo.title,
    description: site.seo.description,
    images: ["/images/galilee.webp"],
  },
  icons: { icon: "/logo.svg", apple: "/logo.png" },
};

export const viewport: Viewport = {
  themeColor: "#101112",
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
