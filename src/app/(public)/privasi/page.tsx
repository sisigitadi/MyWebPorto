import { Metadata } from "next";
import { safeJsonLd } from "@/lib/json-ld";
import { localeAlternates, shareImage } from "@/lib/seo";
import { canonicalBaseUrl } from "@/lib/canonical-host";
import { PrivacyContent } from "@/components/public/privacy-content";
import { PRIVACY_EMAIL, PRIVACY_INTRO_ID, PRIVACY_PATH } from "@/lib/privacy-content";

const baseUrl = canonicalBaseUrl();
const pageUrl = `${baseUrl}${PRIVACY_PATH}`;
const shareCard = shareImage(
  `${baseUrl}/opengraph-image`,
  baseUrl,
  "Kebijakan Privasi sigitadi.id"
);

const TITLE = "Kebijakan Privasi";
const DESCRIPTION =
  "Kebijakan privasi sigitadi.id: analitik manusia vs otomasi, formulir kontak, log RetroBOT/Terminal, tautan afiliasi, cookie, dan Search Console baca saja. Data pengunjung tidak dijual.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: localeAlternates(pageUrl),
  openGraph: {
    title: `${TITLE} | Sigit Adi Irianto`,
    description: DESCRIPTION,
    url: pageUrl,
    type: "website",
    locale: "id_ID",
    images: [shareCard],
  },
  twitter: {
    card: "summary_large_image",
    title: `${TITLE} | Sigit Adi Irianto`,
    description: DESCRIPTION,
    images: [shareCard.url],
  },
};

export default function PrivacyPage() {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: baseUrl },
      { "@type": "ListItem", position: 2, name: "Kebijakan Privasi", item: pageUrl },
    ],
  };
  const pageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Kebijakan Privasi sigitadi.id",
    description: PRIVACY_INTRO_ID,
    url: pageUrl,
    inLanguage: ["id-ID", "en"],
    author: {
      "@type": "Person",
      name: "Sigit Adi Irianto",
      url: baseUrl,
      email: PRIVACY_EMAIL,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(pageSchema) }}
      />
      <div className="flex-1 min-h-0 w-full overflow-y-auto vt-scrollbar">
        <PrivacyContent />
      </div>
    </>
  );
}
