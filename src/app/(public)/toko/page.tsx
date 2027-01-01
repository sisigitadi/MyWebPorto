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

// ISR 6 jam (hemat Fluid Active CPU Vercel Free; 24 Des 2026 300 detik,
// 27 Des 3600 detik, 1 Jan 2027 kuota 100% terpakai jadi 21600 detik):
// halaman ini sebelumnya force-dynamic sehingga SETIAP kunjungan/crawl
// me-render ulang HTML penuh di function. Kini CDN menyajikan salinan
// 6 jam dan render hanya terjadi saat regenerasi; mutasi admin tetap
// langsung terlihat karena action memanggil revalidatePath halaman ini +
// bust tag data-cache, dan deploy baru ikut menyegarkan salinan. Risiko
// lama "fallback kosong membeku saat build" dibatasi: loader data-cache
// bersifat strict (fallback tidak ikut ter-cache). Konsekuensi jujur:
// konten terjadwal lewat publishAt tanpa mutasi/deploy tampil paling
// lambat 6 jam sesudah jadwal.
export const revalidate = 21600;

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
