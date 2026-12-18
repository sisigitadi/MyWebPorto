import type { ProductData } from "@/lib/dummy-data";

const DISCLOSURE =
  "\n\nRekomendasi afiliasi — belum saya uji sendiri. Link afiliasi: jika Anda membeli melalui link ini, saya menerima komisi dari AffiliateAja.com tanpa biaya tambahan untuk Anda. Produk ini dibuat dan didukung oleh penjual partner, bukan oleh saya. Harga dicek 19 Desember 2026. Harga, fitur, akses, dan refund mengikuti halaman penjualan resmi mereka dan dapat berubah. Saya tidak menjanjikan penghasilan, hasil bisnis, atau akses seumur hidup.";

export const CODE_PRODUCTS: ProductData[] = [
  {
    id: "affiliate-infory",
    slug: "infory",
    title: "Infory",
    titleEn: "Infory",
    description:
      "Ubah topik, link, atau screenshot jadi struktur infografis, poster, quote, dan visual story lengkap dengan caption dan prompt visual yang siap dieksekusi. Cocok untuk UMKM, kreator, dan pendidik yang ingin konten visual lebih rapi tanpa mulai dari nol. Hasil AI tetap perlu ditinjau sebelum posting." +
      DISCLOSURE,
    descriptionEn:
      "Turn a topic, link, or screenshot into infographics, posters, quotes, and visual stories with captions and ready-to-run visual prompts. AI output still needs human review before posting. Affiliate recommendation — I have not tested this product myself; I may earn a commission at no extra cost to you.",
    priceFormatted: "Rp97.000 sekali bayar",
    priceAmount: 97000,
    badge: "Rekomendasi afiliasi — belum saya uji sendiri",
    category: "Tools AI untuk Konten UMKM",
    stock: null,
    gallery: [],
    thumbnailUrl:
      "https://affiliateaja.com/wp-content/uploads/2026/02/1a192a24-4e57-4602-aad1-42d27c3778ef-removebg-preview-1.png",
    ctaUrl: "https://member.affiliateaja.com/aff/70741/13565/",
    purchaseType: "affiliate",
    customButtonLabel: "Beli di toko online partner",
    published: true,
    order: 101,
  },
  {
    id: "affiliate-visualads-ai",
    slug: "visualads-ai",
    title: "VisualAds AI",
    titleEn: "VisualAds AI",
    description:
      "Susun hook, copy iklan, konsep banner, storyboard, dan prompt video promosi dari info atau foto produk. Cocok untuk UMKM dan seller yang sering bikin materi iklan. Gambar dan video final tetap dibuat dengan tools pilihan Anda." +
      DISCLOSURE,
    descriptionEn:
      "Build hooks, ad copy, banner concepts, storyboards, and promo-video prompts from product info or photos. Final images and videos are still made with your chosen tools. Affiliate recommendation — I have not tested this product myself; I may earn a commission at no extra cost to you.",
    priceFormatted: "Rp97.000 sekali bayar",
    priceAmount: 97000,
    badge: "Rekomendasi afiliasi — belum saya uji sendiri",
    category: "Tools AI untuk Konten UMKM",
    stock: null,
    gallery: [],
    thumbnailUrl:
      "https://affiliateaja.com/wp-content/uploads/2026/05/c414a856-3ad0-419e-be41-4323508fca7e-1.png",
    ctaUrl: "https://member.affiliateaja.com/aff/70741/14402/",
    purchaseType: "affiliate",
    customButtonLabel: "Beli di toko online partner",
    published: true,
    order: 102,
  },
];

/** Produk kode melengkapi katalog DB; baris DB dengan slug sama selalu menang. */
export function mergeCodeProducts(products: ProductData[]): ProductData[] {
  const slugs = new Set(products.map((p) => p.slug).filter(Boolean));
  return [...products, ...CODE_PRODUCTS.filter((p) => !slugs.has(p.slug))].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0),
  );
}
