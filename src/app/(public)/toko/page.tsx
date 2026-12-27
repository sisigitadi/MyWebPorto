import { Metadata } from "next";
import { getProducts, getProfile } from "@/lib/actions";
import { safeJsonLd } from "@/lib/json-ld";
import { localeAlternates, shareImage } from "@/lib/seo";
import { canonicalBaseUrl } from "@/lib/canonical-host";
import { STORE_NAME } from "@/lib/store";
import { getProductSlug } from "@/lib/product-link";
import { isPublished } from "@/lib/public-catalog";
import { ProductsCatalogContent } from "@/components/public/products-catalog-content";

const baseUrl = canonicalBaseUrl();
const shareCard = shareImage(
  `${baseUrl}/toko/opengraph-image`,
  baseUrl,
  `Katalog Produk Digital & Source Code: ${STORE_NAME}`
);

export const metadata: Metadata = {
  title: `Katalog Produk & Source Code: ${STORE_NAME}`,
  description: "Koleksi produk digital, source code aplikasi production-ready, template retro OS, dan lisensi software berkualitas karya Sigit Adi Irianto.",
  alternates: localeAlternates(`${baseUrl}/toko`),
  openGraph: {
    title: `Katalog Produk Digital & Source Code: ${STORE_NAME}`,
    description: "Koleksi produk digital, source code aplikasi production-ready, template retro OS, dan lisensi software.",
    url: `${baseUrl}/toko`,
    type: "website",
    images: [shareCard],
  },
  twitter: {
    card: "summary_large_image",
    title: `Katalog Produk Digital & Source Code: ${STORE_NAME}`,
    description: "Koleksi produk digital, source code aplikasi production-ready, dan lisensi software.",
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

export default async function ProductsPage() {
  const [rawProducts, profile] = await Promise.all([getProducts(), getProfile()]);
  const products = rawProducts.filter(isPublished);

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
        name: "Katalog Toko",
        item: `${baseUrl}/toko`,
      },
    ],
  };

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Katalog Produk Digital & Source Code",
    description: "Daftar produk digital, lisensi source code, dan template software siap pakai.",
    url: `${baseUrl}/toko`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: products.map((p, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: p.title,
        url: `${baseUrl}/toko/${getProductSlug(p)}`,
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
      <ProductsCatalogContent products={products} profile={profile} />
    </>
  );
}
