import type { Metadata, Viewport } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { FloatingAIAssistant } from "@/components/FloatingAIAssistant";
import { DiscoveryProvider } from "@/components/DiscoveryProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "SulitSpot PH — Discover Places, Activities & Fair Prices in the Philippines",
  description:
    "Find great places to eat, exciting activities, local events, and transparent package prices across Cebu and the Philippines.",
  icons: {
    icon: "/favicon.png",
    apple: "/favicon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#123B3A",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col bg-cream pb-16 text-forest md:pb-0">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-gold focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ocean"
        >
          Skip to main content
        </a>
        <DiscoveryProvider>
          <Navbar />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
          <FloatingAIAssistant />
          <MobileBottomNav />
        </DiscoveryProvider>
      </body>
    </html>
  );
}
