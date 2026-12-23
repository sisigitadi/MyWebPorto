import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 60;
import { getProfile, getServices, getProjects, getArticles, getProducts, getCertificates, getTestimonials } from "@/lib/actions";
import { getStoreConfig } from "@/lib/order-actions";
import { annotateRupiahPrices } from "@/lib/price-words";
import { queryAIEngine,
  appendPortfolioLink, detectLanguage, type EngineContext } from "@/lib/ai-engine";
import { buildCloudMessages, getGeminiFallbackModels, submitToGeminiMessages } from "@/lib/ai-provider";
import { submitToOpenAIStream } from "@/lib/ai-openai";
import { submitToAnthropic } from "@/lib/ai-anthropic";
import { resolveCloudAIConfig, getAnswerStyleBudget } from "@/lib/cloud-ai-config";
import { isPlaceholderKey } from "@/lib/env";
import { getApiStyle } from "@/lib/ai-providers";
import { resolveFeatures } from "@/lib/features-config";
import { rateLimit, cleanupRateLimits } from "@/lib/rate-limit";
import { extractClientIp } from "@/lib/client-ip";
import { isPublished, PUBLIC_AI_ARTICLE_LIMIT, PUBLIC_AI_CONTEXT_LIMIT } from "@/lib/public-catalog";
import {
  curatedAnswerText,
  getCuratedKnowledge,
  matchCuratedKnowledge,
  recordBotQa,
} from "@/lib/bot-curation";
import {
  getWhatsAppBotFaqs,
  detectAndLookupInvoice,
  findDirectFAQMatch,
} from "@/lib/whatsapp-bot/wa-knowledge";

// Hardening: endpoint publik (pengunjung anon) — rate-limit ketat, input dibatasi,
// prompt hanya katalog publik. Sama filosofinya dengan askSigitBot di actions.ts.
const POST_LIMIT = 20; // chat percakapan: lebih longgar daripada terminal (10)
const POST_WINDOW_MS = 5 * 60_000;
const MAX_BODY_BYTES = 10_000;
const MAX_INPUT_CHARS = 500;
const MAX_HISTORY = 4; // pasang user+assistant terakhir

// Streaming butuh Node runtime (ReadableStream fetch), bukan Edge.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

/**
 * Konteks halaman untuk model cloud: aplikasi SigitOS yang sedang dibuka
 * pengunjung. Membantu jawaban tetap relevan dengan apa yang dilihatnya.
 * String pendek (satu baris) agar tidak boros token.
 */
async function timeoutValue<T>(p: Promise<T>, ms: number, fallback: T): Promise<T> {
  return Promise.race([p.catch(() => fallback), new Promise<T>((r) => setTimeout(() => r(fallback), ms))]);
}

async function cachedOrFresh<T>(cached: () => Promise<T>, fresh: () => Promise<T>, fallback: T): Promise<T> {
  // Anggaran latensi bot maks ~3 detik, prioritas cache: baca segar 8 getter
  // paralel membuat pool DB (max 2) antre dan jawaban katalog deterministik
  // terukur 3,1-4,2 dtk live. Cache data publik dibuang (tag site-data)
  // setiap mutasi admin, jadi cache-first tetap mutakhir sesudah edit admin;
  // fresh hanya bila cache kosong/gagal, keduanya dibatasi waktu.
  const value = await timeoutValue(cached(), 900, fallback);
  const empty = Array.isArray(value) ? value.length === 0 : !value;
  return empty ? timeoutValue(fresh(), 1500, fallback) : value;
}

function appContextLine(app: string, lang: "id" | "en"): string {
  const known: Record<string, string> = {
    profil: lang === "en" ? "Profile" : "Profil",
    layanan: lang === "en" ? "Services" : "Layanan",
    proyek: lang === "en" ? "Projects" : "Proyek",
    sertifikat: lang === "en" ? "Certificates" : "Sertifikat",
    toko: lang === "en" ? "Store" : "Toko",
    testimoni: lang === "en" ? "Reviews" : "Testimoni",
    artikel: lang === "en" ? "Articles" : "Artikel",
    kontak: lang === "en" ? "Contact" : "Kontak",
    terminal: "Terminal",
  };
  const label = known[app.toLowerCase()];
  if (!label) return "";
  return lang === "en"
    ? `[Context: the visitor is currently viewing the "${label}" page of this portfolio.]`
    : `[Konteks: pengunjung sedang membuka halaman "${label}" dari portofolio ini.]`;
}

/**
 * POST /api/retrobot
 * Body: { text: string, lang?: "id"|"en", history?: ChatTurn[] }
 *
 * SSE: event meta (source/model/intent) → event delta {"t"} → event done.
 * Selalu selesai dengan done/error agar client tidak menggantung.
 */
export async function POST(req: NextRequest) {
  // Gate feature flag (settings.features): "asisten AI retro" adalah satu
  // kesatuan — permintaan langsung ke endpoint tetap harus ditolak walau
  // widget client sudah di-return null (spec §5: client gate saja tidak
  // cukup). Diletakkan paling atas (sebelum parsing body & rate-limit) agar
  // penolakan murah dan cepat.
  const features = await timeoutValue(resolveFeatures(), 700, { enable_terminal: true } as Awaited<ReturnType<typeof resolveFeatures>>);
  if (!features.enable_terminal) {
    return NextResponse.json(
      { error: "Fitur terminal sedang dinonaktifkan." },
      { status: 404 }
    );
  }

  const ip = extractClientIp(req.headers, "unknown");
  const rl = rateLimit(`retrobot:${ip}`, POST_LIMIT, POST_WINDOW_MS);
  cleanupRateLimits();

  if (!rl.allowed) {
    return NextResponse.json(
      { error: "rate_limited" },
      {
        status: 429,
        headers: { "Retry-After": String(Math.ceil(rl.resetInMs / 1000)) },
      }
    );
  }

  // Parse + validasi body (fail-closed, tidak pernah 500).
  let text = "";
  let lang: "id" | "en" = "id";
  let history: ChatTurn[] = [];
  let app = "";
  try {
    const rawBody = await req.text();
    if (rawBody.length > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "payload_too_large" }, { status: 413 });
    }
    if (rawBody) {
      const body = JSON.parse(rawBody) as {
        text?: unknown;
        lang?: unknown;
        history?: unknown;
        app?: unknown;
      };
      text = String(body.text ?? "").trim().slice(0, MAX_INPUT_CHARS);
      if (body.lang === "en") lang = "en";
      app = String(body.app ?? "").trim().slice(0, 32);
      const hist = Array.isArray(body.history) ? body.history : [];
      history = hist
        .filter(
          (h): h is ChatTurn =>
            typeof h === "object" &&
            h !== null &&
            ((h as ChatTurn).role === "user" || (h as ChatTurn).role === "assistant")
        )
        .map((h) => ({
          role: h.role,
          content: String(h.content ?? "").slice(0, MAX_INPUT_CHARS),
        }))
        .slice(-MAX_HISTORY);
    }
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  if (!text) {
    return NextResponse.json({ error: "empty_input" }, { status: 400 });
  }

  // Resolve config cloud SEKALI dan mulai SEKARANG, paralel dengan
  // invoice/FAQ/katalog fresh di bawah. Cara lama — resolve berurutan
  // SETELAH 8 query katalog fresh, lalu isCloudAIConfigEnabled()
  // me-resolve ulang, masing-masing timeout 3 detik — membuat config
  // kalah antre pool DB (max 2) dan bot selalu jatuh ke lokal walau
  // cloud sebenarnya terkonfigurasi. Timeout 8 detik di sini tumpang
  // tindih dengan pemuatan konteks, bukan menambah latensi berurutan.
  const cloudCfgPromise: Promise<{
    cfg: Awaited<ReturnType<typeof resolveCloudAIConfig>>;
    timedOut: boolean;
  }> = Promise.race([
    resolveCloudAIConfig()
      .then((cfg) => ({ cfg, timedOut: false }))
      .catch(() => ({
        cfg: { provider: "off" } as Awaited<ReturnType<typeof resolveCloudAIConfig>>,
        timedOut: false,
      })),
    new Promise<{ cfg: Awaited<ReturnType<typeof resolveCloudAIConfig>>; timedOut: boolean }>(
      (resolve) =>
        setTimeout(
          () =>
            resolve({
              cfg: { provider: "off" } as Awaited<ReturnType<typeof resolveCloudAIConfig>>,
              timedOut: true,
            }),
          8000
        )
    ),
  ]);

  // Dahulukan config cloud sebelum query invoice/FAQ/katalog fresh:
  // query settings yang antre di belakang katalog adalah penyebab
  // config_timeout. Dengan cache instance, await ini biasanya instan.
  // Anggaran maks 0,5 dtk di titik ini: jawaban deterministik lokal tidak
  // boleh menunggu config cloud sampai 8 dtk; sisa resolve hanya ditunggu
  // penuh bila pertanyaan memang akan dieskalasi ke cloud (di bawah).
  let cloudCfgResult = await timeoutValue(cloudCfgPromise, 500, null);

  // 1. Cek Deteksi Nomor Invoice / Lacak Pesanan Langsung
  const invoiceReply = await timeoutValue(detectAndLookupInvoice(text), 1500, null);
  if (invoiceReply) {
    void recordBotQa({ surface: "retrobot", question: text, answer: "[status pesanan]", intent: "order_status", confidence: 1, source: "order", lang, ip });
    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(
          encoder.encode(`event: meta\ndata: ${JSON.stringify({ source: "local", model: "order-db", intent: "order_status" })}\n\n`)
        );
        controller.enqueue(
          encoder.encode(`event: delta\ndata: ${JSON.stringify({ t: invoiceReply })}\n\n`)
        );
        controller.enqueue(
          encoder.encode(`event: done\ndata: {}\n\n`)
        );
        controller.close();
      },
    });
    return new NextResponse(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  }

  // 2. Cek Jawaban Instan dari FAQ Kustom Admin
  const faqs = await timeoutValue(getWhatsAppBotFaqs(), 600, []);
  if (faqs.length) {
    const directFAQ = findDirectFAQMatch(text, faqs);
    if (directFAQ) {
      void recordBotQa({ surface: "retrobot", question: text, answer: directFAQ, intent: "faq", confidence: 0.95, source: "faq", lang, ip });
      const encoder = new TextEncoder();
      const stream = new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(
            encoder.encode(`event: meta\ndata: ${JSON.stringify({ source: "local", model: "faq-db", intent: "faq" })}\n\n`)
          );
          controller.enqueue(
            encoder.encode(`event: delta\ndata: ${JSON.stringify({ t: directFAQ })}\n\n`)
          );
          controller.enqueue(
            encoder.encode(`event: done\ndata: {}\n\n`)
          );
          controller.close();
        },
      });
      return new NextResponse(stream, {
        headers: {
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive",
        },
      });
    }
  }

  // 2b. Pengetahuan kurasi Anchi (monitor & kurasi hybrid): jawaban
  // faktual dari isi publik situs, deterministik + tombol link.
  const curatedRows = await timeoutValue(getCuratedKnowledge(), 600, []);
  const curatedHit = curatedRows.length ? matchCuratedKnowledge(text, curatedRows) : null;
  if (curatedHit) {
    const cLang = detectLanguage(text, lang);
    const cText = annotateRupiahPrices(curatedAnswerText(curatedHit, cLang));
    void recordBotQa({ surface: "retrobot", question: text, answer: cText, intent: "curated", confidence: 1, source: "curated", lang: cLang, ip });
    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode(`event: meta\ndata: ${JSON.stringify({ source: "local", model: "curated", intent: "curated" })}\n\n`));
        controller.enqueue(encoder.encode(`event: delta\ndata: ${JSON.stringify({ t: cText })}\n\n`));
        controller.enqueue(encoder.encode(`event: done\ndata: {}\n\n`));
        controller.close();
      },
    });
    return new NextResponse(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  }

  // Deteksi bahasa dari input pengguna agar jawaban selaras dengan input
  // (mis. UI dalam ID tapi input dalam EN -> dijawab EN, dan sebaliknya).
  const effectiveLang = detectLanguage(text, lang);

  // Konteks live terpadu: portofolio, produk digital, dan rekening toko.
  let ctx: EngineContext;
  try {
    const [profile, services, projects, articles, products, certificates, testimonials, storeConfig] = await Promise.all([
      cachedOrFresh(() => getProfile(), () => getProfile({ fresh: true }), { name: "Sigit Adi Irianto", headline: "Artificial Intelligence | Cybersecurity", bio: "", location: "Jakarta, Indonesia", email: "x@sigitadi.id", availableForHire: true, skills: [] } as unknown as Awaited<ReturnType<typeof getProfile>>),
      cachedOrFresh(() => getServices(), () => getServices({ fresh: true }), []),
      cachedOrFresh(() => getProjects(), () => getProjects({ fresh: true }), []),
      cachedOrFresh(() => getArticles(), () => getArticles({ fresh: true }), []),
      cachedOrFresh(() => getProducts(), () => getProducts({ fresh: true }), []).catch(() => []),
      cachedOrFresh(() => getCertificates(), () => getCertificates({ fresh: true }), []).catch(() => []),
      cachedOrFresh(() => getTestimonials(), () => getTestimonials({ fresh: true }), []).catch(() => []),
      cachedOrFresh(() => getStoreConfig(), () => getStoreConfig({ fresh: true }), null),
    ]);
    ctx = {
      ownerName: profile.name,
      headline: profile.headline,
      headlineEn: profile.headlineEn,
      bio: profile.bio,
      bioEn: profile.bioEn,
      location: profile.location,
      email: profile.email,
      // Tanpa phone: RetroBot tampil di semua halaman publik (termasuk
      // layanan yang kontaknya email-only). Nomor WhatsApp hanya di kontak
      // homepage; terminal homepage memakai jalur askSigitBot terpisah.
      phone: undefined,
      availableForHire: profile.availableForHire,
      skills: profile.skills || [],
      socialLinks: profile.socialLinks,
      services: services
        .filter(isPublished)
        .map((s) => (effectiveLang === "en" ? s.titleEn || s.title : s.title)),
      servicesEn: services
        .filter(isPublished)
        .map((s) => s.titleEn || s.title),
      projects: projects
        .filter(isPublished)
        .slice(0, PUBLIC_AI_CONTEXT_LIMIT)
        .map((p) => ({
          title: effectiveLang === "en" ? p.titleEn || p.title : p.title,
          titleEn: p.titleEn,
          slug: p.slug,
        })),
      articles: articles
        .filter(isPublished)
        .slice(0, PUBLIC_AI_ARTICLE_LIMIT)
        .map((a) => ({
          title: effectiveLang === "en" ? a.titleEn || a.title : a.title,
          titleEn: a.titleEn,
          slug: a.slug,
          summary: a.summary || undefined,
          summaryEn: a.summaryEn || undefined,
          tags: a.tags || [],
          date: a.publishAt || a.createdAt,
        })),
      products: products
        .filter(isPublished)
        .slice(0, PUBLIC_AI_CONTEXT_LIMIT)
        .map((p) => ({
          title: effectiveLang === "en" ? p.titleEn || p.title : p.title,
          titleEn: p.titleEn || undefined,
          priceIdr: (typeof p.priceAmount === "number" && p.priceAmount > 0) ? p.priceAmount : undefined,
          priceUsd: undefined,
          slug: p.slug || undefined,
        })),
      certificates: certificates
        .filter(isPublished)
        .slice(0, PUBLIC_AI_CONTEXT_LIMIT)
        .map((c) => ({
          title: effectiveLang === "en" ? c.titleEn || c.title : c.title,
          titleEn: c.titleEn,
          category: c.category,
          role: effectiveLang === "en" ? c.roleEn || c.role : c.role,
          issuer: effectiveLang === "en" ? c.issuerEn || c.issuer : c.issuer,
          issuedDate: c.issuedDate,
          topic: effectiveLang === "en" ? c.topicEn || c.topic : c.topic,
        })),
      testimonials: testimonials.filter(isPublished).slice(0, PUBLIC_AI_CONTEXT_LIMIT).map((t) => ({
        clientName: t.clientName,
        clientRole: effectiveLang === "en" ? t.clientRoleEn || t.clientRole : t.clientRole,
        content: effectiveLang === "en" ? t.contentEn || t.content : t.content,
        rating: t.rating,
      })),
      bankAccounts: (storeConfig?.bankAccounts || []).filter((b) => b.isActive !== false),
    };
  } catch {
    return NextResponse.json({ error: "context_error" }, { status: 500 });
  }

  const local = queryAIEngine(text, ctx, effectiveLang);
  // Config efektif (pengaturan admin menimpa env) dari promise paralel di
  // atas — satu resolve untuk cek enabled DAN panggilan cloud, agar
  // key/model konsisten dan tidak ada resolve kedua yang timeout sendiri.
  const deterministicEarly = ["out_of_scope","fuzzy_catalog","products_store","catalog_item","articles_blog","article_detail"].includes(local.intent) || /\b(berapa|harga|price|cost)\b/i.test(text);
  if (!cloudCfgResult) {
    cloudCfgResult = deterministicEarly
      ? await timeoutValue(cloudCfgPromise, 300, { cfg: { provider: "off" } as Awaited<ReturnType<typeof resolveCloudAIConfig>>, timedOut: true })
      : await cloudCfgPromise;
  }
  const { cfg: cloudCfg, timedOut: cloudConfigTimedOut } = cloudCfgResult;
  const cloudConfigured = cloudCfg.provider !== "off" && !isPlaceholderKey(cloudCfg.apiKey);
  const cloudReason = cloudConfigTimedOut
    ? "config_timeout"
    : cloudCfg.provider === "off"
      ? "provider_off"
      : !cloudConfigured
        ? "key_missing"
        : "";
  const deterministic = deterministicEarly;
  const cloudEnabled = !deterministic && cloudConfigured;

  // Saat Cloud AI aktif, SELALU eskalasi ke model cloud — mesin lokal (TF-IDF)
  // hanya dipakai sebagai fallback bila cloud gagal (ditangsi di catch bawah).
  // Catatan: ambang 0.99 sebelumnya rapuh karena scoreIntent menambah +0.5 per
  // token yang cocok, jadi pertanyaan kaya kata kunci (mis. "siapa sigit, keahlian,
  // proyek, layanan, kontak?") bisa menempuh 8+ kecocokan → confidence 1.0 dan
  // TETAP dilayani lokal. Eskalasi langsung menjamin jawaban selalu natural saat
  // cloud aktif. Saat cloud mati: perilaku lama tetap, lokal-first ambang 0.55.

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const emit = (event: string, data: unknown) => {
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
        );
      };

      if (!cloudEnabled) {
        emit("meta", {
          source: "local",
          model: "tfidf-local",
          intent: local.intent,
          confidence: local.confidence,
          // Bedakan "jawaban lokal deterministik, cloud siap" dari
          // "cloud memang mati/timeout" agar badge status tidak selalu
          // terbaca LOKAL seolah cloud tidak pernah aktif.
          cloudEnabled: cloudConfigured,
          cloudProvider: cloudCfg.provider,
          deterministic,
          fallback: !deterministic && !cloudConfigured,
          fallbackReason: !deterministic && !cloudConfigured ? cloudReason : undefined,
        });
        void recordBotQa({ surface: "retrobot", question: text, answer: local.text, intent: local.intent, confidence: local.confidence, source: "local", lang: effectiveLang, ip, fallbackReason: !deterministic && !cloudConfigured ? cloudReason : undefined });
        const words = local.text.split(/(\s+)/);
        for (const w of words) {
          emit("delta", { t: w });
        }
        emit("done", {});
        controller.close();
        return;
      }

      // Eskalasi cloud (streaming) untuk pertanyaan bebas di luar intent utama.
      emit("meta", {
        source: "cloud",
        cloudEnabled: true,
        model: cloudCfg.model,
        provider: cloudCfg.provider,
        intent: local.intent,
        confidence: local.confidence,
      });

      // Urutan chat: system → riwayat (user/assistant bergantian) → user saat ini.
      const [sys, user] = buildCloudMessages(text, ctx, effectiveLang, {
        systemPrompt: cloudCfg.systemPrompt,
        answerStyle: cloudCfg.answerStyle,
      });
      // Konteks halaman: aplikasi SigitOS yang sedang dibuka pengunjung, agar
      // jawaban relevan (mis. "proyek" → sebut proyek unggulan).
      const appLine = appContextLine(app, effectiveLang);
      const langEnforce =
        effectiveLang === "en"
          ? "[MANDATORY: Answer strictly in natural English with a relaxed, witty tone. The visitor asked in English.]"
          : "[WAJIB: Jawab sepenuhnya dalam Bahasa Indonesia yang santai dan sedikit humoris. Pengunjung bertanya dalam Bahasa Indonesia.]";
      const messages = [
        sys,
        ...history.map((h) => ({ role: h.role, content: h.content })),
        appLine ? { role: "user" as const, content: appLine } : null,
        { role: "user" as const, content: `${langEnforce}\n\n${user.content}` },
      ].filter((m): m is { role: "user" | "system" | "assistant"; content: string } => m !== null);

      let sentAny = false;
      let cloudText = "";
      // Alasan kegagalan cloud (string generic, tanpa membocorkan key) untuk
      // meta fallback — membantu admin mendiagnosis kenapa RetroBot jatuh ke
      // lokal: mis. "status_401" (key salah/expired) atau "status_429" (quota).
      let cloudError = "";
      try {
        const style = getApiStyle(cloudCfg.provider);
        if (style === "openai-chat") {
          // Satu-satunya gaya yang menyediakan SSE OpenAI-compatible.
          const budget = getAnswerStyleBudget(cloudCfg.answerStyle);
          const upstream = submitToOpenAIStream(messages, {
            config: cloudCfg,
            maxTokens: budget.tokens,
          });
          const reader = upstream.getReader();
          const decoder = new TextDecoder();
          let buffer = "";

          for (;;) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            // Parse SSE baris penuh saja; sisa tetap di buffer.
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";
            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed.startsWith("data:")) continue;
              const payload = trimmed.slice(5).trim();
              if (payload === "[DONE]") continue;
              try {
                const json = JSON.parse(payload);
                if (json.error) {
                  // Key tidak terkonfigurasi / upstream gagal → fallback lokal.
                  cloudError = String(json.error);
                  throw new Error(cloudError);
                }
                const delta: string = json.choices?.[0]?.delta?.content ?? "";
                if (delta) cloudText += delta;
              } catch (e) {
                // JSON parsial / error → hentikan upstream, fallback lokal.
                reader.cancel().catch(() => {});
                cloudError = cloudError || (e instanceof Error ? e.message : "parse_error");
                throw new Error(cloudError);
              }
            }
          }

          if (!cloudText.trim()) {
            cloudError = "empty_stream";
            throw new Error("empty_stream");
          }
          // Buffer dulu: anotasi harga butuh angka utuh, chunk stream bisa
          // memotong Rp6.000.000 di tengah dan model sering menghilangkan
          // bacaan katanya. Emit sesudah annotate agar selalu benar.
          sentAny = true;
          const finalCloudText = appendPortfolioLink(annotateRupiahPrices(cloudText), text, ctx, effectiveLang, local.intent);
          void recordBotQa({ surface: "retrobot", question: text, answer: finalCloudText, intent: local.intent, confidence: local.confidence, source: "cloud", lang: effectiveLang, ip });
          for (const w of finalCloudText.split(/(\s+)/)) emit("delta", { t: w });
        } else {
          // Gemini & Anthropic tidak menyediakan SSE OpenAI-compatible:
          // panggilan non-streaming, hasil dipecah per kata untuk efek ketik
          // (kontrak SSE ke client tetap persis sama, termasuk fallback).
          //
          // Ketiga gaya kini menerima `messages` yang SAMA: persona katalog +
          // riwayat chat + konteks halaman (appLine) diteruskan ke Gemini juga.
          // (Sebelumnya cabang Gemini memakai buildCloudPrompt string tunggal
          //  → eskalasi Gemini single-turn. submitToGeminiMessages memetakan
          //  assistant → "model" dan melekatkan "system" ke user pertama.)
          // Budget jawaban per answerStyle (satu sumber kebenaran bersama
          // submitToCloud / askSigitBot di actions.ts). Default ai-provider
          // (300 token / 2000 char) terlalu kecil untuk model flash keluarga
          // 2.5+: token "thinking" ikut terhitung di maxOutputTokens, sehingga
          // reasoning memakan hampir seluruh budget dan teks yang terlihat
          // terpotong (finishReason MAX_TOKENS → jawaban RetroBot hanya ~30-35
          // char).
          const budget = getAnswerStyleBudget(cloudCfg.answerStyle);
          const answer =
            style === "anthropic"
              ? await submitToAnthropic(messages, {
                  config: cloudCfg,
                  maxTokens: budget.tokens,
                  maxChars: budget.chars,
                })
              : await submitToGeminiMessages(messages, {
                  config: cloudCfg,
                  maxOutputTokens: budget.tokens,
                  maxChars: budget.chars,
                  // Sebelum jatuh ke jawaban lokal, coba model cadangan bila
                  // model aktif kena 429 (quota habis) / 503 (overload).
                  // Quota Gemini per-model, jadi cadangan biasanya masih bisa
                  // menjawab — sesuai permintaan: utamakan cloud daripada
                  // TF-IDF lokal selama masih ada model yang sehat.
                  fallbackModels: getGeminiFallbackModels(cloudCfg.model),
                });
          if (!answer.success || !answer.text.trim()) {
            // reason dari provider (status_429 quota, status_503 overload,
            // network, empty_cloud) jauh lebih diagnostik daripada hardcoded
            // "empty_cloud" — langsung dipakai sebagai fallbackReason meta.
            cloudError = answer.reason || "empty_cloud";
            throw new Error(cloudError);
          }
          // Bila model aktif kena 429/503 dan berhasil dijawab oleh model
          // cadangan, koreksi meta SSE: event meta pertama (di atas) masih
          // mencantumkan model aktif. Client memakai meta ini untuk state
          // source/badge, jaga agar model di stream tetap akurat.
          const retriedModel = "model" in answer ? answer.model : undefined;
          if (retriedModel && retriedModel !== cloudCfg.model) {
            emit("meta", {
              source: "cloud",
              cloudEnabled: true,
              model: retriedModel,
              provider: cloudCfg.provider,
              intent: local.intent,
              confidence: local.confidence,
            });
          }
          sentAny = true;
          const finalCloudText = appendPortfolioLink(annotateRupiahPrices(answer.text), text, ctx, effectiveLang, local.intent);
          void recordBotQa({ surface: "retrobot", question: text, answer: finalCloudText, intent: local.intent, confidence: local.confidence, source: "cloud", lang: effectiveLang, ip });
          for (const w of finalCloudText.split(/(\s+)/)) emit("delta", { t: w });
        }
        emit("done", {});
      } catch {
        // Fallback: kirim jawaban lokal (sudah pasti ada, bisa kosong → generic).
        const fallback = local.text || (effectiveLang === "en"
          ? "I couldn't reach the cloud model, but I'm still here. Try asking about skills, projects, services, or contact."
          : "Saya tidak dapat menjangkau model cloud, tapi saya tetap di sini. Coba tanyakan tentang keahlian, proyek, layanan, atau kontak.");
        if (!sentAny) {
          // Belum ada output cloud sama sekali → ganti meta ke local.
          emit("meta", {
            source: "local",
            cloudEnabled: true,
            model: "tfidf-local",
            intent: local.intent,
            confidence: local.confidence,
            fallback: true,
            // Alasan gagal cloud (generic, tidak membocorkan key): mis.
            // "status_401" (key salah/expired), "status_429" (quota habis),
            // "network", "unconfigured", "empty_stream", dsb.
            fallbackReason: cloudError || "unknown",
          });
          void recordBotQa({ surface: "retrobot", question: text, answer: fallback, intent: local.intent, confidence: local.confidence, source: "local", lang: effectiveLang, ip, fallbackReason: cloudError || "unknown" });
          for (const w of fallback.split(/(\s+)/)) emit("delta", { t: w });
        } else {
          // Sudah ada sebagian → cukup tutup, jangan campur jawaban.
        }
        emit("done", {});
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      // Vercel/nginx: jangan buffer, agar token mengalir seketika.
      "X-Accel-Buffering": "no",
      Connection: "keep-alive",
    },
  });
}

// GET sengaja dimatikan: endpoint AI publik tidak boleh dipanggil tanpa body.
export async function GET() {
  return NextResponse.json(
    { error: "Method not allowed. Use POST." },
    { status: 405 }
  );
}
