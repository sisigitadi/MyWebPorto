/**
 * OpenAI-compatible provider (opsional, opt-in) — server-only, jangan import dari client.
 *
 * Bekerja dengan endpoint OpenAI maupun layanan yang kompatibel dengan
 * /v1/chat/completions (DeepSeek, Groq, Together, OpenRouter, Ollama, dsb.)
 * cukup dengan mengatur OPENAI_BASE_URL. Mirip `ai-provider.ts` (Gemini):
 * default OFF, tidak pernah throw, prompt hanya katalog publik (SECURITY.md).
 *
 * Env (semua server-side, TIDAK boleh prefix NEXT_PUBLIC_):
 *   AI_PROVIDER=openai        — opt-in
 *   OPENAI_API_KEY            — key rahasia
 *   OPENAI_BASE_URL           — default https://api.openai.com/v1
 *   OPENAI_MODEL              — default gpt-6-luna
 */

import { isPlaceholderKey } from "@/lib/env";
import { sanitizeProviderError } from "@/lib/ai-provider";
import {
  cloudModelFallbacks,
  type ResolvedCloudAIConfig,
} from "@/lib/cloud-ai-config";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface OpenAIStreamOptions {
  signal?: AbortSignal;
}

export interface OpenAIResult {
  success: boolean;
  text: string;
  /** Alasan gagal generik: "status_403", "empty_cloud", "network". */
  reason?: string;
  /** Cuplikan pesan error provider, sudah diredaksi & dipangkas. */
  detail?: string;
}

/** Base URL endpoint (tanpa trailing slash). */
export function getOpenAIBaseUrl(): string {
  const raw = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").trim();
  return raw.replace(/\/+$/, "");
}

/** Model yang dipakai; default hemat untuk portofolio. */
export function getOpenAIModel(): string {
  return (process.env.OPENAI_MODEL || "gpt-6-luna").trim();
}

/** True bila AI_PROVIDER=openai DAN key terisi non-placeholder. */
export function isOpenAIEnabled(): boolean {
  const provider = (process.env.AI_PROVIDER || "off").toLowerCase();
  if (provider !== "openai") return false;
  return !isPlaceholderKey(process.env.OPENAI_API_KEY);
}

export interface OpenAICallOptions {
  /**
   * Config yang sudah di-resolve (dari pengaturan admin atau env). Bila tidak
   * diberikan, jatuh ke env — menjaga kompatibilitas pemanggil lama.
   */
  config?: ResolvedCloudAIConfig;
  /** Batas token output (default 300 — jawaban bot). Redaksi memakai lebih. */
  maxTokens?: number;
  /** Batas panjang karakter hasil sebelum dikembalikan (default 2000). */
  maxChars?: number;
  /** Timeout permintaan HTTP dalam milidetik (default 30_000). */
  timeoutMs?: number;
}

interface ExtractedChatPayload {
  text: string;
  errorDetail?: string;
}

function readContentField(content: unknown): string {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") return part;
        if (part && typeof part === "object" && "text" in part) {
          return typeof (part as { text?: unknown }).text === "string"
            ? ((part as { text: string }).text)
            : "";
        }
        return "";
      })
      .join("");
  }
  return "";
}

/**
 * Beberapa relay membalas HTTP 200 dengan pemberitahuan kuota sebagai isi
 * jawaban ("Individual quota reached. Please upgrade your subscription…").
 * Itu bukan jawaban untuk pengunjung: perlakukan sebagai kegagalan cloud
 * agar route jatuh ke jawaban lokal yang jujur.
 */
export function isProviderNoticeText(text: string): boolean {
  const t = text.trim().toLowerCase();
  return (
    t.includes("quota reached") ||
    t.includes("upgrade your subscription") ||
    t.includes("insufficient_quota") ||
    t.includes("rate limit reached. please")
  );
}

/**
 * Ekstrak teks jawaban dari respons /v1/chat/completions. Mendukung TIGA bentuk:
 *  1. JSON utuh: choices[].message.content (string atau array blok teks).
 *  2. SSE `data: {...}` per baris berisi choices[].delta.content — beberapa
 *     gateway/relay mengabaikan non-stream dan SELALU memakai SSE.
 *  3. HTTP 200 berisi payload error `{"error":{"message":...}}` tanpa choices.
 */
function extractChatContent(raw: string): ExtractedChatPayload {
  try {
    const data = JSON.parse(raw) as {
      error?: { message?: string; code?: string | number };
      choices?: { message?: { content?: unknown } }[];
    };
    if (data.error?.message && (!data.choices || data.choices.length === 0)) {
      return { text: "", errorDetail: String(data.error.message).slice(0, 200) };
    }
    return { text: readContentField(data.choices?.[0]?.message?.content) };
  } catch {
    // Bentuk SSE: rangkai delta.content dari tiap baris data: {...}.
    let out = "";
    let errorDetail: string | undefined;
    for (const line of raw.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const payload = trimmed.slice(5).trim();
      if (payload === "[DONE]") continue;
      try {
        const chunk = JSON.parse(payload) as {
          error?: { message?: string };
          choices?: { delta?: { content?: unknown }; message?: { content?: unknown } }[];
        };
        if (chunk.error?.message && !errorDetail) {
          errorDetail = String(chunk.error.message).slice(0, 200);
        }
        out +=
          readContentField(chunk.choices?.[0]?.delta?.content) ||
          readContentField(chunk.choices?.[0]?.message?.content);
      } catch {
        // Baris parsial / bukan JSON — dilewati.
      }
    }
    return { text: out, errorDetail };
  }
}

/**
 * Baca alasan kegagalan dari respons non-2xx provider OpenAI-compatible.
 * Diutamakan field `error.code` (mis. "model_not_found", "invalid_api_key"):
 * pendek, diagnostic, dan tidak membocorkan rahasia — langsung masuk ke meta SSE
 * `fallbackReason` di route /api/retrobot agar admin segera tahu penyebabnya.
 * Jatuh ke `status_<http>` bila body tak terbaca/ter-parse (mis. proxy buta).
 */
async function readUpstreamError(res: Response, fallback: string): Promise<string> {
  try {
    const raw = await res.text();
    const code = (JSON.parse(raw) as { error?: { code?: unknown } })?.error?.code;
    if (typeof code === "string" && code.trim()) return code.trim().slice(0, 64);
    // Beberapa relay memakai code NUMERIK (mis. {"error":{"code":404}}).
    if (typeof code === "number" && Number.isFinite(code)) {
      return String(code).slice(0, 64);
    }
    return fallback;
  } catch {
    return fallback;
  }
}

/**
 * Temukan model yang BENAR-BENAR dilayani gateway ini lewat GET /models
 * dengan key yang sama. Laporan 24 Des 2026 membuktikan nama model tebakan
 * (deepseek-v4.1-flash, bahkan deepseek-flash) bisa sama-sama ditolak
 * model_not_found oleh relay custom — daftar provider adalah satu-satunya
 * sumber kebenaran. Pilihan diutamakan model chat hemat keluarga yang sama,
 * lalu flash/mini/lite; model embedding/gambar/audio disingkirkan.
 * Cache per baseUrl 10 menit agar kegagalan beruntun tidak membanjiri
 * provider. Tidak pernah throw; gagal → null (fallback lokal).
 */
const discoveredModelCache = new Map<string, { model: string | null; at: number }>();

export function pickDiscoveredModel(ids: string[], exclude: string[]): string | null {
  const banned = /embed|image|audio|whisper|tts|rerank|moderation|dall|flux|stable-diffusion/i;
  const usable = ids
    .map((id) => id.trim())
    .filter((id) => id && !banned.test(id) && !exclude.includes(id));
  if (!usable.length) return null;
  const score = (id: string): number => {
    const lower = id.toLowerCase();
    let value = 0;
    if (lower.includes("deepseek")) value += 40;
    if (lower.includes("flash")) value += 25;
    if (lower.includes("chat")) value += 20;
    if (lower.includes("mini") || lower.includes("lite") || lower.includes("luna")) value += 15;
    if (lower.includes("gemini")) value += 10;
    if (lower.includes("llama") || lower.includes("qwen")) value += 5;
    if (lower.includes("pro") || lower.includes("opus") || lower.includes("max")) value -= 20;
    return value;
  };
  return [...usable].sort((a, b) => score(b) - score(a))[0];
}

async function discoverAvailableModel(
  baseUrl: string,
  apiKey: string,
  exclude: string[]
): Promise<string | null> {
  const cached = discoveredModelCache.get(baseUrl);
  if (cached && Date.now() - cached.at < 10 * 60_000) {
    return cached.model && !exclude.includes(cached.model) ? cached.model : null;
  }
  let model: string | null = null;
  try {
    const res = await fetch(`${baseUrl}/models`, {
      method: "GET",
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(5_000),
    });
    if (res.ok) {
      const data = (await res.json()) as { data?: { id?: string }[] };
      model = pickDiscoveredModel(
        (data.data || []).map((entry) => entry.id || ""),
        exclude
      );
    }
  } catch {
    model = null;
  }
  discoveredModelCache.set(baseUrl, { model, at: Date.now() });
  return model;
}

/**
 * Panggil chat completions non-streaming. Menerima prompt string (dibungkus
 * user tunggal) atau array ChatMessage (system + user + riwayat).
 * Tidak pernah throw.
 */
export async function submitToOpenAI(
  prompt: string | ChatMessage[],
  options: OpenAICallOptions = {}
): Promise<OpenAIResult> {
  const cfg = options.config;
  const apiKey = cfg?.apiKey || process.env.OPENAI_API_KEY || "";
  if (isPlaceholderKey(apiKey)) return { success: false, text: "" };
  const baseUrl = cfg?.baseUrl || getOpenAIBaseUrl();
  const model = cfg?.model || getOpenAIModel();
  // Default 300 token / 2000 char untuk jawaban bot; Redaksi memakai nilai lebih
  // besar lewat opsi (draft konten panjang) — pemanggil lama tak terpengaruh.
  const maxTokens = options.maxTokens ?? 300;
  const maxChars = options.maxChars ?? 2000;
  const timeoutMs = options.timeoutMs ?? 30_000;

  const messages: ChatMessage[] =
    typeof prompt === "string"
      ? [
          {
            role: "system",
            content:
              "You are Sigit_Bot, a retro Windows 95-era assistant for a portfolio website. Answer concisely (max 5 sentences).",
          },
          { role: "user", content: prompt.slice(0, maxChars) },
        ]
      : [
          ...prompt.filter((m) => m.role === "system"),
          ...prompt.filter((m) => m.role !== "system").slice(-9),
        ];

  const runAttempt = async (
    withStream: boolean,
    tryModel: string = model
  ): Promise<OpenAIResult> => {
    const payloadBody: Record<string, unknown> = {
      model: tryModel,
      messages,
      max_tokens: maxTokens,
      temperature: 0.4,
    };
    if (withStream) payloadBody.stream = true;

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payloadBody),
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!response.ok) {
      const raw = await response.text().catch(() => "");
      const detail = sanitizeProviderError(raw, apiKey);
      // Utamakan error.code provider (model_not_found dsb.) agar retry
      // model cadangan dan diagnosis admin akurat.
      let code = "";
      try {
        const parsed = JSON.parse(raw) as { error?: { code?: unknown } };
        if (typeof parsed.error?.code === "string") code = parsed.error.code.trim();
      } catch {
        // body bukan JSON — jatuh ke status HTTP di bawah.
      }
      return {
        success: false,
        text: "",
        reason: code || `status_${response.status}`,
        detail,
      };
    }

    const extracted = extractChatContent(await response.text());
    if (isProviderNoticeText(extracted.text)) {
      return { success: false, text: "", reason: "quota_exceeded" };
    }
    if (!extracted.text.trim()) {
      return {
        success: false,
        text: "",
        reason: "empty_cloud",
        detail: extracted.errorDetail
          ? sanitizeProviderError(extracted.errorDetail, apiKey)
          : undefined,
      };
    }
    return { success: true, text: extracted.text.trim().slice(0, maxChars) };
  };

  try {
    let first = await runAttempt(false);
    // Model terkonfigurasi tidak dikenal provider (nama basi/alias salah):
    // coba model cadangan keluarga yang sama dengan key yang sama sebelum
    // menyerah ke jawaban lokal.
    if (
      !first.success &&
      (first.reason === "model_not_found" || first.reason === "status_404")
    ) {
      const tried = [model];
      for (const candidate of cloudModelFallbacks(model)) {
        tried.push(candidate);
        const retried = await runAttempt(false, candidate);
        if (retried.success) return retried;
        first = retried;
        if (
          retried.reason !== "model_not_found" &&
          retried.reason !== "status_404"
        ) {
          break;
        }
      }
      // Nama tebakan habis: tanya daftar model provider sendiri.
      if (
        first.reason === "model_not_found" ||
        first.reason === "status_404"
      ) {
        const discovered = await discoverAvailableModel(baseUrl, apiKey, tried);
        if (discovered) {
          const retried = await runAttempt(false, discovered);
          if (retried.success) return retried;
          first = retried;
        }
      }
      return first;
    }
    if (first.success) return first;
    // Sejumlah relay OpenAI-compatible (mis. gateway SSE-only) membalas HTTP 200
    // dengan `choices: []` / completion_tokens 0 jika `stream: true` tidak dikirim.
    // Retry otomatis sekali dengan `stream: true` sebelum menyerah sebagai empty_cloud.
    if (first.reason === "empty_cloud" && !first.detail) {
      const streamed = await runAttempt(true);
      if (streamed.success || streamed.reason !== "empty_cloud") {
        return streamed;
      }
      return streamed;
    }
    return first;
  } catch {
    return { success: false, text: "", reason: "network" };
  }
}

/**
 * Streaming chat completions. Mengembalikan ReadableStream berisi SSE mentah
 * `data: {...}\n\n` sebagaimana dikirim OpenAI (choices[].delta.content).
 * Pemanggil (route handler) bertanggung jawab mem-parse & meneruskan ke client.
 * Tidak pernah throw: pada gagal, stream berisi satu event error lalu selesai.
 */
export function submitToOpenAIStream(
  messages: ChatMessage[],
  options: OpenAIStreamOptions & OpenAICallOptions = {}
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const cfg = options.config;
  const apiKey = cfg?.apiKey || process.env.OPENAI_API_KEY || "";
  const baseUrl = cfg?.baseUrl || getOpenAIBaseUrl();
  const model = cfg?.model || getOpenAIModel();

  return new ReadableStream({
    async start(controller) {
      // Fail-closed: key placeholder/kosong → stream error yang bisa
      // ditangani route sebagai fallback ke jawaban lokal.
      if (isPlaceholderKey(apiKey)) {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ error: "unconfigured" })}\n\n`)
        );
        controller.close();
        return;
      }

      const attempt = (tryModel: string) =>
        fetch(`${baseUrl}/chat/completions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: tryModel,
            // System prompt selalu di depan; riwayat percakapan menyusul.
            messages: [
              ...messages.filter((m) => m.role === "system"),
              ...messages.filter((m) => m.role !== "system").slice(-9),
            ],
            max_tokens: options.maxTokens ?? 300,
            temperature: 0.4,
            stream: true,
          }),
          signal: options.signal,
        });

      let upstream: Response;
      try {
        upstream = await attempt(model);
        // Model tidak dikenal provider: coba model cadangan keluarga yang
        // sama (key sama, tanpa biaya/provider baru) sebelum fallback lokal.
        if (!upstream.ok) {
          const reason = await readUpstreamError(
            upstream.clone(),
            `status_${upstream.status}`
          );
          if (reason === "model_not_found" || upstream.status === 404) {
            const tried = [model];
            for (const candidate of cloudModelFallbacks(model)) {
              tried.push(candidate);
              const retried = await attempt(candidate);
              upstream = retried;
              if (retried.ok && retried.body) break;
            }
            if (!upstream.ok) {
              // Nama tebakan habis: tanya daftar model provider sendiri.
              const discovered = await discoverAvailableModel(
                baseUrl,
                apiKey,
                tried
              );
              if (discovered) upstream = await attempt(discovered);
            }
          }
        }
      } catch {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ error: "network" })}\n\n`)
        );
        controller.close();
        return;
      }

      if (!upstream.ok || !upstream.body) {
        // Teruskan alasan gagal yang sebenarnya: hampir semua gateway/relay
        // OpenAI-compatible membalas {error:{code,message}} yang sangat
        // diagnostic (mis. "model_not_found", "invalid_api_key"). code-nya
        // (string pendek, tak menyimpan rahasia) naik ke route → meta SSE
        // fallbackReason, agar admin langsung tahu kenapa jatuh ke lokal.
        // Jatuh ke status_<http> bila body tak terbaca (mis. proxy buta).
        const reason = await readUpstreamError(upstream, `status_${upstream.status}`);
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ error: reason })}\n\n`)
        );
        controller.close();
        return;
      }

      const reader = upstream.body.getReader();
      // Tahan chunk awal sampai teks delta cukup untuk memastikan ini bukan
      // pemberitahuan kuota provider yang menyamar jadi jawaban. Bila iya,
      // kirim event error agar route jatuh ke jawaban lokal.
      const decoder = new TextDecoder();
      let held: Uint8Array[] = [];
      let heldText = "";
      let released = false;
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          if (released) {
            controller.enqueue(value);
            continue;
          }
          held.push(value);
          heldText += extractChatContent(decoder.decode(value, { stream: true })).text;
          if (isProviderNoticeText(heldText)) {
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ error: "quota_exceeded" })}\n\n`
              )
            );
            held = [];
            released = true;
            await reader.cancel().catch(() => undefined);
            break;
          }
          if (heldText.trim().length >= 80) {
            for (const chunk of held) controller.enqueue(chunk);
            held = [];
            released = true;
          }
        }
        if (!released) {
          if (isProviderNoticeText(heldText)) {
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ error: "quota_exceeded" })}\n\n`
              )
            );
          } else {
            for (const chunk of held) controller.enqueue(chunk);
          }
        }
      } catch {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ error: "aborted" })}\n\n`)
        );
      } finally {
        controller.close();
      }
    },
  });
}
