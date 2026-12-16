import type { Metadata, Viewport } from "next";
// Fonts are bundled with the site (no download from Google at build time).
import "@fontsource/cormorant-garamond/300.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/caveat/400.css";
import "@fontsource/caveat/500.css";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { ReaderProvider } from "@/components/ReaderProvider";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "The Museum of Unsent Things", template: "%s · The Museum of Unsent Things" },
  description:
    "A digital museum for letters never sent, words never said, thank-yous never expressed and dreams quietly left behind.",
  referrer: "no-referrer",
  openGraph: {
    type: "website",
    siteName: "The Museum of Unsent Things",
    title: "The Museum of Unsent Things",
    description: "Not every feeling finds its way into words. Not every word finds its way to someone.",
  },
  twitter: { card: "summary_large_image" },
  // Google Search Console ownership check. Paste the code Google gives you here (see MAINTENANCE.md).
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } : undefined,
};

export const viewport: Viewport = { themeColor: "#f8f3ea" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <a href="#main" className="skip-link">Skip to content</a>
        <ReaderProvider>
          <SiteHeader />
          <main id="main" className="flex-1" tabIndex={-1}>
            {children}
          </main>
          <SiteFooter />
        </ReaderProvider>
      </body>
    </html>
  );
}
