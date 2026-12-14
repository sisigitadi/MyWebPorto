import type { Metadata } from "next";
import { buildFaqPageSchema, localeAlternates, shareImage } from "@/lib/seo";
import { canonicalBaseUrl } from "@/lib/canonical-host";
import { LANDING_CONTACT_EMAIL, type LandingPage } from "@/lib/landing-pages";

export function buildLandingMetadata(page: LandingPage): Metadata {
  const baseUrl = canonicalBaseUrl();
  const pageUrl = `${baseUrl}${page.path}`;
  const shareCard = shareImage(`${pageUrl}/opengraph-image`, baseUrl, `${page.ogTitle}: Sigit Adi Irianto`);
  return {
    title: page.metaTitle,
    description: page.metaDescription,
    keywords: page.keywords,
    alternates: localeAlternates(pageUrl),
    openGraph: {
      title: `${page.metaTitle} | Sigit Adi Irianto`,
      description: page.metaDescription,
      url: pageUrl,
      type: "website",
      locale: "id_ID",
      images: [shareCard],
    },
    twitter: {
      card: "summary_large_image",
      title: `${page.metaTitle} | Sigit Adi Irianto`,
      description: page.metaDescription,
      images: [shareCard.url],
    },
  };
}

export function buildLandingSchemas(page: LandingPage) {
  const baseUrl = canonicalBaseUrl();
  const pageUrl = `${baseUrl}${page.path}`;
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: baseUrl },
      { "@type": "ListItem", position: 2, name: page.serviceName, item: pageUrl },
    ],
  };
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: page.serviceName,
    serviceType: page.serviceType,
    description: page.metaDescription,
    url: pageUrl,
    provider: {
      "@type": "Person",
      name: "Sigit Adi Irianto",
      url: baseUrl,
      jobTitle: page.jobTitle,
      email: LANDING_CONTACT_EMAIL,
      knowsAbout: page.keywords,
      address: { "@type": "PostalAddress", addressLocality: "Tangerang", addressRegion: "Banten", addressCountry: "ID" },
      sameAs: ["https://www.linkedin.com/in/sigitadi", "https://github.com/sisigitadi"],
    },
    audience: { "@type": "Audience", audienceType: page.audienceId },
    mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl, inLanguage: "id-ID" },
    areaServed: [
      { "@type": "City", name: "Jakarta" },
      { "@type": "City", name: "Tangerang" },
      { "@type": "Country", name: "Indonesia" },
    ],
    availableChannel: {
      "@type": "ServiceChannel",
      serviceUrl: pageUrl,
      serviceEmail: LANDING_CONTACT_EMAIL,
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: page.topicsHeadingId,
      itemListElement: page.topics.map((topic) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: topic.titleId, description: topic.descId },
      })),
    },
  };
  const faqSchema = buildFaqPageSchema(
    page.faq.map((faq) => ({ question: faq.questionId, answer: faq.answerId }))
  );
  return { breadcrumbSchema, serviceSchema, faqSchema };
}
