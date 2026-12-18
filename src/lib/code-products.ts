import type { ProductData } from "@/lib/dummy-data";

const DISCLOSURE =
  "\n\nLink afiliasi — belum saya uji sendiri; saya bisa menerima komisi tanpa biaya tambahan untuk Anda.";

export const CODE_PRODUCTS: ProductData[] = [
  {
    id: "affiliate-infory",
    slug: "infory",
    title: "Infory",
    titleEn: "Infory",
    description:
      "Punya ide konten tapi bingung menyusun tampilannya? Infory membantu mengubah topik menjadi infografis, poster, quote, dan visual story yang siap diposting. Struktur isi, pilihan template dan gaya visual, sampai caption untuk berbagai platform disiapkan dalam satu alur, jadi Anda tidak mulai dari halaman kosong.\n\nMode hybrid-nya menggabungkan gambar AI dengan teks overlay agar tulisan pada visual lebih rapi dan minim typo. Hasilnya bisa diunduh sebagai PNG untuk media sosial, blog, presentasi, atau materi edukasi. Cocok untuk UMKM, kreator, dan pendidik yang rutin membuat konten visual; hasil AI tetap perlu ditinjau sebelum dipublikasikan." +
      DISCLOSURE,
    descriptionEn:
      "Turn a content idea into an infographic, poster, quote, or visual story without starting from a blank page. Infory prepares the content structure, templates, visual styles, and platform-ready captions in one flow. Its hybrid mode combines AI imagery with text overlays for cleaner, typo-resistant visuals, then exports a PNG for social media, blogs, presentations, or education. AI output still needs human review before posting. Affiliate link — I have not tested this myself and may earn a commission at no extra cost to you.",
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
      "Materi iklan sering mentok bukan di produknya, tapi di hook, copy, dan konsep visualnya. VisualAds AI membantu menyusun semuanya dari informasi atau foto produk: angle promosi, hook, copy iklan, konsep banner, script video pendek, storyboard, sampai prompt gambar dan video yang siap dieksekusi.\n\nEnam modulnya bisa dipakai dari HP maupun laptop, termasuk studio iklan untuk menyiapkan adegan dan model visual. Cocok untuk UMKM, seller, dan affiliate yang sering membuat materi promosi tetapi tidak punya tim kreatif khusus. Gambar dan video final tetap dibuat dengan tools pilihan Anda, dan hasilnya perlu dicek sebelum iklan tayang." +
      DISCLOSURE,
    descriptionEn:
      "Build the creative side of a promo from product information or photos: angles, hooks, ad copy, banner concepts, short-video scripts, storyboards, and ready-to-run image and video prompts. Its six modules work on phone or laptop, including an ad studio for planning scenes and visual models. Final images and videos are still made with your chosen tools, and every result should be checked before an ad goes live. Affiliate link — I have not tested this myself and may earn a commission at no extra cost to you.",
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
