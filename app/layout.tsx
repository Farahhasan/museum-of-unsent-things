import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter, Caveat } from "next/font/google";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { ReaderProvider } from "@/components/ReaderProvider";

const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["300", "400", "500", "600"], style: ["normal", "italic"], variable: "--font-cormorant", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const hand = Caveat({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-handwriting", display: "swap" });

export const metadata: Metadata = {
  title: { default: "The Museum of Unsent Things", template: "%s · The Museum of Unsent Things" },
  description:
    "A digital museum for letters never sent, words never said, thank-yous never expressed and dreams quietly left behind.",
  referrer: "no-referrer",
};

export const viewport: Viewport = { themeColor: "#f8f3ea" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${hand.variable}`}>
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
