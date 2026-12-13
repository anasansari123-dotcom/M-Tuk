import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Toaster } from "@/components/ui/sonner";
import { brand, company } from "@/lib/site";
import { keywords, siteUrl } from "@/lib/seo";
import "./globals.css";

// Self-hosted (latin, variable weight, OFL). next/font/google fails under Turbopack builds.
const jakarta = localFont({
  src: "./fonts/plus-jakarta-sans-latin-wght-normal.woff2",
  variable: "--font-sans",
  weight: "200 800",
  display: "swap",
});

const geistMono = localFont({
  src: "./fonts/geist-mono-latin-wght-normal.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${brand.name} · ${brand.tagline}`, template: `%s · ${brand.name}` },
  description: brand.description,
  applicationName: brand.name,
  // Added to the iPhone home screen, the site opens full screen like an app.
  appleWebApp: { capable: true, title: brand.short, statusBarStyle: "default" },
  keywords,
  authors: [{ name: company, url: siteUrl }],
  creator: company,
  publisher: company,
  category: "travel",
  formatDetection: { telephone: true, email: true, address: false },
  // favicon.ico, icon.png, apple-icon.png and opengraph-image.png in this folder add their own tags.
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: brand.name,
    title: `${brand.name} · ${brand.tagline}`,
    description: brand.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${brand.name} · ${brand.tagline}`,
    description: brand.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  // Google Search Console ownership tag for www.mtuk.in (env var can override it).
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "rj5aS-FLmHpERq9U-dYa4Qcn4YUxuccgWrK4BBXHGP0",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#042D58",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
      className={`${jakarta.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full" suppressHydrationWarning>
        {children}
        <Toaster theme="light" position="top-right" richColors />
      </body>
    </html>
  );
}
