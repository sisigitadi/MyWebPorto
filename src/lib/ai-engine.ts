// Client-side Machine Learning / NLP Inference Engine for MyWebPorto
// Powers both CRT Terminal (Terminal.bat) and the interactive AI Bot (Sigit_Bot.ai)
import { annotateRupiahPrices, formatRupiahWithWords } from "./price-words";

export interface AIMessage {
  id: string;
  sender: "user" | "bot" | "system";
  text: string;
  timestamp: string;
}

export interface AIIntentMatch {
  intent: string;
  confidence: number;
  responseId: string;
  responseEn: string;
}

/**
 * Konteks live yang dipakai engine untuk merangkai jawaban.
 *
 * SEBELUMNYA engine punya `KNOWLEDGE_BASE` statik (nama, role, stack, daftar
 * proyek, email "x@sigitadi.id") yang ditulis tangan di sini — jadi jawaban
 * bot bisa bertentangan dengan data yang sebenarnya diatur admin di DB
 * (mis. email diubah di admin → bot masih menyebut yang lama). Context ini
 * diisi oleh pemanggil: terminal dari props SSR, `askSigitBot` dari DB —
 * sama seperti jalur cloud sudah lakukan via `LiveContext` di ai-provider.
 */
export interface EngineArticle {
  title: string;
  titleEn?: string | null;
  slug?: string | null;
  summary?: string | null;
  summaryEn?: string | null;
  tags?: string[];
  /** Tanggal terbit (publishAt || createdAt), ISO string bila ada. */
  date?: string | null;
}

export interface EngineContext {
  ownerName: string;
  headline: string;
  headlineEn?: string | null;
  bio: string;
  bioEn?: string | null;
  location?: string | null;
  email?: string | null;
  phone?: string | null;
  availableForHire?: boolean;
  skills: string[];
  services: string[];
  servicesEn?: string[];
  projects: { title: string; titleEn?: string | null; slug?: string | null }[];
  articles: EngineArticle[];
  products?: { title: string; titleEn?: string | null; priceIdr?: number; priceUsd?: number; slug?: string | null }[];
  certificates?: {
    title: string;
    titleEn?: string | null;
    category: string;
    role?: string | null;
    issuer: string;
    issuedDate: string;
    topic?: string | null;
  }[];
  testimonials?: { clientName: string; clientRole?: string | null; content: string; rating?: number }[];
  bankAccounts?: { bankName: string; accountNumber: string; accountHolder: string }[];
  socialLinks?: {
    github?: string | null;
    linkedin?: string | null;
    portfolio?: string | null;
    instagram?: string | null;
    twitter?: string | null;
    telegram?: string | null;
  };
}

/** Potong teks panjang (bio) di batas kata agar jawaban bot tidak meledak. */
function clampText(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return `${(space > 40 ? cut.slice(0, space) : cut).trim()}…`;
}

/** Judul terjemahan bila admin mengisi varian EN, jika tidak pakai fallback bersih (bukan teks ID mentah). */
function localized(ctx: EngineContext, lang: "id" | "en"): { name: string; headline: string; bio: string } {
  const defaultBioEn =
    "Building high-performance web applications, secure digital systems, and modern AI-driven solutions.";
  return {
    name: ctx.ownerName,
    headline: lang === "en" ? ctx.headlineEn?.trim() || ctx.headline : ctx.headline,
    bio: lang === "en" ? ctx.bioEn?.trim() || defaultBioEn : ctx.bio,
  };
}

function getServicesList(ctx: EngineContext, lang: "id" | "en"): string[] {
  if (lang === "en" && ctx.servicesEn && ctx.servicesEn.length > 0) {
    return ctx.servicesEn;
  }
  return ctx.services;
}

function getProjectsList(ctx: EngineContext, lang: "id" | "en"): { title: string; slug?: string | null }[] {
  return ctx.projects.map((p) => ({
    title: lang === "en" ? p.titleEn?.trim() || p.title : p.title,
    slug: p.slug,
  }));
}

/**
 * Retrieval artikel deterministik (lokal, tanpa cloud/API key).
 *
 * Sebelumnya engine tidak punya intent artikel sama sekali dan konteks hanya
 * membawa judul+slug, jadi "artikel apa saja yang ada?" jatuh ke redirect
 * generik / eskalasi cloud yang juga hanya tahu judul. Sekarang konteks
 * membawa summary/tags/date dan pertanyaan artikel dijawab langsung dari
 * katalog yang tampil: daftar/terbaru, pencarian topik, dan ringkasan
 * artikel tertentu — tidak pernah mengarang isi di luar katalog.
 */
function articleTitle(a: EngineArticle, lang: "id" | "en"): string {
  return lang === "en" ? a.titleEn?.trim() || a.title : a.title;
}

function articleSummary(a: EngineArticle, lang: "id" | "en"): string {
  const raw = lang === "en" ? a.summaryEn?.trim() || a.summary : a.summary?.trim() || a.summaryEn;
  return raw ? clampText(raw, 400) : "";
}

function articleUrl(a: EngineArticle): string {
  return a.slug ? `https://sigitadi.id/artikel/${a.slug}` : "https://sigitadi.id/#artikel";
}

function articleDateLabel(a: EngineArticle): string {
  if (!a.date) return "";
  const t = Date.parse(a.date);
  return Number.isNaN(t) ? "" : new Date(t).toISOString().slice(0, 10);
}

/** Artikel terurut paling baru dulu (tanggal terbit); tanpa tanggal tetap di belakang sesuai urutan katalog. */
function sortedArticles(ctx: EngineContext): EngineArticle[] {
  return ctx.articles
    .map((a, i) => ({ a, i, t: a.date ? Date.parse(a.date) : NaN }))
    .sort((x, y) => {
      const xt = Number.isNaN(x.t) ? -Infinity : x.t;
      const yt = Number.isNaN(y.t) ? -Infinity : y.t;
      return yt - xt || x.i - y.i;
    })
    .map((x) => x.a);
}

function formatArticleLine(a: EngineArticle, lang: "id" | "en", index: number, summaryMax = 160): string {
  const date = articleDateLabel(a);
  const summary = articleSummary(a, lang);
  const head = `${index + 1}. ${articleTitle(a, lang)}${date ? ` (${date})` : ""}`;
  return summary ? `${head}\n   ${clampText(summary, summaryMax)}\n   ${articleUrl(a)}` : `${head}\n   ${articleUrl(a)}`;
}

function articleListText(ctx: EngineContext, lang: "id" | "en", latest: boolean): string {
  const all = sortedArticles(ctx);
  if (all.length === 0) {
    return lang === "en"
      ? "No articles are published in the catalog I can see right now. The article section is at https://sigitadi.id/#artikel"
      : "Belum ada artikel yang tampil di katalog saya saat ini. Bagian artikelnya ada di https://sigitadi.id/#artikel";
  }
  const lines = all.slice(0, 5).map((a, i) => formatArticleLine(a, lang, i)).join("\n");
  if (lang === "en") {
    const head = latest
      ? `Latest articles on this portfolio (${all.length} published in total):`
      : `There are ${all.length} published articles on this portfolio. Here are the 5 most recent:`;
    return `${head}\n${lines}\n\nFull list: https://sigitadi.id/#artikel`;
  }
  const head = latest
    ? `Artikel terbaru di portofolio ini (total ${all.length} artikel yang tampil):`
    : `Ada ${all.length} artikel yang tampil di portofolio ini. Ini 5 yang paling baru:`;
  return `${head}\n${lines}\n\nDaftar lengkap: https://sigitadi.id/#artikel`;
}

const ARTICLE_TOPIC_STOP = new Set([
  "artikel", "article", "articles", "blog", "tulisan", "postingan", "apa", "saja", "yang", "ada",
  "daftar", "list", "semua", "terbaru", "terakhir", "paling", "baru", "tentang", "soal", "mengenai",
  "isi", "isinya", "ringkas", "ringkasan", "jelaskan", "detail", "bahas", "membahas", "tolong",
  "cari", "carikan", "tampilkan", "lihat", "baca", "link", "tautan", "url", "di", "ke", "dari",
  "untuk", "dengan", "dan", "atau", "ini", "itu", "sigit", "portofolio", "portfolio", "situs",
  "saya", "kamu", "anda", "mau", "ingin", "tahu", "bisa", "dong", "ya", "nih", "cek", "kasih",
  "beri", "berikan", "sebutkan", "judulnya", "what", "are", "is", "there", "any", "the", "of",
  "on", "about", "latest", "newest", "recent", "most", "show", "me", "please", "summary",
  "summarize", "explain", "content", "for", "in", "to", "and", "or", "your", "have", "has",
  "do", "does", "give", "tell", "available", "tersedia", "published", "tampil", "ditampilkan", "written", "judul",
]);

function articleTopicTokens(input: string): string[] {
  return [...new Set(normalizeScopeText(input).split(" ").filter((t) => t.length >= 2 && !ARTICLE_TOPIC_STOP.has(t)))];
}

function rankArticles(topic: string[], ctx: EngineContext): { article: EngineArticle; score: number }[] {
  const scored: { article: EngineArticle; score: number; t: number }[] = [];
  for (const a of ctx.articles) {
    const titleTokens = new Set(normalizeScopeText(`${a.title} ${a.titleEn || ""}`).split(" ").filter(Boolean));
    const tagTokens = new Set(normalizeScopeText((a.tags || []).join(" ")).split(" ").filter(Boolean));
    const slugTokens = new Set(normalizeScopeText(a.slug || "").split(" ").filter(Boolean));
    const summaryTokens = new Set(normalizeScopeText(`${a.summary || ""} ${a.summaryEn || ""}`).split(" ").filter(Boolean));
    let score = 0;
    for (const token of topic) {
      if (titleTokens.has(token)) score += 3;
      else if (tagTokens.has(token) || slugTokens.has(token)) score += 2;
      else if (summaryTokens.has(token)) score += 1;
      else if (token.length >= 5) {
        // Typo satu-dua huruf pada kata judul/tag tetap dikenali (mis. wazuhh).
        for (const cand of [...titleTokens, ...tagTokens]) {
          if (cand.length >= 5 && editDistance(token, cand) <= (cand.length >= 8 ? 2 : 1)) { score += 1.5; break; }
        }
      }
    }
    if (score >= 2 || (topic.length === 1 && score >= 1)) {
      const t = a.date ? Date.parse(a.date) : NaN;
      scored.push({ article: a, score, t: Number.isNaN(t) ? -Infinity : t });
    }
  }
  return scored.sort((x, y) => y.score - x.score || y.t - x.t).map(({ article, score }) => ({ article, score }));
}

function articleDetailText(a: EngineArticle, lang: "id" | "en", prefix = ""): string {
  const date = articleDateLabel(a);
  const tags = (a.tags || []).filter(Boolean).join(", ");
  const meta = [
    date ? (lang === "en" ? `Published: ${date}` : `Terbit: ${date}`) : "",
    tags ? `Tag: ${tags}` : "",
  ].filter(Boolean).join(" • ");
  const summary = articleSummary(a, lang);
  const body = summary || (lang === "en"
    ? "Its summary is not listed in the catalog I can see, so I will not improvise the contents."
    : "Ringkasannya belum tercantum di katalog yang saya baca, jadi saya tidak akan mengarang isinya.");
  const readLabel = lang === "en" ? "Read in full" : "Baca lengkap";
  return `${prefix}“${articleTitle(a, lang)}”${meta ? `\n${meta}` : ""}\n${body}\n\n${readLabel}: ${articleUrl(a)}`;
}

/**
 * Jawaban artikel deterministik; null bila pertanyaan bukan soal artikel
 * (atau typo mengarah ke item non-artikel, biar jalur fuzzy yang menangani).
 */
function articleAnswer(
  input: string,
  ctx: EngineContext,
  lang: "id" | "en"
): { text: string; intent: string; confidence: number } | null {
  if (!/\b(artikel|articles?|blog|tulisan|postingan)\b/i.test(input)) return null;
  const topic = articleTopicTokens(input);
  const wantsLatest = /\b(terbaru|terakhir|paling baru|latest|newest|most recent|recent)\b/i.test(input);
  if (topic.length === 0) {
    return { text: articleListText(ctx, lang, wantsLatest), intent: "articles_blog", confidence: 1 };
  }
  const ranked = rankArticles(topic, ctx);
  if (ranked.length === 0) {
    const fuzzy = fuzzyCatalogEntry(input, ctx);
    if (fuzzy && !fuzzy.entry.path.startsWith("/artikel/")) return null;
    if (fuzzy) {
      const slug = fuzzy.entry.path.replace("/artikel/", "");
      const found = ctx.articles.find((a) => a.slug === slug);
      if (found) {
        const prefix = lang === "en" ? `Did you mean this article?\n` : `Maksudnya artikel ini?\n`;
        return { text: articleDetailText(found, lang, prefix), intent: "article_detail", confidence: 0.9 };
      }
    }
    return {
      text: lang === "en"
        ? "I checked the published article catalog and none of them matches that topic, so I will not invent one. The articles that do exist are listed at https://sigitadi.id/#artikel"
        : "Saya cek katalog artikel yang tampil, belum ada artikel yang cocok dengan topik itu — jadi saya tidak akan mengarang isinya. Artikel yang memang ada bisa dilihat di https://sigitadi.id/#artikel",
      intent: "articles_blog",
      confidence: 0.9,
    };
  }
  const wantsDetail = /\b(isi|isinya|ringkas|ringkasan|jelaskan|detail|bahas|summary|summarize|explain|content)\b/i.test(input);
  if (wantsDetail) {
    return { text: articleDetailText(ranked[0].article, lang), intent: "article_detail", confidence: 1 };
  }
  const lines = ranked.slice(0, 3).map((r, i) => formatArticleLine(r.article, lang, i, 200)).join("\n");
  return {
    text: lang === "en"
      ? `Closest matching article${ranked.length > 1 ? "s" : ""} on this portfolio:\n${lines}`
      : `Artikel yang paling dekat dengan topik itu di portofolio ini:\n${lines}`,
    intent: "articles_blog",
    confidence: 1,
  };
}

/** Rangkai daftar kontak hanya dari field yang benar-benar terisi. */
function contactBullets(ctx: EngineContext, lang: "id" | "en"): string[] {
  const labels =
    lang === "en"
      ? {
          email: "Direct Email",
          wa: "WhatsApp",
          gh: "GitHub",
          li: "LinkedIn",
          port: "Portfolio",
          mailer: "Instant Mailer: open the Contact window (Sigit_Mailer.exe)",
        }
      : {
          email: "Email Langsung",
          wa: "WhatsApp",
          gh: "GitHub",
          li: "LinkedIn",
          port: "Portfolio Resmi",
          mailer: "Form Mailer: gunakan jendela Kontak (Sigit_Mailer.exe)",
        };
  const lines: string[] = [];
  if (ctx.email) lines.push(`• ${labels.email}: ${ctx.email}`);
  if (ctx.phone) lines.push(`• ${labels.wa}: ${ctx.phone}`);
  if (ctx.socialLinks?.github) lines.push(`• ${labels.gh}: ${ctx.socialLinks.github}`);
  if (ctx.socialLinks?.linkedin) lines.push(`• ${labels.li}: ${ctx.socialLinks.linkedin}`);
  if (ctx.socialLinks?.portfolio) lines.push(`• ${labels.port}: ${ctx.socialLinks.portfolio}`);
  lines.push(`• ${labels.mailer}`);
  return lines;
}

// Intent taxonomy with semantic keywords and pattern weights.
// `build` merangkai jawaban dari EngineContext agar selalu sinkron dengan data admin.
interface IntentDef {
  intent: string;
  keywords: string[];
  patterns: RegExp[];
  build: (ctx: EngineContext, lang: "id" | "en") => string[];
}

const INTENTS: IntentDef[] = [
  {
    intent: "greeting",
    keywords: ["halo", "hai", "hello", "hi", "hey", "pagi", "siang", "sore", "malam", "assalamualaikum", "ping", "greetings"],
    // \b wajib: tanpa itu alternatif "p" cocok dengan SEMUA input yang dimulai
    // huruf p ("proyek", "python", "postgres", "php" ...) dan dikenali sebagai
    // sapaan. Sebelumnya "proyek apa saja..." → intent greeting.
    patterns: [
      /^(halo|hai|hi|hey|hello|p|ping|greetings)\b/i,
      /selamat (pagi|siang|sore|malam)/i,
      /good (morning|afternoon|evening|day)/i,
      /hey there/i,
    ],
    build: (ctx, lang) => {
      const { name, headline } = localized(ctx, lang);
      return lang === "en"
        ? [
            `Greetings! I'm SigitOS Neural Engine v2.6. Ask me about ${name}'s profile, services, projects, articles, or store — I stick to what is published on this portfolio.`,
            `Hello there! My machine learning model is ready to answer questions about this portfolio (${headline}), engineering capabilities, or project collaborations. Feel free to ask!`,
            `System online! I am the MyWebPorto AI assistant. Ask me about ${name}'s expertise, projects, services, articles, or store.`,
          ]
        : [
            `Halo! Saya SigitOS Neural Engine v2.6. Penasaran seputar profil, keahlian, proyek, atau mau kerja sama dengan ${name}? Santai saja, tanyakan seputar isi portofolio ini!`,
            `Salam kenal! Model machine learning saya siap menjawab pertanyaan mengenai portofolio (${headline}), teknologi yang dipakai, atau kolaborasi proyek. Anti-halu dan selalu fokus ke fakta!`,
            `Sistem online! Saya asisten pintar MyWebPorto. Mau lihat pengalaman, proyek, artikel, toko, atau layanan ${name}? Saya bantu arahkan.`,
          ];
    },
  },
  {
    intent: "profile_bio",
    keywords: ["siapa", "profil", "tentang", "sigit", "adi", "bio", "latar", "belakang", "who", "about", "author", "creator", "developer", "yourself", "profile"],
    patterns: [
      /siapa (itu )?sigit/i,
      /tentang sigit/i,
      /who is (sigit|the author|the developer)/i,
      /about (the )?(developer|author|yourself)/i,
      /who are you/i,
      /tell me about (yourself|sigit)/i,
    ],
    build: (ctx, lang) => {
      const { name, headline, bio } = localized(ctx, lang);
      const skillsHint = ctx.skills.slice(0, 4).join(", ");
      const availability =
        ctx.availableForHire === false
          ? lang === "en"
            ? "Currently focused on ongoing engagements, but open to discuss future collaborations."
            : "Saat ini sedang fokus pada proyek yang berjalan, namun terbuka untuk diskusi kolaborasi mendatang."
          : lang === "en"
            ? "Open to freelance and full-time inquiries."
            : "Terbuka untuk kerja sama freelance maupun full-time.";
      if (lang === "en") {
        return [
          `${name} — ${headline}. ${clampText(bio, 220)}${skillsHint ? ` Core stack: ${skillsHint}.` : ""} `,
          `${name} is the software engineer behind this portfolio, blending nostalgic 90s OS charm with modern high-performance web engineering. ${availability}${
            ctx.location ? ` Based in ${ctx.location}.` : ""
          }`,
        ];
      }
      return [
        `${name} — ${headline}. ${clampText(bio, 220)}${skillsHint ? ` Stack inti: ${skillsHint}.` : ""} Selalu fokus merakit sistem yang tangguh dan minim drama.`,
        `${name} adalah software engineer di balik portfolio ini, menggabungkan estetika sistem operasi retro dengan standar web modern yang ngebut. ${availability}${
          ctx.location ? ` Berdomisili di ${ctx.location}.` : ""
        }`,
      ];
    },
  },
  {
    intent: "skills_stack",
    keywords: ["skill", "skills", "keahlian", "teknologi", "stack", "tech", "bahasa", "framework", "nextjs", "react", "typescript", "python", "postgres", "database", "capabilities", "tools"],
    patterns: [
      /(keahlian|skill|tech stack|teknologi|bahasa pemrograman)/i,
      /what (technologies|tech|stack|skills|tools)/i,
      /what are your (skills|capabilities)/i,
    ],
    build: (ctx, lang) => {
      const { name } = localized(ctx, lang);
      const skills = ctx.skills.slice(0, 10);
      if (skills.length === 0) {
        return lang === "en"
          ? [`The skill list for ${name} is being updated. Try asking about "projects", "services", or "contact" in the meantime!`]
          : [`Daftar keahlian ${name} sedang diperbarui. Sementara itu, tanyakan tentang "proyek", "layanan", atau "kontak"!`];
      }
      const bullets = skills.map((s) => `• ${s}`).join("\n");
      return lang === "en"
        ? [
            `Core technical stack of ${name}:\n${bullets}\n\nType 'skills' again or open Profile.exe for the full toolkit. `,
            `Featured stack: ${skills.slice(0, 6).join(", ")}. ${name} also works with the tools listed in this portfolio.`,
          ]
        : [
            `Teknologi inti andalan ${name}:\n${bullets}\n\nKetik 'keahlian' lagi atau buka Profil.exe untuk daftar lengkap. Dibangun untuk performa kencang tanpa lag!`,
            `Stack unggulan: ${skills.slice(0, 6).join(", ")}. ${name} juga memakai tools yang tercantum di portofolio ini.`,
          ];
    },
  },
  {
    intent: "projects",
    keywords: ["proyek", "project", "projects", "portofolio", "portfolio", "karya", "aplikasi", "showcase", "built", "work", "works"],
    patterns: [
      /(daftar|lihat|rekomendasi)? proyek/i,
      /what projects/i,
      /show me (your )?projects/i,
      /what have you built/i,
      /show portfolio/i,
    ],
    build: (ctx, lang) => {
      const { name } = localized(ctx, lang);
      const list = getProjectsList(ctx, lang).slice(0, 5);
      if (list.length === 0) {
        return lang === "en"
          ? [`No projects are published yet — the catalog is being curated. Ask me about "skills" or "services" instead!`]
          : [`Belum ada proyek yang dipublikasikan — katalog sedang disusun. Tanyakan tentang "keahlian" atau "layanan" saya!`];
      }
      const numbered = list.map((p, i) => `${i + 1}. ${p.title}`).join("\n");
      return lang === "en"
        ? [
            `Selected works by ${name}:\n${numbered}\n\nType 'projects' or click Projects.exe on the taskbar to inspect the full catalog! `,
          ]
        : [
            `Beberapa karya pilihan ${name}:\n${numbered}\n\nKetik 'proyek' di terminal atau klik Proyek.exe di taskbar untuk melihat katalog lengkap! `,
          ];
    },
  },
  {
    intent: "certificates",
    keywords: [
      "sertifikat",
      "sertifikasi",
      "narasumber",
      "pembicara",
      "speaker",
      "kompetensi",
      "bnsp",
      "lisensi",
      "kredensial",
      "certificate",
      "certificates",
      "certification",
      "credentials",
      "juri",
      "award",
    ],
    patterns: [
      /(daftar|lihat|punya)? sertifikat/i,
      /(pengalaman|sertifikat) (narasumber|pembicara|kompetensi)/i,
      /(what|show|any) certificates?/i,
      /speaking (experience|credentials)/i,
    ],
    build: (ctx, lang) => {
      const { name } = localized(ctx, lang);
      const list = (ctx.certificates || []).slice(0, 6);
      if (list.length === 0) {
        return lang === "en"
          ? [`No certificates are published yet. You can check Profile.exe or Projects.exe to see ${name}'s engineering track record.`]
          : [`Belum ada sertifikat yang dipublikasikan. Anda dapat memeriksa Profil.exe atau Proyek.exe untuk melihat rekam jejak karya ${name}.`];
      }
      const lines = list.map((c, i) => {
        const title = lang === "en" ? c.titleEn?.trim() || c.title : c.title;
        const rolePart = c.role ? ` (${c.role})` : "";
        return `${i + 1}. ${title}${rolePart} - ${c.issuer} (${c.issuedDate})`;
      });
      return lang === "en"
        ? [
            `Verified certificates and speaking credentials for ${name}:\n${lines.join("\n")}\n\nType 'certs' or open Certificates.exe to inspect details and official verification links.`,
          ]
        : [
            `Sertifikat dan kredensial terverifikasi milik ${name}:\n${lines.join("\n")}\n\nKetik 'certs' atau buka Sertifikat.exe untuk melihat pratinjau piagam dan tautan verifikasi resmi.`,
          ];
    },
  },
  {
    intent: "services_hire",
    keywords: ["layanan", "jasa", "service", "services", "hire", "freelance", "kontrak", "harga", "biaya", "cost", "pricing", "bikin web", "buat web", "offer", "rates"],
    patterns: [
      /(layanan|jasa|sewa|hire|buat web|bikin website|pricing|biaya)/i,
      /(services|hire you|pricing|can you build|what do you offer|what services)/i,
    ],
    build: (ctx, lang) => {
      const { name } = localized(ctx, lang);
      const list = getServicesList(ctx, lang).slice(0, 6);
      const status = ctx.availableForHire
        ? lang === "en"
          ? "Current status: Available for freelance and contract engagements!"
          : "Status saat ini: Tersedia untuk proyek freelance maupun kontrak!"
        : lang === "en"
          ? "Current status: Currently engaged — reach out via the Contact menu to discuss scheduling."
          : "Status saat ini: Sedang berkerja di proyek yang berjalan — hubungi via menu Kontak untuk membicarakan jadwal.";
      const body =
        list.length > 0
          ? list.map((s) => `• ${s}`).join("\n")
          : lang === "en"
            ? "The service catalog is being updated."
            : "Daftar layanan sedang diperbarui.";
      return lang === "en"
        ? [`${name} offers professional engineering services:\n${body}\n\n${status}\nGot an exciting idea or need an extra pair of senior hands? Let's talk!`]
        : [`${name} menyediakan layanan rekayasa perangkat lunak profesional:\n${body}\n\n${status}\nPunya ide menarik atau butuh bantuan teknis? Yuk diskusikan lewat menu Kontak!`];
    },
  },
  {
    intent: "contact_social",
    keywords: ["kontak", "contact", "email", "hubungi", "pesan", "message", "linkedin", "github", "wa", "whatsapp", "telepon", "reach", "touch"],
    patterns: [
      /(cara kontak|hubungi|alamat email|kirim pesan)/i,
      /(how to contact|email address|reach out|get in touch)/i,
    ],
    build: (ctx, lang) => {
      const { name } = localized(ctx, lang);
      const lines = contactBullets(ctx, lang);
      return lang === "en"
        ? [`You can reach ${name} through:\n${lines.join("\n")}`]
        : [`Anda dapat menghubungi ${name} melalui:\n${lines.join("\n")}`];
    },
  },
  {
    intent: "mywebporto_concept",
    keywords: ["mywebporto", "konsep", "os", "retro", "98", "windows", "tema", "desktop", "sound", "suara", "kenapa", "concept", "theme", "design"],
    patterns: [
      /(konsep|kenapa retro|mywebporto|desktop os)/i,
      /(what is mywebporto|why retro|why the retro|concept)/i,
    ],
    build: (_ctx, lang) =>
      lang === "en"
        ? [
            `MyWebPorto Concept: this portfolio presents itself as a retro desktop: profile, services, projects, certificates, articles, store, terminal, and contact live as separate windows/sections.`,
          ]
        : [
            `MyWebPorto menampilkan portofolio ini seperti desktop retro: profil, layanan, proyek, sertifikat, artikel, toko, terminal, dan kontak berada sebagai jendela/bagian tersendiri.`,
          ],
  },
  {
    intent: "ml_ai_features",
    keywords: ["ai", "machine learning", "ml", "bot", "model", "nlp", "llm", "otomasi", "automation", "intelligence", "neural", "assistant"],
    patterns: [
      /(machine learning|ai engine|fitur ai|apakah kamu ai)/i,
      /(are you ai|what model|neural engine|ai model)/i,
    ],
    build: (_ctx, lang) =>
      lang === "en"
        ? [
            `Machine Learning Engine: I answer from the public catalog published on this portfolio. If a detail is not listed here, I will say so and point you to the relevant section instead of guessing.`,
          ]
        : [
            `Saya menjawab dari katalog publik yang tampil di portofolio ini. Kalau detailnya tidak tercantum, saya akan bilang apa adanya dan mengarahkan ke bagian yang relevan, bukan menebak.`,
          ],
  },
  {
    intent: "articles_blog",
    keywords: ["artikel", "articles", "article", "blog", "tulisan", "postingan"],
    patterns: [
      /(artikel|blog|tulisan)/i,
      /(articles|blog posts|what have you written)/i,
    ],
    build: (ctx, lang) => [articleListText(ctx, lang, false)],
  },
  {
    intent: "products_store",
    keywords: ["produk", "toko", "beli", "jual", "store", "product", "shop", "template", "ebook", "harga", "price", "katalog", "order"],
    patterns: [
      /(produk|toko|jual|katalog produk|beli apa|harga produk)/i,
      /(products|store|shop|buy|pricing for product|digital goods)/i,
    ],
    build: (ctx, lang) => {
      const prods = ctx.products || [];
      if (prods.length === 0) {
        return lang === "en"
          ? ["No products are listed in the catalog I can see right now. Please check the Store section for the current list."]
          : ["Belum ada produk yang terbaca di katalog saya saat ini. Silakan cek bagian Toko untuk daftar terbarunya."];
      }
      const list = prods
        .map((p) => {
          const title = lang === "en" && p.titleEn ? p.titleEn : p.title;
          const price = lang === "en" && p.priceUsd ? `$${p.priceUsd}` : p.priceIdr ? formatRupiahWithWords(p.priceIdr) : "Tersedia";
          return `• ${title} — ${price}\n  https://sigitadi.id${p.slug ? `/toko/${p.slug}` : "/toko"}`;
        })
        .join("\n");
      return lang === "en"
        ? [`Featured digital products in Toko.zip:\n${list}\n\nOpen the Store section for each product description and its purchase route.`]
        : [`Produk digital unggulan di Toko.zip:\n${list}\n\nBuka bagian Toko untuk deskripsi tiap produk dan jalur pembeliannya.`];
    },
  },
  {
    intent: "testimonials",
    keywords: ["testimoni", "testimonial", "testimonials", "ulasan", "review", "reviews"],
    patterns: [/(testimoni|ulasan|review)/i],
    build: (ctx, lang) => {
      const items = ctx.testimonials || [];
      if (!items.length) return [lang === "en" ? "No testimonials are published in the catalog I can see right now." : "Belum ada testimoni yang tampil di katalog saya saat ini."];
      const list = items.slice(0, 5).map((t) => `• ${t.clientName}${t.clientRole ? ` (${t.clientRole})` : ""}: ${clampText(t.content, 180)}`).join("\n");
      return [lang === "en" ? `Published testimonials:\n${list}` : `Testimoni yang tampil:\n${list}`];
    },
  },
  {
    intent: "payment_bank",
    keywords: ["rekening", "bank", "transfer", "qris", "bayar", "pembayaran", "payment", "paypal", "wise", "mandiri", "bni", "bsi"],
    patterns: [
      /(rekening|transfer bank|nomor rekening|cara bayar|metode pembayaran|qris)/i,
      /(payment method|bank account|how to pay|paypal|wise transfer)/i,
    ],
    build: (ctx, lang) => {
      const banks = ctx.bankAccounts || [];
      const bankText = banks.length > 0
        ? banks.map((b) => `• Bank ${b.bankName}: *${b.accountNumber}* a.n ${b.accountHolder}`).join("\n")
        : lang === "en"
          ? "• No payment account is listed in the catalog I can see. Check the Store or Contact section."
          : "• Belum ada rekening yang terbaca di katalog saya. Cek bagian Toko atau Kontak.";
      return lang === "en"
        ? [`Payment information published on this portfolio:\n${bankText}`]
        : [`Informasi pembayaran yang tampil di portofolio ini:\n${bankText}`];
    },
  },
  {
    intent: "order_tracking",
    keywords: ["lacak", "status", "pesanan", "order", "invoice", "resi", "track", "tracking", "cek status"],
    patterns: [
      /(lacak pesanan|status pesanan|cek invoice|cek pesanan|lacak status)/i,
      /(track order|order status|check invoice|track my order)/i,
    ],
    build: (_ctx, lang) =>
      lang === "en"
        ? [
            "To track your order status, please provide your invoice number (e.g. INV-13102026-4F9K2A or INV-13102026-0001). You can also click 'Track Order' in the Toko.zip store section or visit /order/INV-XXXXXXXX-XXXXXX directly.",
          ]
        : [
            "Untuk melacak status pesanan Anda, cukup ketikkan nomor invoice Anda di sini (contoh: INV-13102026-4F9K2A atau INV-13102026-0001). Anda juga bisa menggunakan tombol 'Lacak Pesanan' pada jendela Toko.zip atau mengakses langsung tautan /order/INV-XXXXXXXX-XXXXXX.",
          ],
  },
];

// Tokenizer & word cleaner
function tokenize(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1);
}

// Compute cosine-like lexical overlap similarity
function scoreIntent(tokens: string[], rawInput: string, def: IntentDef): number {
  let score = 0;

  // Regex pattern matching (highest weight)
  for (const pat of def.patterns) {
    if (pat.test(rawInput)) {
      score += 3.5;
    }
  }

  // Keyword token matching
  for (const token of tokens) {
    if (def.keywords.includes(token)) {
      score += 1.0;
    } else {
      // Fuzzy substring matching for Indonesian inflections (e.g. "berkontak", "keahliannya")
      for (const kw of def.keywords) {
        if (kw.length >= 4 && token.length >= 4 && (token.includes(kw) || kw.includes(token))) {
          score += 0.5;
          break;
        }
      }
    }
  }

  return score;
}


const PORTFOLIO_SCOPE_PATTERNS: RegExp[] = [
  /^(halo|hai|hi|hey|hello|ping|greetings|assalamualaikum)\b/i,
  /\b(selamat (pagi|siang|sore|malam)|good (morning|afternoon|evening|day)|terima kasih|makasih|thank you|thanks)\b/i,
  /\b(sigit|sigitadi|mywebporto|sigit_bot|retrobot|portofolio|portfolio|website ini|situs ini|this website|this site)\b/i,
  /\b(profil|profile|pengalaman|experience|keahlian(?:mu|nya)?|skills?|tech stack|layanan|jasa|services?|proyek|projects?|karya|artikel|articles?|blog|sertifikat|certificates?|testimoni|testimonials?|ulasan|reviews?|narasumber|speaker|toko|store|produk digital|digital products?|kontak|menghubungi(?:mu|nya)?|contact|email|whatsapp|github|linkedin|cv|(?:di)?hire|freelance|kolaborasi|collaborat\w*|invoice|pesanan|order tracking|lacak|pembayaran|payment|rekening|qris)\b/i,
  /\b(butuh|perlu|mau|ingin|bisa|tolong|bantu|konsultasi|need|want|looking for|can you|help me)\b.{0,60}\b(website|web app|aplikasi|chatbot|audit keamanan|security audit|wazuh|siem|prompt engineering|evaluasi llm|llm evaluation|seo|otomasi|automation|pelatihan|training|narasumber)\b/i,
  /\b(website|web app|aplikasi|chatbot|audit keamanan|security audit|wazuh|siem|prompt engineering|evaluasi llm|llm evaluation|seo|otomasi|automation|pelatihan|training|narasumber)\b.{0,60}\b(butuh|perlu|mau|ingin|bisa|jasa|layanan|harga|biaya|konsultasi|need|want|price|cost|service)\b/i,
  /\b(siapa kamu|who are you|ai model|neural engine|model ai|fitur ai|kamu bisa apa|what can you do|menu|bantuan|help)\b/i,
];

function normalizeScopeText(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

interface CatalogEntry { label: string; path: string; tokens: Set<string>; detail?: string; detailIsPrice?: boolean }

function catalogEntries(ctx: EngineContext): CatalogEntry[] {
  const stop = new Set(["dan","yang","untuk","dengan","dari","pada","the","and","for","with","from","cara","ai"]);
  const make = (label: string, path: string, detail?: string, detailIsPrice?: boolean): CatalogEntry => ({
    label,
    path,
    tokens: new Set(normalizeScopeText(label).split(" ").filter((t) => t.length >= 4 && !stop.has(t))),
    detail,
    detailIsPrice,
  });
  return [
    ...ctx.skills.map((x) => make(x, "/#profil")),
    ...ctx.services.map((x) => make(x, "/#layanan")),
    ...(ctx.servicesEn || []).map((x) => make(x, "/#layanan")),
    ...ctx.projects.map((x) => make(x.title, x.slug ? `/proyek/${x.slug}` : "/#proyek")),
    ...ctx.articles.flatMap((x) => {
      const path = x.slug ? `/artikel/${x.slug}` : "/#artikel";
      const entries = [make(x.title, path, x.summary?.trim() || undefined)];
      if (x.titleEn?.trim() && x.titleEn.trim() !== x.title) {
        entries.push(make(x.titleEn, path, x.summaryEn?.trim() || x.summary?.trim() || undefined));
      }
      return entries;
    }),
    ...(ctx.products || []).map((x) => make(x.title, x.slug ? `/toko/${x.slug}` : "/#toko", x.priceIdr ? formatRupiahWithWords(x.priceIdr) : undefined, true)),
    ...(ctx.certificates || []).map((x) => make(x.title, "/#sertifikat")),
    ...(ctx.testimonials || []).map((x) => make(x.clientName, "/#testimoni")),
  ].filter((x) => x.label.trim());
}

function editDistance(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    dp[i][j] = Math.min(dp[i-1][j] + 1, dp[i][j-1] + 1, dp[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1));
  }
  return dp[a.length][b.length];
}

export function fuzzyCatalogEntry(input: string, ctx: EngineContext): { entry: CatalogEntry; typed: string } | null {
  const words = normalizeScopeText(input).split(" ").filter((w) => w.length >= 4);
  const common = new Set(["berapa","harga","produk","layanan","artikel","proyek","sertifikat","testimoni","tolong","maksud","tentang","website","kontak","profil","jelaskan","contoh","dengan","untuk","yang","dari","hooks","react","kode","cara","apa","saja","tersedia","terbaru","dijual","toko","store","please","explain","example","what","which","latest","available"]);
  let best: { entry: CatalogEntry; typed: string; score: number } | null = null;
  for (const entry of catalogEntries(ctx)) {
    const labelNorm = normalizeScopeText(entry.label);
    if (normalizeScopeText(input).includes(labelNorm)) continue;
    for (const word of words) {
      if (common.has(word)) continue;
      for (const token of entry.tokens) {
        if (word === token) continue;
        const dist = editDistance(word, token);
        const allowed = token.length >= 8 ? 2 : 1;
        const prefix = word.length >= 5 && (token.startsWith(word) || word.startsWith(token));
        if (dist <= allowed || prefix) {
          const score = dist - (prefix ? 0.5 : 0);
          if (!best || score < best.score) best = { entry, typed: word, score };
        }
      }
      // Nama brand satu kata yang digabung, mis. visulads -> VisualAds AI.
      const compact = labelNorm.replace(/ /g, "");
      if (compact.length >= 5 && word.length >= 5 && editDistance(word, compact) <= 2) {
        const score = editDistance(word, compact);
        if (!best || score < best.score) best = { entry, typed: word, score };
      }
    }
  }
  return best ? { entry: best.entry, typed: best.typed } : null;
}

function matchedCatalogEntry(input: string, ctx: EngineContext): CatalogEntry | null {
  const normalized = ` ${normalizeScopeText(input)} `;
  let best: CatalogEntry | null = null;
  let bestHits = 0;
  for (const entry of catalogEntries(ctx)) {
    if (normalized.includes(` ${normalizeScopeText(entry.label)} `)) return entry;
    const hits = [...entry.tokens].filter((t) => normalized.includes(` ${t} `)).length;
    if (hits > bestHits) { best = entry; bestHits = hits; }
  }
  return bestHits >= 2 ? best : null;
}

/** True hanya untuk isi/tujuan portofolio; teknologi umum tanpa kaitan katalog tetap di luar scope. */
export function isPortfolioQuestion(input: string, ctx: EngineContext): boolean {
  const text = input.trim();
  if (PORTFOLIO_SCOPE_PATTERNS.some((p) => p.test(text))) return true;
  const entry = matchedCatalogEntry(text, ctx);
  if (/\b(berapa|harga|price|cost)\b/i.test(text) && entry) return true;
  if (fuzzyCatalogEntry(text, ctx)) return true;
  if (!entry) return false;
  // Judul katalog persis adalah pertanyaan tentang isi web ini.
  return normalizeScopeText(text).includes(normalizeScopeText(entry.label));
}

export function portfolioScopeRedirect(input: string, ctx: EngineContext, lang: "id" | "en"): string {
  const entry = matchedCatalogEntry(input, ctx);
  const hint = entry
    ? lang === "en"
      ? ` The closest thing published here is “${entry.label}” (${entry.path}).`
      : ` Yang paling dekat di web ini: “${entry.label}” (${entry.path}).`
    : "";
  return lang === "en"
    ? `That one lives outside this portfolio, so I won't improvise an answer.${hint} Ask me about the profile, services, projects, articles, store, or contact instead.`
    : `Yang itu di luar portofolio ini, jadi saya tidak akan mengarang jawaban.${hint} Tanyakan profil, layanan, proyek, artikel, toko, atau kontak saja — di situ saya bisa bantu dengan data yang benar-benar tampil.`;
}

// Detect language of the query based on lexical tokens and characteristic patterns
export function detectLanguage(text: string, defaultLang: "id" | "en" = "id"): "id" | "en" {
  const lower = text.toLowerCase().trim();
  if (!lower) return defaultLang;

  // Pola awalan / frase khas
  const enPhrases = [
    /\b(who is|what is|what are|how to|how do|can you|tell me|show me|list of|good morning|good afternoon|good evening|thank you|thanks a lot)\b/,
    /\b(built|framework|capabilities|yourself|stack|projects|skills|services)\b/,
  ];
  const idPhrases = [
    /\b(siapa|siapakah|apa saja|apakah|bagaimana|gimana|kenapa|mengapa|bisa kah|tolong|selamat pagi|selamat siang|selamat sore|selamat malam|terima kasih|makasih banyak)\b/,
    /\b(keahlian|layanan|proyek|karya|hubungi|kontak|tentang)\b/,
  ];

  let enScore = 0;
  let idScore = 0;

  for (const pat of enPhrases) {
    if (pat.test(lower)) enScore += 2;
  }
  for (const pat of idPhrases) {
    if (pat.test(lower)) idScore += 2;
  }

  // Token level matching
  const tokens = lower.replace(/[^\w\s]/g, " ").split(/\s+/).filter((w) => w.length > 0);
  const idWordSet = new Set([
    "saya", "aku", "kamu", "anda", "dia", "mereka", "kita", "bisa", "dapat", "apa", "apakah",
    "siapa", "siapakah", "bagaimana", "gimana", "kenapa", "mengapa", "proyek", "keahlian",
    "layanan", "terima", "kasih", "makasih", "tolong", "bantu", "halo", "hai", "selamat",
    "pagi", "siang", "sore", "malam", "tentang", "hubungi", "kontak", "jasa", "biaya",
    "harga", "buat", "bikin", "ngapain", "karya", "kerja", "kerjaan", "ada", "ngobrol",
    "dong", "saja", "nih", "ya", "yuk", "ini", "itu", "dan", "atau", "dari", "ke", "di",
  ]);
  const enWordSet = new Set([
    "i", "me", "my", "myself", "you", "your", "yours", "yourself", "he", "she", "it", "they", "we",
    "what", "who", "whom", "whose", "how", "why", "when", "where", "can", "could", "would",
    "will", "is", "are", "am", "was", "were", "do", "does", "did", "tell", "show", "give",
    "list", "skills", "skill", "projects", "project", "services", "service", "contact",
    "about", "hi", "hello", "hey", "greetings", "good", "morning", "afternoon", "evening",
    "thanks", "thank", "please", "hire", "built", "pricing", "cost", "work", "works",
    "help", "the", "a", "an", "this", "that", "and", "or", "from", "to", "in", "on", "at",
  ]);

  for (const t of tokens) {
    if (idWordSet.has(t)) idScore += 1;
    if (enWordSet.has(t)) enScore += 1;
  }

  if (enScore > idScore) return "en";
  if (idScore > enScore) return "id";
  return defaultLang;
}

export function portfolioLinkForQuery(input: string, ctx: EngineContext, intent = ""): string {
  const fuzzy = fuzzyCatalogEntry(input, ctx);
  if (fuzzy) return `https://sigitadi.id${fuzzy.entry.path}`;
  const entry = matchedCatalogEntry(input, ctx);
  if (entry && normalizeScopeText(input).includes(normalizeScopeText(entry.label))) return `https://sigitadi.id${entry.path}`;
  const text = input.toLowerCase();
  const section: Array<[RegExp, string]> = [
    [/toko|produk|store|product|vps|infory|visualads/, "/toko"],
    [/artikel|article|blog/, "/#artikel"],
    [/sertifikat|certificate/, "/#sertifikat"],
    [/testimoni|testimonial|ulasan|review/, "/#testimoni"],
    [/layanan|jasa|service|hire/, "/#layanan"],
    [/proyek|project|karya|portfolio/, "/#proyek"],
    [/kontak|contact|email|whatsapp/, "/#kontak"],
    [/profil|profile|keahlian|skill|pengalaman|experience/, "/#profil"],
  ];
  for (const [re, path] of section) if (re.test(text)) return `https://sigitadi.id${path}`;
  const byIntent: Record<string,string> = { products_store:"/toko", services_hire:"/#layanan", projects_portfolio:"/#proyek", articles_blog:"/#artikel", certificates:"/#sertifikat", testimonials:"/#testimoni", contact_info:"/#kontak", profile_identity:"/#profil", skills_tech:"/#profil" };
  return `https://sigitadi.id${byIntent[intent] || "/#profil"}`;
}

export function appendPortfolioLink(text: string, input: string, ctx: EngineContext, lang: "id"|"en", intent = ""): string {
  const link = portfolioLinkForQuery(input, ctx, intent);
  if (text.includes(link)) return text;
  return `${text.trim()}\n\n${lang === "en" ? "Direct link" : "Lihat langsung"}: ${link}`;
}

// Primary Inference Function
export function queryAIEngine(
  userInput: string,
  ctx: EngineContext,
  preferredLang: "id" | "en" = "id"
): { text: string; intent: string; confidence: number } {
  const cleanInput = userInput.trim();
  if (!cleanInput) {
    return {
      text: preferredLang === "en" ? "Please enter a query or command." : "Silakan masukkan pertanyaan atau perintah.",
      intent: "empty",
      confidence: 0,
    };
  }

  // Bahasa jawaban mengikuti bahasa input agar selaras dan natural:
  // Bila posisi UI ID tapi ada input EN -> dijawab EN.
  // Bila posisi UI EN tapi ada input ID -> dijawab ID.
  // Bila tidak terdeteksi (ambigu) -> jatuh ke preferredLang.
  const lang = detectLanguage(cleanInput, preferredLang);
  const tokens = tokenize(cleanInput);

  if (!isPortfolioQuestion(cleanInput, ctx)) {
    return {
      text: appendPortfolioLink(portfolioScopeRedirect(cleanInput, ctx, lang), cleanInput, ctx, lang),
      intent: "out_of_scope",
      confidence: 1,
    };
  }

  // Fakta artikel dijawab lokal deterministik dari katalog (summary/tags/
  // tanggal), sebelum fuzzy/intent generik dan sebelum eskalasi cloud —
  // jadi tidak bergantung API key cloud.
  const article = articleAnswer(cleanInput, ctx, lang);
  if (article) {
    return { ...article, text: annotateRupiahPrices(article.text) };
  }

  const catalogDetail = (entry: CatalogEntry): string => {
    if (!entry.detail) return "";
    if (entry.detailIsPrice) return lang === "en" ? ` Price: ${entry.detail}.` : ` Harganya ${entry.detail}.`;
    return ` ${clampText(entry.detail, 320)}`;
  };
  const exact = matchedCatalogEntry(cleanInput, ctx);
  if (exact) {
    const detail = catalogDetail(exact);
    return { text: lang === "en" ? `“${exact.label}” is listed in this portfolio.${detail}\n\nDirect link: https://sigitadi.id${exact.path}` : `“${exact.label}” tercatat di portofolio ini.${detail}\n\nLihat langsung: https://sigitadi.id${exact.path}`, intent: "catalog_item", confidence: 1 };
  }
  const fuzzy = exact ? null : fuzzyCatalogEntry(cleanInput, ctx);
  if (fuzzy) {
    const detail = catalogDetail(fuzzy.entry);
    return {
      text: lang === "en"
        ? `Did you mean “${fuzzy.entry.label}”?${detail} Here is the closest published item: https://sigitadi.id${fuzzy.entry.path}. If that is not it, tell me the section you meant.`
        : `Maksudnya “${fuzzy.entry.label}”?${detail} Ini item terdekat yang tampil di web: https://sigitadi.id${fuzzy.entry.path}. Kalau bukan itu, sebutkan bagian yang dimaksud ya.`,
      intent: "fuzzy_catalog",
      confidence: 0.9,
    };
  }

  let bestMatch: IntentDef | null = null;
  let bestScore = 0;

  for (const def of INTENTS) {
    const score = scoreIntent(tokens, cleanInput, def);
    if (score > bestScore) {
      bestScore = score;
      bestMatch = def;
    }
  }

  // Threshold for positive classification
  if (bestMatch && bestScore >= 0.8) {
    const responses = bestMatch.build(ctx, lang);
    const randomIdx = Math.floor(Math.random() * responses.length);
    return {
      text: appendPortfolioLink(annotateRupiahPrices(responses[randomIdx]), cleanInput, ctx, lang, bestMatch.intent),
      intent: bestMatch.intent,
      confidence: Math.min(1, bestScore / 4),
    };
  }

  // Dalam scope tetapi tidak ada intent lokal yang cukup: cloud boleh
  // menjawab dari katalog; bila cloud mati, arahkan ke bagian web yang ada.
  return {
    text: appendPortfolioLink(portfolioScopeRedirect(cleanInput, ctx, lang), cleanInput, ctx, lang),
    intent: "portfolio_redirect",
    confidence: 0.5,
  };
}
