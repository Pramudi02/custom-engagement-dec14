import type { Metadata, Viewport } from "next";
import { ROYAL_HOMECOMING_CONFIG } from "@/data/royalHomecomingConfig";
import "./globals.css";

const [partnerOne, partnerTwo] = ROYAL_HOMECOMING_CONFIG.coupleNames;
const isEngagement = ROYAL_HOMECOMING_CONFIG.occasion === "engagement";
const eventLabel = ROYAL_HOMECOMING_CONFIG.events[0]?.title || (isEngagement ? "Engagement Ceremony" : "Wedding Ceremony");
const title = `${partnerOne} & ${partnerTwo} — ${eventLabel} Invitation`;
const description = `You are warmly invited to the ${eventLabel} of ${partnerOne} & ${partnerTwo} on ${ROYAL_HOMECOMING_CONFIG.timeLabel}${ROYAL_HOMECOMING_CONFIG.venue ? ` at ${ROYAL_HOMECOMING_CONFIG.venue}` : ""}.`;
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : undefined) ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  openGraph: {
    type: "website",
    title,
    description,
    images: [
      {
        url: "/velvet-homecoming/opening-view.webp",
        alt: title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/velvet-homecoming/opening-view.webp"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/android-chrome-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1C0509",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700;800&family=Cinzel+Decorative:wght@400;700&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400;1,500;1,600&family=Great+Vibes&family=Pinyon+Script&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className="min-h-full flex flex-col bg-[#1C0509] text-[#f5dfc3]"
        style={{ background: "#1C0509", color: "#f5dfc3" }}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
