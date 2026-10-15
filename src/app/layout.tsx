import type { Metadata } from "next";
import { Geist, Geist_Mono, Playfair_Display } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { OfferBar, OffersPanel } from "@/components/OffersPanel";
import { getBuyerSafe } from "@/lib/session";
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
    default: "Kalivo | Fine Art Gallery",
    template: "%s | Kalivo",
  },
  description: "Curated Masterpieces for the Modern Collector",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // An unreachable backend must not blank the whole site: the shell renders
  // signed-out and each data-driven page surfaces its own error boundary.
  let buyer: BuyerProfile | null = null;
  try {
    buyer = await getBuyerSafe();
  } catch (error) {
    console.error('[layout] profile unavailable:', error instanceof Error ? error.message : error);
  }

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AuthProvider initialBuyer={buyer}>
          <OfferBar />
          <div className="flex flex-col min-h-screen">{children}</div>
          <OffersPanel />
        </AuthProvider>
        <Toaster position="bottom-right" richColors closeButton />
      </body>
    </html>
  );
}
