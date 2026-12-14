import type { Metadata, Viewport } from "next";
import {
  Inter,
  Silkscreen,
  Azeret_Mono,
  Space_Grotesk,
  Unbounded,
} from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { getCertificates, getProfile } from "@/lib/actions";
import { JsonLdSchema } from "@/components/public/json-ld";
import { SwRegister } from "@/components/public/sw-register";
import { canonicalBaseUrl } from "@/lib/canonical-host";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

// Tipografi retro SigitOS — di-host sendiri oleh next/font saat build, sehingga
// tidak ada request ke fonts.googleapis.com/fonts.gstatic.com saat runtime.
const silkscreen = Silkscreen({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-silkscreen",
  display: "swap",
});

const azeretMono = Azeret_Mono({
  subsets: ["latin"],
  variable: "--font-azeret-mono",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const unbounded = Unbounded({
  subsets: ["latin"],
  variable: "--font-unbounded",
  display: "swap",
});

const appUrl = canonicalBaseUrl();
// Token verifikasi BUKAN rahasia (Google/Bing mempublikasikannya via file
// statis public/). Env opsional — nilai efektif & override admin diatur di
// src/lib/seo-config.ts (settings key "seo"), dipasang ke <head> oleh
// generateDynamicMetadata di (public)/layout.tsx.
const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION || "";
const bingVerification = process.env.NEXT_PUBLIC_BING_VERIFICATION || "";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Sigit Adi Irianto — Artificial Intelligence & Cybersecurity",
    template: "%s | Sigit Adi Irianto",
  },
  description: "Praktisi AI dan cybersecurity: AI Trainer & LLM Evaluator, SOC Analyst (Wazuh SIEM), narasumber pelatihan AI dan keamanan siber.",
  keywords: [
    "Sigit Adi Irianto",
    "Sigit Adi Irianto",
    "Web Developer Indonesia",
    "Full Stack Engineer",
    "Jasa Pembuatan Website",
    "React Next.js Developer",
    "AI Developer Indonesia",
    "Portofolio Digital",
    "Software Engineer Portfolio",
  ],
  authors: [{ name: "Sigit Adi Irianto", url: appUrl }],
  creator: "Sigit Adi Irianto",
  publisher: "Sigit Adi Irianto",
  alternates: {
    canonical: appUrl,
    types: {
      "application/rss+xml": `${appUrl}/feed.xml`,
    },
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: appUrl,
    title: "Sigit Adi Irianto",
    description: "Jelajahi portofolio interaktif SigitOS dengan sistem modern, karya unggulan, dan integrasi kecerdasan buatan.",
    siteName: "Sigit Adi Irianto",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Sigit Adi Irianto",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sigit Adi Irianto",
    description: "Portofolio digital interaktif Sigit Adi Irianto berbasis Next.js dan SigitOS.",
    images: ["/opengraph-image"],
  },
  verification: {
    google: googleVerification || undefined,
    other: bingVerification ? { "msvalidate.01": bingVerification } : undefined,
  },
  // PWA install dimatikan: manifest & appleWebApp dihapus agar browser tidak
  // lagi menawarkan "Install app". Service worker + halaman /offline tetap
  // aktif sebagai fallback saat pengunjung kehilangan koneksi.
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0f1e",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [profile, certificates] = await Promise.all([
    getProfile(),
    getCertificates().catch(() => []),
  ]);

  return (
    <html
        lang="id"
        suppressHydrationWarning
        className={`${inter.variable} ${silkscreen.variable} ${azeretMono.variable} ${spaceGrotesk.variable} ${unbounded.variable}`}
      >
        <head>
          <JsonLdSchema profile={profile} certificates={certificates} scope="site" />
        </head>
        <body className="font-sans antialiased selection:bg-primary selection:text-primary-foreground">
          {children}
          <Toaster position="top-right" richColors />
          <SwRegister />
        </body>
      </html>
  );
}

