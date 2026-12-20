/**
 * Pemilihan konten terkait (Artikel/Proyek/Produk Terkait) berbasis
 * relevansi topik, bukan rotasi urutan katalog.
 *
 * Skor gabungan dari:
 * 1. Tag/techStack/kategori yang sama persis (tag spesifik berbobot
 *    lebih besar daripada tag generik seperti "AI" atau "SEO").
 * 2. Klaster topik yang sama — sinonim dan istilah serumpun dihitung
 *    satu topik, jadi artikel baru yang tag-nya benar otomatis
 *    terkait ke halaman lama yang nyambung walau redaksi tag-nya beda.
 * 3. Kata bermakna yang sama di slug/judul/ringkasan.
 *
 * Kandidat di bawah ambang relevansi tidak ditampilkan sama sekali:
 * bagian terkait yang kosong lebih jujur daripada rekomendasi asal.
 * Urutan deterministik: skor, featured, terbaru, lalu slug.
 */

export interface RelatedCandidate {
  slug: string;
  title: string;
  summary?: string | null;
  tags?: string[] | null;
  techStack?: string[] | null;
  category?: string | null;
  featured?: boolean | null;
  createdAt?: string | Date | null;
  published?: boolean | null;
}

/** Tag terlalu umum untuk membuktikan keterkaitan topik sendirian. */
const GENERIC_TAGS = new Set([
  "ai",
  "seo",
  "tips",
  "business",
  "bisnis",
  "indonesia",
  "teknologi",
  "technology",
  "developer",
  "career",
  "karier",
]);

/**
 * Klaster topik: istilah serumpun Indonesia/Inggris yang menandakan
 * subjek yang sama. Tambahkan istilah baru di sini bila kosakata
 * artikel berkembang; jangan menambah pasangan slug manual.
 */
const TOPIC_CLUSTERS: Record<string, string[]> = {
  automation: [
    "otomasi",
    "automation",
    "workflow",
    "n8n",
    "chatbot",
    "ai agent",
    "agent ai",
    "bot otomasi",
    "automation bot",
  ],
  "ai-for-business": [
    "umkm",
    "bisnis kecil",
    "small business",
    "digital entrepreneur",
    "jualan online",
    "layanan pelanggan",
    "customer service",
    "whatsapp business",
    "digital marketing",
    "ai untuk bisnis",
    "ai untuk umkm",
  ],
  security: [
    "keamanan",
    "security",
    "cybersecurity",
    "soc",
    "siem",
    "wazuh",
    "malware",
    "backdoor",
    "phishing",
    "vulnerability",
    "owasp",
    "hardening",
    "kredensial",
    "credential",
    "api key",
    "incident",
    "insiden",
    "threat",
    "ancaman",
    "ctf",
  ],
  server: [
    "server",
    "linux",
    "vps",
    "ssh",
    "devops",
    "self-host",
    "self host",
    "hosting",
    "sysadmin",
  ],
  "web-development": [
    "next.js",
    "nextjs",
    "react",
    "typescript",
    "postgresql",
    "cms",
    "web development",
    "aplikasi web",
    "web application",
    "dashboard",
    "website",
    "frontend",
    "backend",
  ],
  commerce: [
    "toko",
    "kasir",
    "pos",
    "checkout",
    "katalog",
    "catalogue",
    "catalog",
    "e-commerce",
    "ecommerce",
    "fashion",
    "penjualan",
    "sales",
    "keranjang",
    "cart",
  ],
  training: [
    "narasumber",
    "speaker",
    "seminar",
    "pelatihan",
    "training",
    "webinar",
    "security awareness",
    "bimtek",
    "workshop",
    "pembelajaran",
    "learning portal",
    "simulasi",
    "simulation",
  ],
  "llm-and-prompt": [
    "llm",
    "prompt",
    "evaluasi ai",
    "llm evaluator",
    "ai trainer",
    "chatgpt",
    "gemini",
    "rag",
    "retrieval",
    "generative ai",
    "ai generatif",
    "artificial intelligence",
  ],
  "search-visibility": [
    "seo",
    "google search console",
    "kata kunci",
    "keyword",
    "digital marketing",
    "search engine",
    "mesin pencari",
  ],
  freelance: [
    "freelance",
    "freelancer",
    "klien",
    "client",
    "portofolio",
    "portfolio",
    "karier",
    "career",
    "resume",
    "cv",
  ],
};

const STOPWORDS = new Set([
  "yang", "dan", "atau", "untuk", "dengan", "dari", "pada", "dalam",
  "cara", "agar", "bisa", "tidak", "tanpa", "lebih", "jadi", "saat",
  "saya", "anda", "kami", "kita", "ini", "itu", "juga", "sudah",
  "akan", "oleh", "sebagai", "antara", "tentang", "setelah", "sebelum",
  "the", "and", "for", "with", "from", "that", "this", "your", "you",
  "how", "what", "when", "into", "over", "under", "about", "guide",
  "panduan", "contoh", "studi", "kasus", "case", "study", "modern",
  "digital", "online", "sistem", "system", "platform", "aplikasi",
  "application", "app", "web", "data", "menggunakan", "using", "use",
]);

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9.+#]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Teks penentu topik sengaja hanya slug, judul, dan label — ringkasan
 * terlalu luas (satu kalimat singgungan bisa menyeret artikel yang
 * subjeknya sama sekali berbeda ke daftar terkait).
 */
function candidateText(item: RelatedCandidate): string {
  return normalize(
    [
      item.slug.replace(/-/g, " "),
      item.title,
      // Proyek/produk tidak punya tag; ringkasannya yang menyebut subjek.
      ...((item.tags ?? []).length > 0 ? [] : [item.summary ?? ""]),
      ...(item.tags ?? []),
      item.category ?? "",
    ].join(" ")
  );
}

function labelSet(item: RelatedCandidate): Set<string> {
  return new Set(
    [...(item.tags ?? []), item.category ?? ""]
      .map((label) => normalize(label))
      .filter(Boolean)
  );
}

function techSet(item: RelatedCandidate): Set<string> {
  return new Set(
    (item.techStack ?? []).map((label) => normalize(label)).filter(Boolean)
  );
}

function topicsOf(text: string): Set<string> {
  const topics = new Set<string>();
  for (const [topic, terms] of Object.entries(TOPIC_CLUSTERS)) {
    if (terms.some((term) => text.includes(normalize(term)))) {
      topics.add(topic);
    }
  }
  return topics;
}

function meaningfulTokens(text: string): Set<string> {
  return new Set(
    text
      .split(" ")
      .filter((token) => token.length >= 4 && !STOPWORDS.has(token))
  );
}

/** Skor relevansi dua item; 0 berarti tidak ada bukti keterkaitan. */
export function relatedScore(
  current: RelatedCandidate,
  candidate: RelatedCandidate
): number {
  if (current.slug === candidate.slug) return 0;
  let score = 0;

  const currentLabels = labelSet(current);
  for (const label of labelSet(candidate)) {
    if (!currentLabels.has(label)) continue;
    if (GENERIC_TAGS.has(label)) score += 1;
    else if (label.includes(" ")) score += 6;
    else score += 4;
  }

  // Stack yang sama hanya bukti lemah: hampir semua proyek memakai
  // React/TypeScript/Tailwind, jadi bobotnya kecil dan dibatasi.
  const currentTech = techSet(current);
  let sharedTech = 0;
  for (const tech of techSet(candidate)) {
    if (currentTech.has(tech)) sharedTech += 1;
  }
  score += Math.min(sharedTech, 3);

  const currentText = candidateText(current);
  const candidateTextValue = candidateText(candidate);
  const currentTopics = topicsOf(currentText);
  // Topik subjek (otomasi, keamanan, pelatihan, commerce) membuktikan
  // keterkaitan lebih kuat daripada topik wadah (website, SEO, stack)
  // yang dimiliki hampir semua halaman.
  const TOPIC_WEIGHTS: Record<string, number> = {
    automation: 5,
    "ai-for-business": 5,
    security: 5,
    training: 5,
    commerce: 5,
    server: 4,
    "llm-and-prompt": 5,
    freelance: 4,
    "web-development": 3,
    "search-visibility": 3,
  };
  let topicScore = 0;
  for (const topic of topicsOf(candidateTextValue)) {
    if (currentTopics.has(topic)) topicScore += TOPIC_WEIGHTS[topic] ?? 4;
  }
  score += Math.min(topicScore, 12);

  const currentTokens = meaningfulTokens(
    normalize(`${current.slug.replace(/-/g, " ")} ${current.title}`)
  );
  let sharedTokens = 0;
  for (const token of meaningfulTokens(
    normalize(`${candidate.slug.replace(/-/g, " ")} ${candidate.title}`)
  )) {
    if (currentTokens.has(token)) sharedTokens += 1;
  }
  score += Math.min(sharedTokens, 4) * 2;

  return score;
}

/** Ambang minimum agar rekomendasi layak disebut "terkait". */
export const RELATED_MIN_SCORE = 5;

export function pickRelated<T extends RelatedCandidate>(
  current: RelatedCandidate,
  candidates: T[],
  limit: number
): T[] {
  return candidates
    .filter(
      (candidate) =>
        candidate.slug !== current.slug && candidate.published !== false
    )
    .map((candidate) => ({ candidate, score: relatedScore(current, candidate) }))
    .filter(({ score }) => score >= RELATED_MIN_SCORE)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const featuredDelta =
        Number(Boolean(b.candidate.featured)) -
        Number(Boolean(a.candidate.featured));
      if (featuredDelta !== 0) return featuredDelta;
      const dateDelta =
        +new Date(b.candidate.createdAt ?? 0) -
        +new Date(a.candidate.createdAt ?? 0);
      if (dateDelta !== 0) return dateDelta;
      return a.candidate.slug.localeCompare(b.candidate.slug);
    })
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}
