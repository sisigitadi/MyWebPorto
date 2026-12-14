import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCertificates } from "@/lib/actions";
import { resolveFeatures } from "@/lib/features-config";
import { safeJsonLd } from "@/lib/json-ld";
import { localeAlternates, shareImage } from "@/lib/seo";
import { canonicalBaseUrl } from "@/lib/canonical-host";
import { CertificatesCatalogContent } from "@/components/public/certificates-catalog-content";

const baseUrl = canonicalBaseUrl();
const shareCard = shareImage(
  `${baseUrl}/sertifikat/opengraph-image`,
  baseUrl,
  "Sertifikat Narasumber & Kompetensi: Sigit Adi Irianto"
);

export const metadata: Metadata = {
  title: "Sertifikat Narasumber & Kompetensi",
  description:
    "Rekam jejak resmi sertifikat narasumber, pembicara, juri, serta sertifikasi kompetensi profesional Sigit Adi Irianto.",
  alternates: localeAlternates(`${baseUrl}/sertifikat`),
  openGraph: {
    title: "Sertifikat Narasumber & Kompetensi: Sigit Adi Irianto",
    description:
      "Bukti kredensial pembicara, sertifikasi kompetensi resmi, dan lisensi profesional.",
    url: `${baseUrl}/sertifikat`,
    type: "website",
    images: [shareCard],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sertifikat Narasumber & Kompetensi: Sigit Adi Irianto",
    description: "Katalog sertifikat narasumber dan kompetensi terverifikasi.",
    images: [shareCard.url],
  },
};

// Cache 5 menit: render kosong/basi (mis. DB tak terbaca saat deploy)
// tidak terkunci 24 jam; revalidatePath admin tetap memicu pembaruan langsung.
export const revalidate = 300;

export default async function CertificatesPage() {
  const features = await resolveFeatures();
  if (!features.enable_certificates) {
    notFound();
  }

  const certificates = await getCertificates();
  const publishedCerts = certificates.filter((c) => c.published !== false);

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Beranda",
        item: baseUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Sertifikat & Kredensial",
        item: `${baseUrl}/sertifikat`,
      },
    ],
  };

  const collectionPageSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Sertifikat Narasumber & Kompetensi",
    description:
      "Kumpulan sertifikat narasumber, pembicara seminar, sertifikasi kompetensi, dan penghargaan.",
    url: `${baseUrl}/sertifikat`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: publishedCerts.map((c, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: `${c.title} - ${c.issuer} (${c.issuedDate})`,
        url: c.credentialUrl || `${baseUrl}/sertifikat`,
      })),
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
        dangerouslySetInnerHTML={{ __html: safeJsonLd(collectionPageSchema) }}
      />
      <div className="flex-1 min-h-0 w-full overflow-y-auto vt-scrollbar">
        <CertificatesCatalogContent certificates={publishedCerts} />
      </div>
    </>
  );
}
