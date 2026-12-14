import { Metadata } from "next";
import { safeJsonLd } from "@/lib/json-ld";
import { buildFaqPageSchema, localeAlternates, shareImage } from "@/lib/seo";
import { canonicalBaseUrl } from "@/lib/canonical-host";
import { NarasumberContent } from "@/components/public/narasumber-content";
import {
  NARASUMBER_FAQ,
  NARASUMBER_PATH,
  NARASUMBER_TOPICS,
  NARASUMBER_EMAIL,
} from "@/lib/narasumber-content";

const baseUrl = canonicalBaseUrl();
const pageUrl = `${baseUrl}${NARASUMBER_PATH}`;
const shareCard = shareImage(
  `${pageUrl}/opengraph-image`,
  baseUrl,
  "Narasumber AI & Cybersecurity: Sigit Adi Irianto"
);

const TITLE = "Narasumber AI & Cybersecurity Jakarta";
const DESCRIPTION =
  "Undang Sigit Adi Irianto sebagai narasumber AI dan cybersecurity: training AI tools & prompt engineering, IT security awareness, onsite Jakarta/Tangerang atau online via Zoom.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "narasumber AI",
    "narasumber cybersecurity",
    "pembicara training AI tools",
    "prompt engineering training",
    "narasumber IT security awareness",
    "trainer AI Jakarta",
    "bimtek AI tools",
  ],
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

export default function NarasumberPage() {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: baseUrl },
      { "@type": "ListItem", position: 2, name: "Narasumber AI & Cybersecurity", item: pageUrl },
    ],
  };

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Narasumber AI & Cybersecurity",
    serviceType: "Pembicara dan trainer AI tools, prompt engineering, dan IT security awareness",
    description: DESCRIPTION,
    url: pageUrl,
    provider: {
      "@type": "Person",
      name: "Sigit Adi Irianto",
      url: baseUrl,
      jobTitle: "AI Trainer & LLM Evaluator, SOC Analyst",
      email: NARASUMBER_EMAIL,
      knowsAbout: ["narasumber AI", "prompt engineering", "IT security awareness", "LLM evaluation", "Wazuh SIEM"],
      address: { "@type": "PostalAddress", addressLocality: "Tangerang", addressRegion: "Banten", addressCountry: "ID" },
      sameAs: [
        "https://www.linkedin.com/in/sigitadi",
        "https://github.com/sisigitadi",
      ],
    },
    areaServed: [
      { "@type": "City", name: "Jakarta" },
      { "@type": "City", name: "Tangerang" },
      { "@type": "Country", name: "Indonesia" },
    ],
    availableChannel: {
      "@type": "ServiceChannel",
      serviceUrl: pageUrl,
      serviceEmail: NARASUMBER_EMAIL,
    },
    audience: { "@type": "Audience", audienceType: "Perusahaan, kampus, dan institusi yang mengadakan training AI atau IT security awareness" },
    mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl, inLanguage: "id-ID" },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Topik Narasumber",
      itemListElement: NARASUMBER_TOPICS.map((topic) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: topic.titleId,
          description: topic.descId,
        },
      })),
    },
  };

  const faqSchema = buildFaqPageSchema(
    NARASUMBER_FAQ.map((faq) => ({ question: faq.questionId, answer: faq.answerId }))
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(serviceSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(faqSchema) }}
        />
      )}
      <div className="flex-1 min-h-0 w-full overflow-y-auto vt-scrollbar">
        <NarasumberContent />
      </div>
    </>
  );
}
