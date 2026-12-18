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
    seoContent: {
      headline: "Infory: Ubah Ide Menjadi Infografis dan Konten Visual Siap Posting",
      headlineEn: "Infory: Turn Ideas into Infographics and Ready-to-Post Visuals",
      metaTitle: "Infory — Tools AI Infografis untuk UMKM dan Kreator",
      metaDescription: "Infory membantu UMKM dan kreator mengubah ide menjadi infografis, poster, dan caption siap posting dengan template visual dan teks overlay minim typo.",
      imageAlt: "Tampilan Infory, tools AI untuk membuat infografis dan konten visual UMKM",
      imageAltEn: "Infory AI tool for creating infographics and visual content",
      intro: [
        "Konten visual yang bagus biasanya mentok di dua hal: menyusun isi agar mudah dipahami, lalu membuatnya terlihat rapi. Infory dirancang untuk memperpendek dua pekerjaan itu. Anda mulai dari topik atau ide, memilih arah template dan gaya, lalu menyempurnakan struktur isi sebelum visual diunduh.",
        "Nilai praktisnya bukan sekadar gambar hasil AI. Caption untuk platform yang berbeda membantu satu ide dipakai ulang tanpa menulis dari nol setiap kali. Untuk toko kecil, misalnya, satu topik edukasi bisa menjadi infografis Instagram, visual pendukung blog, dan bahan presentasi dengan pesan yang tetap konsisten."
      ],
      introEn: [
        "Good visual content usually stalls on structure and polish. Infory shortens both: start with a topic, choose a template direction, refine the content structure, then export the visual.",
        "Its captions also help reuse one idea across platforms, so a small business can turn one educational topic into social, blog, and presentation assets without rewriting everything."
      ],
      useCases: ["UMKM yang rutin mengedukasi calon pembeli lewat infografis dan poster", "Kreator yang mengubah satu ide menjadi beberapa format visual", "Pendidik atau trainer yang butuh visual ringkas untuk materi", "Tim kecil tanpa desainer khusus untuk konten harian"],
      useCasesEn: ["Small businesses publishing educational infographics", "Creators repurposing one idea into several visual formats", "Educators who need concise teaching visuals", "Small teams without a dedicated designer"],
      features: ["Struktur isi dibantu AI dari topik atau ide awal", "Pilihan template dan gaya visual untuk infografis, poster, quote, dan story", "Mode hybrid gambar AI dengan teks overlay agar tulisan lebih rapi", "Caption siap sesuaikan untuk berbagai platform", "Unduh PNG untuk media sosial, blog, presentasi, dan edukasi"],
      featuresEn: ["AI-assisted content structure from a topic", "Templates for infographics, posters, quotes, and stories", "Hybrid AI imagery with text overlays", "Platform-ready captions", "PNG export for social, blogs, presentations, and education"],
      limitations: ["Saya belum menguji Infory sendiri; halaman ini rekomendasi afiliasi, bukan review hasil pemakaian", "Teks, angka, dan klaim pada visual tetap wajib diperiksa manusia sebelum posting", "Hasil template tidak menggantikan identitas visual dan arahan brand yang matang", "Harga, fitur, akses, dan refund mengikuti halaman resmi penjual partner"],
      limitationsEn: ["I have not tested Infory myself; this is an affiliate recommendation, not a hands-on review", "Check all text, numbers, and claims before posting", "Templates do not replace a mature brand identity", "Price, features, access, and refunds follow the partner seller"],
      faqs: [
        { q: "Infory cocok untuk siapa?", a: "UMKM, kreator, pendidik, dan tim kecil yang sering membuat infografis atau poster tetapi tidak punya desainer khusus." },
        { q: "Apakah hasil Infory bisa langsung diposting?", a: "Bisa diunduh sebagai PNG, tetapi tulisan, angka, dan klaimnya tetap perlu ditinjau dulu. Mode hybrid membantu teks lebih rapi, bukan menjamin bebas kesalahan." },
        { q: "Apakah ini produk Sigit?", a: "Bukan. Infory dibuat dan didukung penjual partner; tombol beli membuka toko online partner melalui link afiliasi." }
      ],
      faqsEn: [
        { q: "Who is Infory for?", a: "Small businesses, creators, educators, and small teams that publish infographics or posters without a dedicated designer." },
        { q: "Can I post the result immediately?", a: "You can export a PNG, but review text, numbers, and claims first. Hybrid mode improves layout; it does not guarantee error-free output." },
        { q: "Is this Sigit's product?", a: "No. Infory is made and supported by the partner seller, and the buy button opens the partner store through an affiliate link." }
      ],
      internalLinks: [
        { href: "/otomasi-workflow-ai", label: "otomasi workflow konten AI untuk bisnis", labelEn: "AI workflow automation for business" },
        { href: "/artikel/prompt-engineering-untuk-kerja-kantor", label: "cara menulis prompt untuk kerja kantor", labelEn: "prompt engineering for office work" }
      ],
    },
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
    seoContent: {
      headline: "VisualAds AI: Susun Hook, Copy, Banner, dan Script Iklan dari Foto Produk",
      headlineEn: "VisualAds AI: Build Hooks, Ad Copy, Banners, and Video Scripts from Product Photos",
      metaTitle: "VisualAds AI — Tools AI Materi Iklan untuk UMKM dan Seller",
      metaDescription: "VisualAds AI membantu UMKM dan seller menyusun angle, hook, copy, banner, script video pendek, storyboard, dan prompt visual dari foto produk.",
      imageAlt: "Tampilan VisualAds AI, tools AI untuk menyusun materi iklan UMKM dan seller",
      imageAltEn: "VisualAds AI tool for building ad creative for small businesses and sellers",
      intro: [
        "Iklan yang lemah sering bukan karena produknya buruk, melainkan karena sudut promosinya datar: hook tidak berhenti di mata, copy mengulang fitur, dan visualnya tidak punya cerita. VisualAds AI membantu menyusun bahan kreatif itu dari informasi atau foto produk sebelum Anda masuk ke tools produksi.",
        "Alurnya berguna untuk pengujian cepat. Satu produk bisa dicoba dengan beberapa angle dan hook, lalu dipilih yang paling masuk akal untuk audiensnya. Dengan begitu, keputusan iklan tidak hanya bergantung pada satu versi materi yang dibuat terburu-buru."
      ],
      introEn: [
        "Weak ads often fail on angle, hook, and story rather than the product itself. VisualAds AI helps prepare those creative ingredients from product information or photos before production.",
        "That makes fast testing easier: try several angles and hooks for one product, then choose the version that fits the audience instead of relying on a single rushed draft."
      ],
      useCases: ["Seller yang sering berganti materi promosi untuk produk yang sama", "UMKM tanpa tim kreatif yang butuh konsep banner dan video pendek", "Affiliate yang menyiapkan angle dan script sebelum produksi konten", "Tim kecil yang ingin menguji beberapa hook sebelum iklan tayang"],
      useCasesEn: ["Sellers refreshing promo creative for the same product", "Small businesses without a creative team", "Affiliates preparing angles and scripts before production", "Small teams testing several hooks before launching ads"],
      features: ["Angle promosi dan hook dari informasi atau foto produk", "Copy iklan dan konsep banner siap disempurnakan", "Script video pendek dan storyboard adegan", "Prompt gambar dan video untuk tools produksi pilihan Anda", "Enam modul yang bisa dipakai dari HP maupun laptop"],
      featuresEn: ["Promo angles and hooks from product details or photos", "Ad copy and banner concepts", "Short-video scripts and storyboards", "Image and video prompts for your chosen production tools", "Six modules usable on phone or laptop"],
      limitations: ["Saya belum menguji VisualAds AI sendiri; halaman ini rekomendasi afiliasi, bukan review hasil pemakaian", "Gambar dan video final tetap dibuat dengan tools pilihan Anda", "Klaim produk, harga, dan janji hasil harus diperiksa agar tidak menyesatkan pembeli", "Harga, fitur, akses, dan refund mengikuti halaman resmi penjual partner"],
      limitationsEn: ["I have not tested VisualAds AI myself; this is an affiliate recommendation, not a hands-on review", "Final images and videos are made with your chosen tools", "Check product claims and promises so ads do not mislead buyers", "Price, features, access, and refunds follow the partner seller"],
      faqs: [
        { q: "VisualAds AI menghasilkan video final?", a: "Fokusnya menyiapkan angle, hook, copy, storyboard, dan prompt. Gambar atau video final tetap dibuat dengan tools produksi pilihan Anda." },
        { q: "Cocok untuk seller pemula?", a: "Cocok bila Anda sudah punya foto dan informasi produk, tetapi kesulitan menentukan hook, copy, dan konsep visual iklannya." },
        { q: "Apakah ini produk Sigit?", a: "Bukan. VisualAds AI dibuat dan didukung penjual partner; tombol beli membuka toko online partner melalui link afiliasi." },
        { q: "Apakah materi iklannya menjamin penjualan?", a: "Tidak. Materi yang lebih rapi membantu pengujian, tetapi penjualan tetap dipengaruhi produk, harga, audiens, dan penawaran." }
      ],
      faqsEn: [
        { q: "Does VisualAds AI produce the final video?", a: "It prepares angles, hooks, copy, storyboards, and prompts. Final images or videos are made with your chosen production tools." },
        { q: "Is it suitable for beginner sellers?", a: "Yes, if you already have product photos and details but struggle with hooks, copy, and visual concepts." },
        { q: "Is this Sigit's product?", a: "No. VisualAds AI is made and supported by the partner seller, and the buy button opens the partner store through an affiliate link." },
        { q: "Does better creative guarantee sales?", a: "No. It helps testing, but sales still depend on the product, price, audience, and offer." }
      ],
      internalLinks: [
        { href: "/otomasi-workflow-ai", label: "otomasi workflow AI untuk promosi bisnis", labelEn: "AI workflow automation for business promotion" },
        { href: "/artikel/chatbot-whatsapp-ai-untuk-umkm-cara-kerja-batasan", label: "chatbot WhatsApp AI untuk UMKM dan batasannya", labelEn: "WhatsApp AI chatbots for small businesses" }
      ],
    },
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
