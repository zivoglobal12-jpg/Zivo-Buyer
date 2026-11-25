import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Playfair_Display } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { StorefrontProvider } from "@/context/StorefrontContext";
import { OfferBar, OffersPanel } from "@/components/OffersPanel";
import { MobileTabBar } from "@/components/MobileTabBar";
import { CookieConsent } from "@/components/CookieConsent";
import { BackToTop } from "@/components/BackToTop";
import { getBuyerSafe } from "@/lib/session";
import { getStorefront } from "@/lib/storefront";
import { getAppUrl } from "@/lib/config";
import type { BuyerProfile } from "@/lib/types";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(getAppUrl()),
  title: {
    default: "HandiMade | Fine Art Gallery",
    template: "%s | HandiMade",
  },
  description:
    "Buy original paintings, drawings, ceramics and sculpture from reviewed artists. Every piece is certified, insured and delivered to your door, with 14-day returns.",
  applicationName: "HandiMade",
  keywords: ["original art", "buy paintings online", "Indian art", "contemporary art", "art gallery", "artwork for sale", "HandiMade"],
  openGraph: {
    type: "website",
    siteName: "HandiMade",
    title: "HandiMade | Fine Art Gallery",
    description: "Original art from reviewed artists — certified, insured and delivered.",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "HandiMade | Fine Art Gallery",
    description: "Original art from reviewed artists — certified, insured and delivered.",
  },
  robots: { index: true, follow: true },
};

/** Phones: draw under the notch/home bar (the tab bar pads itself) and tint the browser UI. */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#fbfaf8",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // An unreachable backend must not blank the whole site: the shell renders
  // signed-out and each data-driven page surfaces its own error boundary.
  let buyer: BuyerProfile | null = null;
  const storefrontRead = getStorefront();
  try {
    buyer = await getBuyerSafe();
  } catch (error) {
    console.error('[layout] profile unavailable:', error instanceof Error ? error.message : error);
  }
  const storefront = await storefrontRead;

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AuthProvider initialBuyer={buyer}>
          <StorefrontProvider value={storefront}>
            <OfferBar />
            {/* On phones the bottom tab bar covers the last 58px (+ home indicator), so content ends above it. */}
            <div className="flex flex-col min-h-screen pb-[calc(58px+env(safe-area-inset-bottom))] md:pb-0">{children}</div>
            <OffersPanel />
            <MobileTabBar />
            <BackToTop />
            <CookieConsent />
          </StorefrontProvider>
        </AuthProvider>
        <Toaster position="bottom-right" richColors closeButton />
      </body>
    </html>
  );
}
