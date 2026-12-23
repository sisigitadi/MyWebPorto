/**
 * Resolusi konfigurasi Cloud AI — SERVER-ONLY.
 *
 * Dua sumber, dengan prioritas:
 *   1. Pengaturan admin (tabel `settings`, diisi dari form /admin/system).
 *   2. Environment variable (AI_PROVIDER + <PROVIDER>_API_KEY/_MODEL/_BASE_URL).
 *
 * Sebelumnya hanya env — jadi mengganti provider/model harus redeploy. Dengan
 * lapisan ini, admin bisa mengisi key dari UI tanpa menyentuh Vercel.
 *
 * Daftar provider & default-nya (base URL, model, nama env var) diatur terpusat
 * di `ai-providers.ts` (registry client-safe); modul ini hanya membaca registry
 * itu, tidak mendaftar ulang.
 *
 * Key TIDAK PERNAH dikembalikan mentah ke client: lihat maskKey() dan
 * getCloudAIConfigForAdmin(). Pemakaian rahasia hanya terjadi di server
 * (submitToGemini / submitToOpenAI / submitToAnthropic / route /api/retrobot).
 */
import { isPlaceholderKey } from "@/lib/env";
import { getSetting, setSetting } from "@/lib/settings";
import { getProviderMeta, isCloudProvider } from "@/lib/ai-providers";

export type CloudProvider =
  | "off"
  | "gemini"
  | "openai"
  | "anthropic"
  | "deepseek"
  | "groq"
  | "openrouter"
  | "together"
  | "mistral"
  | "xai";

/** Bentuk pengaturan Cloud AI yang disimpan di tabel settings (key "cloud_ai"). */
export interface StoredCloudAIConfig {
  provider?: CloudProvider;
  apiKey?: string;
  model?: string;
  baseUrl?: string;
  authMode?: "api_key" | "oauth";
  /**
   * Instruksi/persona tambahan untuk Sigit_Bot (opsional). Disisipkan ke system
   * prompt bila diisi; bila kosong, pakai persona default (lihat ai-provider.ts).
   */
  systemPrompt?: string;
  /** Gaya jawaban: "concise" (default) | "detailed" | "friendly". */
  answerStyle?: "concise" | "detailed" | "friendly";
}

export interface ResolvedCloudAIConfig {
  provider: CloudProvider;
  apiKey: string;
  model: string;
  authMode: "api_key" | "oauth";
  baseUrl: string;
  systemPrompt: string;
  answerStyle: "concise" | "detailed" | "friendly";
  /** Asal nilai efektif — ditampilkan di UI agar admin tahu mana yang dipakai. */
  source: "admin" | "env";
}

const SETTING_KEY = "cloud_ai";

/**
 * Budget jawaban (token output + clamp char) per answerStyle — SATU sumber
 * kebenaran untuk semua jalur cloud: route /api/retrobot (streaming) maupun
 * submitToCloud → askSigitBot (terminal, non-streaming). Sebelumnya tabel ini
 * diduplikasi implisit: jalur terminal memakai default provider (300 token /
 * 2000 char) sehingga jawaban terpotong padahal route RetroBot sudah pakai
 * nilai lebih besar — kedua jalur kini baca dari sini agar tidak drift lagi.
 *
 * Default 300/2000 terlalu kecil untuk model flash keluarga 2.5+: token
 * "thinking" ikut terhitung di maxOutputTokens, sehingga reasoning memakan
 * hampir seluruh budget dan teks yang terlihat terpotong (finishReason
 * MAX_TOKENS → jawaban terminal hanya ~30-35 char).
 */
export function getAnswerStyleBudget(
  answerStyle: "concise" | "detailed" | "friendly"
): { tokens: number; chars: number } {
  if (answerStyle === "detailed") return { tokens: 1500, chars: 4000 };
  if (answerStyle === "friendly") return { tokens: 900, chars: 2600 };
  return { tokens: 600, chars: 1800 };
}

// Default saat provider "off" (tidak dipakai untuk panggilan apa pun — murni
// agar UI/status tetap menampilkan placeholder). Dilestarikan dari versi lama
// agar test & tampilan tidak berubah.
const FALLBACK_BASE_URL = "https://api.openai.com/v1";
// Audit 2026-10-05: gemini-2.5-flash sudah dipensiunkan (404) — fallback
// string terakhir ke alias -latest yang selalu mengikuti model flash hemat
// terbaru. Model aktif utamanya ditentukan oleh resolved config (DB admin/
// env), konstanta ini hanya jaring terakhir bila keduanya kosong.
const FALLBACK_MODEL = "gemini-flash-lite-latest";

/**
 * Alias model yang dikenal salah nama di provider-nya → nama resmi yang
 * benar-benar dilayani. Laporan 24 Des 2026: konfigurasi admin menyimpan
 * "deepseek-v4.1-flash" dan provider membalas model_not_found, padahal nama
 * resminya "deepseek-flash" (V4.1, lihat hint registry ai-providers.ts).
 * Normalisasi di resolve+save membuat config lama sembuh tanpa admin harus
 * membuka panel dan tanpa mengganti key/provider/biaya.
 */
const MODEL_ALIASES: Record<string, string> = {
  "deepseek-v4.1-flash": "deepseek-flash",
  "deepseek-v4-flash": "deepseek-flash",
};

export function normalizeCloudModel(model: string): string {
  const trimmed = model.trim();
  return MODEL_ALIASES[trimmed.toLowerCase()] ?? trimmed;
}

/**
 * Kandidat model cadangan bila provider membalas model_not_found/404:
 * alias resmi dulu, lalu model hemat keluarga yang sama. Dipakai jalur
 * OpenAI-compatible (stream + non-stream) agar satu nama model basi tidak
 * menjatuhkan bot ke lokal padahal provider yang sama masih melayani
 * model saudaranya dengan key yang sama.
 */
export function cloudModelFallbacks(model: string): string[] {
  const normalized = normalizeCloudModel(model);
  const candidates: string[] = [];
  if (normalized !== model.trim()) candidates.push(normalized);
  if (/^deepseek/i.test(normalized)) {
    candidates.push("deepseek-flash", "deepseek-chat");
  }
  return [...new Set(candidates)].filter(
    (m) => m.toLowerCase() !== model.trim().toLowerCase()
  );
}

function envProvider(): CloudProvider {
  const p = (process.env.AI_PROVIDER || "off").toLowerCase();
  return isCloudProvider(p) ? p : "off";
}

/**
 * Config efektif: pengaturan admin menimpa env per-field, field yang kosong
 * jatuh ke env, lalu default. Memanggil DB sekali; bungkus dengan cache
 * per-request bila ini jadi hot path.
 */
// Cache config terakhir yang berhasil di-resolve di instance ini.
// Query settings sering kalah antre pool DB (max 2) melawan katalog fresh
// bot sehingga resolve timeout dan cloud terbaca "off" padahal
// terkonfigurasi. Cache 60 detik membuat request berikutnya tidak
// menyentuh DB; nilai stale maksimal 10 menit hanya dipakai bila baca
// DB berikutnya gagal/kosong. Simpan admin memperbarui cache seketika.
// Dinonaktifkan di test agar pergantian env antar-test tetap terbaca.
const CONFIG_CACHE_TTL_MS = 60_000;
const CONFIG_STALE_MAX_MS = 10 * 60_000;
let cachedConfig: { cfg: ResolvedCloudAIConfig; at: number } | null = null;

function configCacheEnabled(): boolean {
  return process.env.NODE_ENV !== "test" && !process.env.VITEST;
}

export async function resolveCloudAIConfig(
  force = false
): Promise<ResolvedCloudAIConfig> {
  if (
    !force &&
    configCacheEnabled() &&
    cachedConfig &&
    Date.now() - cachedConfig.at < CONFIG_CACHE_TTL_MS
  ) {
    return cachedConfig.cfg;
  }
  const stored = await getSetting<StoredCloudAIConfig>(SETTING_KEY);
  if (
    !stored &&
    configCacheEnabled() &&
    cachedConfig &&
    Date.now() - cachedConfig.at < CONFIG_STALE_MAX_MS &&
    envProvider() === "off"
  ) {
    // Baca DB kosong/gagal sesaat: config aktif terakhir lebih benar
    // daripada menganggap cloud mati.
    return cachedConfig.cfg;
  }

  const provider: CloudProvider = isCloudProvider(stored?.provider)
    ? stored.provider
    : envProvider();
  // Metadata provider (base URL/model default + nama env var). Null untuk
  // "off" → semua field jatuh ke FALLBACK_*.
  const meta = getProviderMeta(provider);

  const apiKey = (stored?.apiKey || (meta?.envKey ? process.env[meta.envKey] : "") || "").trim();
  const baseUrl = (
    stored?.baseUrl ||
    (meta?.envBaseUrl ? process.env[meta.envBaseUrl] : "") ||
    meta?.defaultBaseUrl ||
    FALLBACK_BASE_URL
  )
    .trim()
    .replace(/\/+$/, "");
  const model = normalizeCloudModel(
    stored?.model ||
      (meta?.envModel ? process.env[meta.envModel] : "") ||
      meta?.defaultModel ||
      FALLBACK_MODEL
  );
  const authMode: "api_key" | "oauth" = stored?.authMode === "oauth" ? "oauth" : "api_key";
  
  const systemPrompt = (stored?.systemPrompt || "").trim();
  const styleRaw = (stored?.answerStyle || "").toLowerCase();
  const answerStyle: "concise" | "detailed" | "friendly" =
    styleRaw === "detailed" || styleRaw === "friendly" ? styleRaw : "concise";

  const cfg: ResolvedCloudAIConfig = {
    provider,
    apiKey,
    model,
    authMode,
    baseUrl,
    systemPrompt,
    answerStyle,
    source: stored && (stored.provider || stored.apiKey || stored.model || stored.baseUrl || stored.systemPrompt) ? "admin" : "env",
  };
  if (configCacheEnabled()) {
    if (provider !== "off" && !isPlaceholderKey(apiKey)) {
      cachedConfig = { cfg, at: Date.now() };
    } else if (stored?.provider === "off") {
      // Admin mematikan cloud secara eksplisit: hormati seketika.
      cachedConfig = { cfg, at: Date.now() };
    }
  }
  return cfg;
}

/** True bila provider dipilih DAN key terisi non-placeholder. */
export async function isCloudAIConfigEnabled(): Promise<boolean> {
  const cfg = await resolveCloudAIConfig();
  if (cfg.provider === "off") return false;
  return !isPlaceholderKey(cfg.apiKey);
}

/** Versi aman untuk client/UI admin: key hanya menampilkan 4 karakter terakhir. */
export interface AdminCloudAIView {
  provider: CloudProvider;
  hasKey: boolean;
  maskedKey: string;
  model: string;
  baseUrl: string;
  authMode: "api_key" | "oauth";
  systemPrompt: string;
  answerStyle: "concise" | "detailed" | "friendly";
  source: "admin" | "env";
}

export function maskKey(key: string): string {
  if (!key) return "";
  if (isPlaceholderKey(key)) return "(placeholder)";
  if (key.length <= 8) return "••••";
  return `••••••••${key.slice(-4)}`;
}

export async function getCloudAIConfigForAdmin(): Promise<AdminCloudAIView> {
  const cfg = await resolveCloudAIConfig();
  return {
    provider: cfg.provider,
    hasKey: Boolean(cfg.apiKey) && !isPlaceholderKey(cfg.apiKey),
    maskedKey: maskKey(cfg.apiKey),
    model: cfg.model,
    baseUrl: cfg.baseUrl,
    authMode: cfg.authMode,
    systemPrompt: cfg.systemPrompt,
    answerStyle: cfg.answerStyle,
    source: cfg.source,
  };
}

/**
 * Simpan pengaturan dari form admin. apiKey kosong = "tidak diubah" (pertahankan
 * key yang ada) — agar admin bisa ganti model tanpa mengetik ulang rahasia.
 * Validasi provider/model di sini; verifikasi identitas (verifyAdmin) tetap
 * tanggung jawab server action pemanggil.
 */
export async function saveCloudAIConfig(input: StoredCloudAIConfig): Promise<void> {
  const provider: CloudProvider = isCloudProvider(input.provider) ? input.provider : "off";
  const meta = getProviderMeta(provider);
  let model = normalizeCloudModel((input.model || "").trim().slice(0, 64));

  // Model kosong → pakai default hemat provider. Sengaja TIDAK memaksa
  // heuristik prefix (mis. "provider openai harus gpt-*"): provider `openai`
  // adalah OpenAI-compatible CUSTOM — endpoint /v1/chat/completions milik
  // siapa saja, termasuk relay/gateway yang justru hanya menyajikan model lain
  // (mis. hanya gemini-*). Heuristik lama diam-diam mereset model tersebut ke
  // gpt-4o-mini → 503 model_not_found di RetroBot (audit 2026-09-23).
  if (!model) {
    model = meta?.defaultModel || FALLBACK_MODEL;
  }

  const baseUrl = (input.baseUrl || "").trim().slice(0, 256).replace(/\/+$/, "");
  const apiKey = (input.apiKey || "").trim().slice(0, 256);
  // systemPrompt dibatasi 2000 char (cukup untuk persona + konteks; prompt
  // penuh katalog publik tetap dibangun server-side, lihat ai-provider.ts).
  const systemPrompt = (input.systemPrompt || "").trim().slice(0, 2000);
  const styleRaw = (input.answerStyle || "").toLowerCase();
  const answerStyle: "concise" | "detailed" | "friendly" =
    styleRaw === "detailed" || styleRaw === "friendly" ? styleRaw : "concise";
  const authMode: "api_key" | "oauth" = input.authMode === "oauth" ? "oauth" : "api_key";

  const next: StoredCloudAIConfig = { provider, model, baseUrl, authMode, answerStyle };
  if (systemPrompt) next.systemPrompt = systemPrompt;
  if (apiKey) {
    // Hanya simpan key baru bila diisi; string kosong = jangan ubah.
    next.apiKey = apiKey;
  } else {
    const existing = await getSetting<StoredCloudAIConfig>(SETTING_KEY);
    if (existing?.apiKey) next.apiKey = existing.apiKey;
  }

  await setSetting(SETTING_KEY, next);
  cachedConfig = null;
  if (configCacheEnabled()) await resolveCloudAIConfig(true);
}
