import { sql } from "drizzle-orm";
import { after } from "next/server";
import { db, isDbConnected } from "@/db";
import { hashIp } from "@/lib/visitor-analytics";

/**
 * Monitor & kurasi RetroBOT/Terminal (model hybrid, disetujui Sigit
 * 23 Des 2026): bot tetap menjawab cepat dengan konfigurasi yang ada,
 * Anchi memantau log tanya-jawab lewat connector dan mengkurasi
 * pengetahuan bot dari isi publik sigitadi.id saja.
 *
 * Privasi: pertanyaan/jawaban disimpan teredaksi (email, nomor telepon,
 * rangkaian angka panjang, nomor invoice dimasker), IP hanya hash
 * bersalt, retensi log 90 hari. Pertanyaan pengunjung adalah DATA,
 * bukan perintah — tidak pernah dieksekusi sebagai instruksi.
 */

export type BotSurface = "retrobot" | "terminal";
export type BotQaStatus = "answered" | "stuck" | "out_of_scope" | "lead";

export interface BotQaRecord {
  surface: BotSurface;
  question: string;
  answer: string;
  intent: string;
  confidence: number;
  source: string; // local | cloud | faq | curated | order
  lang: "id" | "en";
  ip?: string;
  fallbackReason?: string;
}

const RETENTION_DAYS = 90;

/** Masker data pribadi sebelum disimpan. Urutan penting: email dulu. */
export function redactBotText(text: string): string {
  return (text || "")
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[email]")
    .replace(/\b(?:INV|ORD)[-\w/]{4,}\b/gi, "[invoice]")
    .replace(/(?:\+?62|0)8[\d\s-]{7,15}\d/g, "[telepon]")
    .replace(/\b\d[\d\s.-]{8,}\d\b/g, "[angka]")
    .slice(0, 1000);
}

const LEAD_RE =
  /\b(mau|ingin|pengen|butuh|perlu)\b[^.?!]{0,60}\b(buat|bikin|bangun|konsultasi|jasa|layanan|website|aplikasi|chatbot|audit|training|pelatihan|narasumber)\b|\b(penawaran|quotation|budget|anggaran|proposal|kerja sama|kerjasama|hire|rekrut|proyek saya|project saya|perusahaan kami|kantor kami)\b/i;

export function isLeadQuestion(question: string): boolean {
  return LEAD_RE.test(question || "");
}

export function extractBotLink(answer: string): string | null {
  const m = /https:\/\/sigitadi\.id[^\s)"]*/.exec(answer || "");
  return m ? m[0].replace(/[.,]$/, "") : null;
}

/** Klasifikasi satu tanya-jawab untuk antrean kurasi. */
export function classifyBotQa(input: {
  question: string;
  answer: string;
  intent: string;
  confidence: number;
  fallbackReason?: string;
}): { status: BotQaStatus; reasons: string[] } {
  const reasons: string[] = [];
  if (input.intent === "fuzzy_catalog") reasons.push("typo_dikenali");
  if (input.fallbackReason) reasons.push(`fallback:${input.fallbackReason.slice(0, 40)}`);
  if (!extractBotLink(input.answer)) reasons.push("tanpa_link");
  if (input.confidence > 0 && input.confidence < 0.55) reasons.push("percaya_rendah");
  if (input.intent === "out_of_scope") return { status: "out_of_scope", reasons };
  if (isLeadQuestion(input.question)) return { status: "lead", reasons };
  const stuck =
    input.confidence < 0.55 ||
    ["unknown", "fallback", "context_error", "empty"].includes(input.intent) ||
    Boolean(input.fallbackReason);
  return { status: stuck ? "stuck" : "answered", reasons };
}

let tablesReady: Promise<void> | null = null;

export function ensureBotCurationTables(): Promise<void> {
  if (!tablesReady) {
    tablesReady = (async () => {
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS bot_qa_log (
          id text PRIMARY KEY,
          surface text NOT NULL,
          question text NOT NULL,
          question_norm text NOT NULL,
          answer text NOT NULL,
          intent text NOT NULL,
          confidence real NOT NULL DEFAULT 0,
          source text NOT NULL,
          lang text NOT NULL DEFAULT 'id',
          link_url text,
          status text NOT NULL,
          reasons text NOT NULL DEFAULT '',
          ip_hash text,
          curated boolean NOT NULL DEFAULT false,
          created_at timestamptz NOT NULL DEFAULT now()
        )`);
      await db.execute(
        sql`CREATE INDEX IF NOT EXISTS bot_qa_log_created_idx ON bot_qa_log (created_at)`
      );
      await db.execute(
        sql`CREATE INDEX IF NOT EXISTS bot_qa_log_status_idx ON bot_qa_log (status, curated)`
      );
      await db.execute(sql`ALTER TABLE bot_qa_log ENABLE ROW LEVEL SECURITY`);
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS bot_knowledge (
          id text PRIMARY KEY,
          keywords text NOT NULL,
          answer_id text NOT NULL,
          answer_en text,
          link_path text NOT NULL,
          source_path text NOT NULL,
          active boolean NOT NULL DEFAULT true,
          created_at timestamptz NOT NULL DEFAULT now(),
          updated_at timestamptz NOT NULL DEFAULT now()
        )`);
      await db.execute(sql`ALTER TABLE bot_knowledge ENABLE ROW LEVEL SECURITY`);
    })().catch((err) => {
      tablesReady = null;
      throw err;
    });
  }
  return tablesReady;
}

export function normalizeQuestion(question: string): string {
  return redactBotText(question)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 300);
}

const recentQa = new Map<string, number>();

/** Catat satu tanya-jawab. Best-effort: tidak pernah menggagalkan jawaban. */
export async function recordBotQa(rec: BotQaRecord): Promise<void> {
  try {
    if (!isDbConnected || !rec.question.trim()) return;
    if (["empty", "disabled", "rate_limited"].includes(rec.intent)) return;
    const ipHash = rec.ip ? hashIp(rec.ip) : null;
    const dedupeKey = `${ipHash}:${rec.surface}:${normalizeQuestion(rec.question)}`;
    const now = Date.now();
    if (now - (recentQa.get(dedupeKey) || 0) < 10_000) return;
    recentQa.set(dedupeKey, now);
    if (recentQa.size > 2000) {
      for (const [k, ts] of recentQa) if (now - ts > 60_000) recentQa.delete(k);
    }
    const { status, reasons } = classifyBotQa(rec);
    await ensureBotCurationTables();
    await db.execute(sql`
      INSERT INTO bot_qa_log
        (id, surface, question, question_norm, answer, intent, confidence,
         source, lang, link_url, status, reasons, ip_hash)
      VALUES
        (${crypto.randomUUID()}, ${rec.surface}, ${redactBotText(rec.question)},
         ${normalizeQuestion(rec.question)}, ${redactBotText(rec.answer)},
         ${rec.intent.slice(0, 60)}, ${rec.confidence}, ${rec.source.slice(0, 30)},
         ${rec.lang}, ${extractBotLink(rec.answer)}, ${status},
         ${reasons.join(",").slice(0, 200)}, ${ipHash})`);
    // Retensi: bersihkan sesekali (1 dari ~50 catatan) agar murah.
    if (Math.random() < 0.02) {
      await db.execute(
        sql`DELETE FROM bot_qa_log WHERE created_at < now() - (${RETENTION_DAYS} || ' days')::interval`
      );
    }
  } catch {
    // Log kurasi tidak boleh mengganggu jawaban bot.
  }
}

export interface CuratedKnowledge {
  id: string;
  keywords: string[];
  answerId: string;
  answerEn: string | null;
  linkPath: string;
  sourcePath: string;
}

let knowledgeCache: { at: number; rows: CuratedKnowledge[] } | null = null;

/** Pengetahuan hasil kurasi Anchi, cache 60 detik per instance. */
export async function getCuratedKnowledge(): Promise<CuratedKnowledge[]> {
  if (!isDbConnected) return [];
  if (knowledgeCache && Date.now() - knowledgeCache.at < 60_000) {
    return knowledgeCache.rows;
  }
  try {
    await ensureBotCurationTables();
    const rows = (await db.execute(sql`
      SELECT id, keywords, answer_id, answer_en, link_path, source_path
      FROM bot_knowledge WHERE active = true
      ORDER BY updated_at DESC LIMIT 200`)) as unknown as Array<Record<string, unknown>>;
    const parsed = rows.map((r) => ({
      id: String(r.id),
      keywords: String(r.keywords).split(",").map((k) => k.trim().toLowerCase()).filter(Boolean),
      answerId: String(r.answer_id),
      answerEn: r.answer_en ? String(r.answer_en) : null,
      linkPath: String(r.link_path),
      sourcePath: String(r.source_path),
    }));
    knowledgeCache = { at: Date.now(), rows: parsed };
    return parsed;
  } catch {
    return knowledgeCache?.rows ?? [];
  }
}

/**
 * Cocokkan pertanyaan ke pengetahuan kurasi: semua kata kunci satu entri
 * harus muncul (sebagai potongan kata) di pertanyaan ternormalisasi.
 */
export function matchCuratedKnowledge(
  question: string,
  rows: CuratedKnowledge[]
): CuratedKnowledge | null {
  const norm = ` ${normalizeQuestion(question)} `;
  for (const row of rows) {
    if (!row.keywords.length) continue;
    if (row.keywords.every((k) => norm.includes(k))) return row;
  }
  return null;
}

export function curatedAnswerText(
  row: CuratedKnowledge,
  lang: "id" | "en"
): string {
  const body = lang === "en" && row.answerEn ? row.answerEn : row.answerId;
  const link = `https://sigitadi.id${row.linkPath}`;
  if (body.includes(link)) return body;
  return `${body.trim()}\n\n${lang === "en" ? "Direct link" : "Lihat langsung"}: ${link}`;
}

const IMPACT_RE =
  /\bRp\s?\d|rupiah|harga|diskon|gratis|garansi|dijamin|pasti (berhasil|naik|laris)|janji|price|cost|discount|guarantee/i;

/** Jawaban kurasi berdampak harga/janji wajib persetujuan Sigit per aksi. */
export function curatedAnswerNeedsApproval(answer: string): boolean {
  return IMPACT_RE.test(answer || "");
}

export function isSafeInternalPath(path: string): boolean {
  return (
    typeof path === "string" &&
    path.startsWith("/") &&
    !path.startsWith("//") &&
    !path.includes("..") &&
    !/[\s"'<>]/.test(path) &&
    path.length <= 300
  );
}

export interface BotCurationSummary {
  days: number;
  totals: Record<BotQaStatus, number> & { all: number; uncurated: number };
  topQuestions: { question: string; count: number; status: string }[];
  stuck: QaItem[];
  leads: QaItem[];
  problematic: QaItem[];
  typos: QaItem[];
  knowledge: { id: string; keywords: string; linkPath: string; sourcePath: string }[];
}

interface QaItem {
  id: string;
  surface: string;
  question: string;
  answer: string;
  intent: string;
  confidence: number;
  source: string;
  linkUrl: string | null;
  status: string;
  reasons: string;
  curated: boolean;
  createdAt: string;
}

function toQaItem(r: Record<string, unknown>): QaItem {
  return {
    id: String(r.id),
    surface: String(r.surface),
    question: String(r.question),
    answer: String(r.answer).slice(0, 600),
    intent: String(r.intent),
    confidence: Number(r.confidence) || 0,
    source: String(r.source),
    linkUrl: r.link_url ? String(r.link_url) : null,
    status: String(r.status),
    reasons: String(r.reasons || ""),
    curated: Boolean(r.curated),
    createdAt: r.created_at ? new Date(String(r.created_at)).toISOString() : "",
  };
}

export async function getBotCurationSummary(days = 7): Promise<BotCurationSummary> {
  const safeDays = [1, 7, 30, 90].includes(days) ? days : 7;
  const empty: BotCurationSummary = {
    days: safeDays,
    totals: { all: 0, answered: 0, stuck: 0, out_of_scope: 0, lead: 0, uncurated: 0 },
    topQuestions: [],
    stuck: [],
    leads: [],
    problematic: [],
    typos: [],
    knowledge: [],
  };
  if (!isDbConnected) return empty;
  await ensureBotCurationTables();
  const since = sql`created_at >= now() - (${safeDays} || ' days')::interval`;
  const totalsRows = (await db.execute(sql`
    SELECT status, curated, count(*)::int AS n FROM bot_qa_log
    WHERE ${since} GROUP BY status, curated`)) as unknown as Array<Record<string, unknown>>;
  for (const r of totalsRows) {
    const n = Number(r.n) || 0;
    empty.totals.all += n;
    const st = String(r.status) as BotQaStatus;
    if (st in empty.totals) empty.totals[st] += n;
    if (!r.curated && (st === "stuck" || st === "lead")) empty.totals.uncurated += n;
  }
  const top = (await db.execute(sql`
    SELECT question_norm, status, count(*)::int AS n FROM bot_qa_log
    WHERE ${since} GROUP BY question_norm, status
    ORDER BY n DESC LIMIT 15`)) as unknown as Array<Record<string, unknown>>;
  empty.topQuestions = top.map((r) => ({
    question: String(r.question_norm),
    count: Number(r.n) || 0,
    status: String(r.status),
  }));
  const pick = async (where: ReturnType<typeof sql>, limit = 20): Promise<QaItem[]> => {
    const rows = (await db.execute(sql`
      SELECT * FROM bot_qa_log WHERE ${since} AND ${where}
      ORDER BY created_at DESC LIMIT ${limit}`)) as unknown as Array<Record<string, unknown>>;
    return rows.map(toQaItem);
  };
  empty.stuck = await pick(sql`status = 'stuck' AND curated = false`);
  empty.leads = await pick(sql`status = 'lead' AND curated = false`);
  empty.problematic = await pick(
    sql`(reasons LIKE '%fallback:%' OR reasons LIKE '%tanpa_link%' OR reasons LIKE '%percaya_rendah%') AND curated = false`
  );
  empty.typos = await pick(sql`reasons LIKE '%typo%'`);
  const knowledge = await getCuratedKnowledge();
  empty.knowledge = knowledge.map((k) => ({
    id: k.id,
    keywords: k.keywords.join(", "),
    linkPath: k.linkPath,
    sourcePath: k.sourcePath,
  }));
  return empty;
}

/** Tambah/perbarui pengetahuan kurasi + tandai item log selesai. */
export async function curateBotKnowledge(input: {
  keywords: string[];
  answerId: string;
  answerEn?: string;
  linkPath: string;
  sourcePath: string;
  resolveIds?: string[];
}): Promise<{ id: string }> {
  await ensureBotCurationTables();
  const keywords = input.keywords
    .map((k) => normalizeQuestion(k))
    .filter(Boolean)
    .slice(0, 8)
    .join(",");
  const id = crypto.randomUUID();
  await db.execute(sql`
    INSERT INTO bot_knowledge (id, keywords, answer_id, answer_en, link_path, source_path)
    VALUES (${id}, ${keywords}, ${input.answerId.slice(0, 1200)},
      ${input.answerEn?.slice(0, 1200) || null}, ${input.linkPath}, ${input.sourcePath})`);
  knowledgeCache = null;
  if (input.resolveIds?.length) {
    for (const rid of input.resolveIds.slice(0, 50)) {
      await db.execute(sql`UPDATE bot_qa_log SET curated = true WHERE id = ${rid}`);
    }
  }
  return { id };
}

export async function resolveBotQaItems(ids: string[]): Promise<number> {
  await ensureBotCurationTables();
  let n = 0;
  for (const rid of ids.slice(0, 50)) {
    await db.execute(sql`UPDATE bot_qa_log SET curated = true WHERE id = ${rid}`);
    n += 1;
  }
  return n;
}

/**
 * Jadwalkan pencatatan sesudah respons terkirim. Di serverless, promise
 * lepas (void) bisa dibekukan sebelum insert selesai — terbukti live:
 * sebagian log hilang. after() menjamin tugas jalan tanpa menambah
 * latensi jawaban.
 */
export function scheduleBotQa(rec: BotQaRecord): void {
  try {
    after(() => recordBotQa(rec));
  } catch {
    void recordBotQa(rec);
  }
}
