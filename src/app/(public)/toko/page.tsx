import { Metadata } from "next";
import { getProducts, getProfile } from "@/lib/actions";
import { safeJsonLd } from "@/lib/json-ld";
import { localeAlternates, shareImage } from "@/lib/seo";
import { canonicalBaseUrl } from "@/lib/canonical-host";
import { STORE_NAME } from "@/lib/store";
import { getProductSlug } from "@/lib/product-link";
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

// Cache 5 menit: render kosong/basi (mis. DB tak terbaca saat deploy)
// tidak terkunci 24 jam; revalidatePath admin tetap memicu pembaruan langsung.
export const revalidate = 300;

export default async function ProductsPage() {
  const [rawProducts, profile] = await Promise.all([getProducts(), getProfile()]);
  const products = rawProducts.filter((p) => p.published);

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
