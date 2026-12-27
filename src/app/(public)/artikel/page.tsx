import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getArticles } from "@/lib/actions";
import { resolveFeatures } from "@/lib/features-config";
import { safeJsonLd } from "@/lib/json-ld";
import { localeAlternates, shareImage } from "@/lib/seo";
import { canonicalBaseUrl } from "@/lib/canonical-host";
import { ArticlesCatalogContent } from "@/components/public/articles-catalog-content";

const baseUrl = canonicalBaseUrl();
const shareCard = shareImage(
  `${baseUrl}/artikel/opengraph-image`,
  baseUrl,
  "Artikel & Wawasan Teknologi: Sigit Adi Irianto"
);

export const metadata: Metadata = {
  title: "Artikel & Wawasan Teknologi",
  description: "Kumpulan artikel mendalam, panduan arsitektur software engineering, tips Next.js, integrasi sistem AI, dan wawasan teknologi.",
  alternates: localeAlternates(`${baseUrl}/artikel`),
  openGraph: {
    title: "Artikel & Wawasan Teknologi: Sigit Adi Irianto",
    description: "Kumpulan artikel mendalam, panduan arsitektur software, Next.js, dan AI.",
    url: `${baseUrl}/artikel`,
    type: "website",
    images: [shareCard],
  },
  twitter: {
    card: "summary_large_image",
    title: "Artikel & Wawasan Teknologi: Sigit Adi Irianto",
    description: "Kumpulan tulisan teknis dan panduan pengembangan aplikasi modern.",
    images: [shareCard.url],
  },
};

// ISR 300 detik (hemat Fluid Active CPU Vercel Free, 24 Des 2026): halaman
// ini sebelumnya force-dynamic sehingga SETIAP kunjungan/crawl me-render
// ulang HTML penuh di function. Kini CDN menyajikan salinan 5 menit dan
// render hanya terjadi saat regenerasi; mutasi admin tetap langsung
// terlihat karena action memanggil revalidatePath halaman ini + bust tag
// data-cache. Risiko lama "fallback kosong membeku saat build" dibatasi:
// loader data-cache bersifat strict (fallback tidak ikut ter-cache) dan
// salinan ISR menyegarkan diri <=300 detik sesudah deploy, bukan membeku
// permanen. Artikel terjadwal tampil paling lambat 5 menit sesudah jadwal.
export const revalidate = 3600;

export default async function ArticlesPage() {
  // Gate feature flag (settings.features): app Artikel OS di-exclude dari
  // daftar OS (os-desktop-manager); route artikel sendiri mengembalikan 404
  // supaya "off" benar-benar off — termasuk untuk mesin pencari.
  const features = await resolveFeatures();
  if (!features.enable_articles) notFound();

  const articles = await getArticles();
  const publishedArticles = articles.filter((a) => a.published);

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
        name: "Katalog Artikel",
        item: `${baseUrl}/artikel`,
      },
    ],
  };

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Artikel & Wawasan Teknologi Software Engineering",
    description: "Daftar publikasi dan wawasan seputar software development, cloud, dan AI.",
    url: `${baseUrl}/artikel`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: publishedArticles.map((a, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: a.title,
        url: `${baseUrl}/artikel/${a.slug}`,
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
        dangerouslySetInnerHTML={{ __html: safeJsonLd(collectionSchema) }}
      />
      <ArticlesCatalogContent articles={publishedArticles} />
    </>
  );
}
