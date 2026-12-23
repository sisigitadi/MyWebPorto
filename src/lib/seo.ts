import type { Metadata } from "next";
import { normalizeDisplayName, resolveOgMeta, resolveVerification } from "@/lib/seo-config";
import { canonicalBaseUrl } from "@/lib/canonical-host";
import { softenPromptResponseClaim } from "@/lib/profile-cards-meta";

export interface LlmsEntry {
  title: string;
  slug: string;
  summary?: string | null;
  price?: string | null;
}

export interface LlmsProfile {
  name: string;
  headline: string;
  bio: string;
  skills: string[];
}

/**
 * Bangun llms.txt (AI-crawler friendly) dari data katalog publik.
 * Murni (tanpa I/O) agar mudah diuji — route di app/llms.txt/route.ts yang mengambil data.
 */
export interface LlmsExperienceEntry {
  role: string;
  company: string;
  period?: string | null;
  description?: string | null;
}

export interface LlmsEducationEntry {
  institution: string;
  degree: string;
  period?: string | null;
  location?: string | null;
}

export interface LlmsCertificateEntry {
  title: string;
  issuer: string;
  category: string;
  role?: string | null;
  issuedDate?: string | null;
}

export function buildLlmsTxt(input: {
  baseUrl: string;
  profile: LlmsProfile;
  services: string[];
  projects: LlmsEntry[];
  articles: LlmsEntry[];
  products?: LlmsEntry[];
  certificates?: LlmsCertificateEntry[];
  experience?: LlmsExperienceEntry[];
  education?: LlmsEducationEntry[];
}): string {
  const { baseUrl, profile, projects, articles, products, certificates, experience, education } = input;
  // Potong di batas kata + elipsis: ringkasan panjang (deskripsi produk)
  // tidak boleh berakhir di tengah kata di llms.txt.
  const cleanSummary = (s?: string | null) => {
    if (!s) return "";
    const flat = s.replace(/\s+/g, " ").trim();
    if (flat.length <= 240) return flat;
    const cut = flat.slice(0, 240);
    const lastSpace = cut.lastIndexOf(" ");
    return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
  };
  const lines: string[] = [
    `# ${normalizeDisplayName(profile.name)}`,
    "",
    `> ${profile.headline}`,
    "",
    profile.bio,
    "",
    ...(experience && experience.length > 0
      ? [
          "## Pengalaman",
          "",
          ...experience.slice(0, 12).map((e) => {
            const periodText = e.period ? ` (${e.period})` : "";
            const desc = cleanSummary(e.description ? softenPromptResponseClaim(e.description) : e.description);
            return `- ${e.role} — ${e.company}${periodText}${desc ? `: ${desc}` : ""}`;
          }),
          "",
        ]
      : []),
    ...(education && education.length > 0
      ? [
          "## Pendidikan",
          "",
          ...education.map((e) => {
            const periodText = e.period ? ` (${e.period})` : "";
            const locText = e.location ? `, ${e.location}` : "";
            return `- ${e.degree} — ${e.institution}${locText}${periodText}`;
          }),
          "",
        ]
      : []),
    "## Layanan",
    "",
    `- [Narasumber AI & Cybersecurity](${baseUrl}/narasumber): Sigit Adi Irianto, pembicara dan trainer AI tools, prompt engineering, dan IT security awareness; onsite Jakarta/Tangerang, online via Zoom. Bukti: sertifikat narasumber Sainstara (2026) dan PLATINDO (2025). Kontak email x@sigitadi.id.`,
    `- [Audit Keamanan Website & Hardening Server](${baseUrl}/audit-keamanan-website): Jasa audit keamanan website, hardening server Linux, dan pendampingan perbaikan temuan di Indonesia (remote; onsite Jakarta/Tangerang). Bukti: SOC Analyst Prospera (2025), koordinator incident handling Kemendagri (2024), sertifikat SOC Analyst Cyber Academy. Kontak email x@sigitadi.id.`,
    `- [AI Trainer & LLM Evaluator](${baseUrl}/ai-trainer): AI Trainer & LLM Evaluator bahasa Indonesia sejak Jun 2024, menilai pasangan prompt-respons (faktualitas, instruksi, keamanan); prompt engineering dan pelatihan AI tools. Kontak email x@sigitadi.id.`,
    `- [Integrasi AI & Bot Otomasi Bisnis](${baseUrl}/integrasi-ai): Jasa integrasi AI, bot otomasi, sistem WhatsApp untuk bisnis, dan workflow LLM untuk UMKM/institusi Indonesia, dengan keamanan data dan serah-terima ke admin manusia. Kontak email x@sigitadi.id.`,
    `- [Pembuatan Aplikasi Web](${baseUrl}/pembuatan-web-app): Jasa pembuatan aplikasi web dan SaaS kustom untuk UMKM/institusi Indonesia, teknologi disesuaikan kebutuhan proyek: login, peran pengguna, data, dashboard, laporan; paket MVP, Standar, atau Lengkap, dengan integrasi AI dan keamanan sejak awal. Kontak email x@sigitadi.id.`,
    `- [Pembuatan Website untuk UMKM & Bisnis](${baseUrl}/pembuatan-website): Jasa pembuatan website profil perusahaan, landing page, portofolio, dan toko online dengan CMS kelola sendiri, cepat dan aman, untuk UMKM dan bisnis Indonesia. Kontak email x@sigitadi.id.`,
    `- [Konsultan Wazuh SIEM & Monitoring SOC](${baseUrl}/konsultan-wazuh-siem): Konsultasi dan implementasi Wazuh SIEM (agen, aturan deteksi, tuning alert, playbook triage incident response) untuk perusahaan/institusi Indonesia, remote dan onsite Jakarta/Tangerang. Bukti: incident handling Kemendagri (2024), SOC Analyst Prospera (2025), sertifikat monitoring Wazuh. Kontak email x@sigitadi.id.`,
    `- [Pelatihan Prompt Engineering & AI Tools](${baseUrl}/pelatihan-prompt-engineering): Training prompt engineering dan AI tools untuk karyawan perusahaan/instansi, onsite Jakarta/Tangerang dan online via Zoom, dengan pemeriksaan kebenaran hasil AI dan keamanan data. Bukti: narasumber bimtek PLATINDO (2025), AI Trainer & LLM Evaluator sejak 2024. Kontak email x@sigitadi.id.`,
    `- [Chatbot WhatsApp AI untuk UMKM & Bisnis](${baseUrl}/chatbot-whatsapp-ai): Jasa pembuatan chatbot WhatsApp berbasis AI yang menjawab dari data bisnis, meneruskan pertanyaan rumit ke admin manusia, dan menjaga keamanan data pelanggan. Bukti: sistem bot WhatsApp untuk bisnis sendiri, AI Trainer & LLM Evaluator sejak 2024. Kontak email x@sigitadi.id.`,
    `- [Keamanan Siber untuk UMKM](${baseUrl}/keamanan-siber-umkm): Audit website/akun bisnis, pelatihan security awareness karyawan, dan monitoring Wazuh ramping untuk UMKM Indonesia. Bukti: narasumber IT security awareness Sainstara (2026), SOC Analyst Prospera (2025). Kontak email x@sigitadi.id.`,
    `- [Otomasi Workflow AI](${baseUrl}/otomasi-workflow-ai): Otomasi dokumen, laporan, pemindahan data, dan klasifikasi permintaan dengan AI plus validasi manusia untuk UMKM/institusi. Bukti: sertifikat AI Workflow Automation Coding Studio (2026). Kontak email x@sigitadi.id.`,
    `- [Jasa Evaluasi LLM & RLHF Bahasa Indonesia](${baseUrl}/jasa-evaluasi-llm): Evaluasi faktualitas, instruksi, keamanan jawaban LLM, pekerjaan gaya RLHF, dan pemeriksaan kualitas anotasi bahasa Indonesia, remote. Bukti: pengalaman menilai pasangan prompt-respons sejak Jun 2024. Kontak email x@sigitadi.id.`,
    "",
    "## Proyek",
    "",
    ...projects
      .slice(0, 20)
      .map((p) => {
        const sum = cleanSummary(p.summary);
        return `- [${p.title}](${baseUrl}/proyek/${p.slug})${sum ? `: ${sum}` : ""}`;
      }),
    "",
    "## Artikel",
    "",
    ...articles.map((a) => {
      const sum = cleanSummary(a.summary);
      return `- [${a.title}](${baseUrl}/artikel/${a.slug})${sum ? `: ${sum}` : ""}`;
    }),
    "",
    ...(certificates && certificates.length > 0
      ? [
          "## Sertifikat & Kredensial",
          "",
          ...certificates
            .slice(0, 20)
            .map((c) => {
              const roleText = c.role ? ` [${c.role}]` : "";
              const dateText = c.issuedDate ? ` (${c.issuedDate})` : "";
              return `- [${c.title}${roleText}](${baseUrl}/sertifikat): ${c.issuer}${dateText}`;
            }),
          "",
        ]
      : []),
    ...(products && products.length > 0
      ? [
          "## Toko",
          "",
          `- [Toko](${baseUrl}/toko): Katalog produk rekomendasi afiliasi (belum diuji sendiri); tombol beli membuka toko online partner.`,
          // Semua produk tayang dimuat (tanpa batas 20) agar produk afiliasi
          // berikutnya tidak hilang dari llms.txt saat katalog membesar.
          // Harga ditulis sebelum ringkasan agar tidak ikut terpotong.
          ...products.map((p) => {
              const sum = cleanSummary(p.summary);
              const detail = [p.price?.trim(), sum].filter(Boolean).join(". ");
              return `- [${p.title}](${baseUrl}/toko/${p.slug})${detail ? `: ${detail}` : ""}`;
            }),
        ]
      : []),
    "",
    `## Kontak\n\n- Email: x@sigitadi.id\n- Formulir kontak: ${baseUrl}/#kontak\n- Agency Hub: https://agency.sigitadi.id/\n- Kebijakan Privasi: ${baseUrl}/privasi (analitik manusia vs otomasi, formulir kontak, log RetroBOT/Terminal dimasker retensi 90 hari, tautan afiliasi, cookie seperlunya, Search Console baca saja; data pengunjung tidak dijual)`,
    "",
  ];
  return lines.join("\n");
}
import { getProfile } from "@/lib/actions";

/**
 * Kanonik (tanpa query) untuk satu URL absolut.
 *
 * Catatan SEO: helper ini dulu juga memancarkan hreflang id-ID/en/x-default ke
 * varian "?lang=". Karena i18n 100% client-side, HTML "/?lang=id" dan
 * "/?lang=en" identik dengan kanoniknya — GSC mengelompokkannya sebagai
 * "Alternate page with proper canonical tag" (duplikat yang boros crawl
 * budget; untuk varian pre-fill kontak Google memakai label "Crawled -
 * currently not indexed"). Varian "?lang=" tidak lagi diiklankan
 * dari sitemap maupun metadata; tetap berfungsi sebagai deep-link/toggle
 * bahasa client-side (lihat src/lib/i18n.tsx). Helper ini tetap dipanggil
 * eksplisit per-halaman karena alternates di halaman menimpa milik layout
 * sepenuhnya (tidak ada merge) — tanpa ini kanonik hilang di /proyek & /artikel.
 *
 * Konsekuensi yang sama berlaku untuk RSS autodiscovery: `types` di layout
 * ikut tertimpa begitu halaman menulis alternates-nya sendiri, jadi helper
 * ini WAJIB ikut membawa `application/rss+xml` → /feed.xml. Regresi 22 Des
 * 2026: helper hanya mengembalikan canonical, sehingga <link rel="alternate"
 * type="application/rss+xml"> hilang dari HTML live homepage, /artikel,
 * detail artikel, dan halaman layanan padahal layout sudah memasangnya.
 */
export function localeAlternates(canonicalUrl: string): {
  canonical: string;
  types: { "application/rss+xml": string };
} {
  const canonical = canonicalUrl.replace(/[?#].*$/, "");
  let origin: string;
  try {
    origin = new URL(canonical).origin;
  } catch {
    origin = canonicalBaseUrl();
  }
  return {
    canonical,
    types: { "application/rss+xml": `${origin}/feed.xml` },
  };
}

/**
 * Resolusi URL gambar share (og:image / twitter:image) ke bentuk absolut
 * dengan fallback ke kartu dinamis `/opengraph-image` (berisi avatar profil).
 *
 * Sumber gambar konten bisa berupa URL absolut (CDN eksternal), path relatif
 * (`/api/media/<uuid>` hasil upload DB, atau legacy `/uploads/...`), atau
 * kosong/null. Metadata Next memang meresolvi path relatif terhadap
 * `metadataBase`, tetapi URL absolut di sini disengaja agar:
 * 1. sama persis dengan JSON-LD (lihat JsonLdSchema), sehingga crawler yang
 *    membaca meta tag dan yang membaca JSON-LD tidak melihat URL berbeda;
 * 2. mutlak tidak bergantung pada `metadataBase` yang hanya di-set layout.
 *
 * Dipakai oleh halaman detail artikel & proyek — keduanya sebelumnya tidak
 * mengembalikan `openGraph.images` sama sekali, sehingga seluruh objek
 * openGraph milik layout ter-replace dan preview share ke WhatsApp/Telegram
 * kehilangan gambar.
 */
export function absoluteImageUrl(
  src: string | null | undefined,
  baseUrl: string
): string {
  const url = (src || "").trim();
  if (!url) return `${baseUrl.replace(/\/+$/, "")}/opengraph-image`;
  if (/^https?:\/\//i.test(url)) return url;
  // Potong slash akhir baseUrl dulu — caller memang sudah melakukannya, tetapi
  // mengandalkan caller membuat helper rapuh (menghasilkan "//" ganda).
  const base = baseUrl.replace(/\/+$/, "");
  return `${base}${url.startsWith("/") ? "" : "/"}${url}`;
}

/** Ukuran kartu OG dinamis di src/app/opengraph-image.tsx (satori, 1200x630). */
export const OG_CARD_WIDTH = 1200;
export const OG_CARD_HEIGHT = 630;

export interface ShareImage {
  url: string;
  alt: string;
  width?: number;
  height?: number;
  type?: string;
}

/**
 * Objek `openGraph.images` untuk halaman detail.
 *
 * Kenapa helper: WhatsApp dan Facebook menyusun preview dari og:image
 * beserta dimensi dan tipenya. Tanpa `og:image:width/height/type` keduanya
 * cenderung gagal merender thumbnail (Telegram lebih toleran, sehingga
 * gejalanya "hanya Telegram yang jalan").
 *
 * Dimensi HANYA diisi untuk kartu `/opengraph-image` yang ukurannya kita
 * kendalikan. Cover artikel, thumbnail proyek, dan foto produk bisa berasal
 * dari DB media, Bunny, atau Unsplash dengan rasio apa saja — menebak
 * dimensi yang salah membuat layout platform justru lebih buruk daripada
 * tidak menyebutkannya sama sekali.
 */
export function shareImage(
  src: string | null | undefined,
  baseUrl: string,
  alt: string
): ShareImage {
  const url = absoluteImageUrl(src, baseUrl);
  const isGeneratedCard = url.includes("/opengraph-image") || url.includes("/api/og");
  return isGeneratedCard
    ? {
        url,
        alt,
        width: OG_CARD_WIDTH,
        height: OG_CARD_HEIGHT,
        type: "image/png",
      }
    : { url, alt };
}

/**
 * Memastikan title tag berada dalam batas optimal search engine (Bing & Google: 50–60 karakter).
 * Bing Webmaster Tools memicu peringatan 'Title too long' bila title melebihi 65 karakter.
 * Helper ini memotong string secara cerdas pada batas kata atau pemisah tanda baca (:).
 */
export function formatSeoTitle(rawTitle: string, brand = "Sigit Adi Irianto", maxLen = 60): string {
  const cleaned = (rawTitle || "").trim().replace(/\s+/g, " ");
  if (!cleaned) return brand;

  const brandSuffix = brand ? ` | ${brand}` : "";
  const allowedContentLen = maxLen - brandSuffix.length;

  // Jika judul + brand sudah pas di bawah batas
  if (cleaned.length + brandSuffix.length <= maxLen) {
    return `${cleaned}${brandSuffix}`;
  }

  // Jika judul mengandung titik dua ":", subjudul seringkali panjang
  // Coba ambil bagian utama sebelum ":" jika cukup deskriptif (>= 6 karakter)
  if (cleaned.includes(":")) {
    const mainPart = cleaned.split(":")[0].trim();
    if (mainPart.length >= 6 && mainPart.length + brandSuffix.length <= maxLen) {
      return `${mainPart}${brandSuffix}`;
    }
  }

  // Jika tetap melebihi, potong pada batas kata terdekat sebelum allowedContentLen
  if (allowedContentLen > 10) {
    const slice = cleaned.slice(0, allowedContentLen - 1);
    const lastSpace = slice.lastIndexOf(" ");
    const trimmed = (lastSpace > 10 ? slice.slice(0, lastSpace) : slice).trim();
    return `${trimmed}…${brandSuffix}`;
  }

  // Fallback: jika judulnya sendiri dipotong langsung
  if (cleaned.length <= maxLen) return cleaned;
  return cleaned.slice(0, maxLen - 1).trim() + "…";
}

export async function generateDynamicMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  const displayName = normalizeDisplayName(profile.name);
  const appUrl = canonicalBaseUrl();

  const defaultTitle = `${displayName} — ${profile.headline || "Artificial Intelligence | Cybersecurity"}`;
  const description = profile.bio; // diganti og.description di bawah bila override admin ada

  // Open Graph & token verifikasi: override admin (settings "seo") → turunan
  // profil. Dipakai bersama route /opengraph-image.tsx agar tag & gambar
  // selalu sinkron dengan pratinjau di /admin/seo.
  const og = await resolveOgMeta({
    name: displayName,
    headline: profile.headline,
    bio: profile.bio,
  });
  const verification = await resolveVerification();

  return {
    metadataBase: new URL(appUrl),
    title: {
      default: defaultTitle,
      template: `%s | ${displayName}`,
    },
    description: og.description || description,
    keywords: [
      defaultTitle,
      displayName,
      profile.headline,
      "AI Trainer Indonesia",
      "LLM Evaluator",
      "Prompt Engineering",
      "SOC Analyst Indonesia",
      "Wazuh SIEM",
      "Cybersecurity Indonesia",
      "Narasumber AI",
      "Narasumber Cybersecurity",
      "Jasa Pembuatan Website",
      "Next.js Developer",
      "TypeScript",
      "Artificial Intelligence Indonesia",
      ...(profile.skills || []),
    ],
    authors: [{ name: displayName, url: appUrl }],
    creator: displayName,
    publisher: displayName,
    alternates: localeAlternates(appUrl),
    openGraph: {
      type: "website",
      // Locale default situs ini id_ID (domain .id dan rute kanonik Bahasa Indonesia).
      locale: "id_ID",
      url: appUrl,
      title: og.title || defaultTitle,
      description: og.description,
      siteName: displayName,
      images:
        og.imageUrl === "/opengraph-image"
          ? [
              {
                url: "/opengraph-image",
                width: 1200,
                height: 630,
                alt: og.imageAlt,
              },
            ]
          : [{ url: og.imageUrl, alt: og.imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: og.title,
      description: og.description,
      ...(profile.socialLinks?.twitter ? { creator: `@${profile.socialLinks.twitter.split("/").pop()}` } : {}),
      images: [og.imageUrl],
    },
    // Token verifikasi Google Search Console & Bing Webmaster (msvalidate.01).
    verification,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export interface FaqItem {
  question: string;
  answer: string;
}

/**
 * Ekstraksi pertanyaan dan jawaban FAQ dari teks markdown.
 * Mencari bagian `## Pertanyaan Umum...` atau `## Frequently Asked Questions...`
 * dan mengambil setiap sub-judul `### ` beserta paragraf jawabannya.
 */
export function extractFaqFromContent(text?: string | null): FaqItem[] {
  if (!text) return [];
  const faqSectionMatch = text.split(/^##\s+(?:Pertanyaan Umum|Frequently Asked Questions)[^\n]*/m);
  if (faqSectionMatch.length < 2) return [];

  // Berhenti pada heading H2 berikutnya (mis. "## Kesimpulan") agar tidak ikut masuk ke jawaban FAQ terakhir
  const faqBody = faqSectionMatch[1].split(/^##\s+/m)[0];
  const qBlocks = faqBody.split(/^###\s+/m).filter(Boolean);
  const results: FaqItem[] = [];

  for (const block of qBlocks) {
    const lines = block.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length >= 2) {
      const question = lines[0].replace(/^>\s+/, "").trim();
      const answer = lines
        .slice(1)
        .join(" ")
        .replace(/```[\s\S]*?```/g, "")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .trim();
      if (question && answer) {
        results.push({ question, answer });
      }
    }
  }

  return results;
}

/**
 * Bangun Schema.org FAQPage dari daftar FAQ items.
 */
export function buildFaqPageSchema(faqItems: FaqItem[]) {
  if (!faqItems || faqItems.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}


