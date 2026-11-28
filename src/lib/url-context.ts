/**
 * Pengambil konteks URL referensi aman (SERVER-ONLY) untuk Redaksi & Tambah Proyek.
 *
 * Saat admin menulis brief yang menyebut URL (mis. `https://glossary.sigitadi.id/`),
 * modul ini membaca judul, meta description, heading, dan cuplikan teks halaman
 * publik tersebut agar AI menghasilkan deskripsi faktual tanpa mengarang.
 *
 * Pengamanan anti-SSRF:
 *  - Hanya skema http: / https: tanpa kredensial di URL.
 *  - Menolak hostname lokal/internal (localhost, *.local, *.internal) dan
 *    alamat IP privat/loopback/link-local/CGNAT setelah resolusi DNS.
 *  - Redirect diperiksa manual (maksimal 2 hop) dengan validasi ulang target.
 *  - Timeout ketat (6 detik) dan batas ukuran respons (2 MB).
 */
import dns from "node:dns/promises";
import net from "node:net";

export interface UrlContextItem {
  url: string;
  title: string;
  description: string;
  headings: string[];
  excerpt: string;
}

const MAX_URLS = 2;
const FETCH_TIMEOUT_MS = 6_000;
const MAX_BODY_BYTES = 2 * 1024 * 1024;
const MAX_REDIRECTS = 2;

/** Ekstrak maksimal 2 URL http/https unik dari teks brief. */
export function extractUrlsFromBrief(brief: string): string[] {
  const matches = (brief || "").match(/https?:\/\/[^\s<>"'`]+/gi) || [];
  const cleaned: string[] = [];
  const seen = new Set<string>();
  for (const raw of matches) {
    const url = raw.replace(/[),.;:!?]+$/, "");
    if (!url || seen.has(url)) continue;
    seen.add(url);
    cleaned.push(url);
    if (cleaned.length >= MAX_URLS) break;
  }
  return cleaned;
}

/** True bila IP (v4 atau v6) termasuk rentang privat, loopback, link-local, atau reserved. */
export function isDisallowedIp(ip: string): boolean {
  const normalized = (ip || "").trim().toLowerCase();
  if (!normalized) return true;

  if (normalized.startsWith("::ffff:")) {
    return isDisallowedIp(normalized.slice(7));
  }

  const version = net.isIP(normalized);
  if (version === 4) {
    const parts = normalized.split(".").map((p) => Number(p));
    if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
      return true;
    }
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64.0.0/10
    if (a === 169 && b === 254) return true; // Link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a >= 224) return true; // Multicast & reserved
    return false;
  }

  if (version === 6) {
    if (normalized === "::" || normalized === "::1") return true;
    if (normalized.startsWith("fc") || normalized.startsWith("fd")) return true; // ULA fc00::/7
    if (/^fe[89ab]/.test(normalized)) return true; // Link-local fe80::/10
    if (normalized.startsWith("ff")) return true; // Multicast
    return false;
  }

  return true;
}

/** Validasi URL & pastikan seluruh alamat IP hasil DNS bukan alamat privat. */
async function assertSafePublicUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error("URL tidak valid");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Hanya protokol HTTP/HTTPS yang diizinkan");
  }
  if (parsed.username || parsed.password) {
    throw new Error("Kredensial di dalam URL tidak diizinkan");
  }
  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    throw new Error("Hostname lokal/internal ditolak");
  }

  if (net.isIP(host)) {
    if (isDisallowedIp(host)) {
      throw new Error("Alamat IP privat/lokal ditolak");
    }
    return parsed;
  }

  const records = await dns.lookup(host, { all: true });
  if (!records.length || records.some((r) => isDisallowedIp(r.address))) {
    throw new Error("Target DNS mengarah ke IP privat/tidak valid");
  }
  return parsed;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, " ");
}

function stripTags(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function readMetaContent(html: string, attrName: string, attrValue: string): string {
  const re = new RegExp(
    `<meta[^>]*${attrName}=["']${attrValue}["'][^>]*content=["']([^"']*)["'][^>]*>|<meta[^>]*content=["']([^"']*)["'][^>]*${attrName}=["']${attrValue}["'][^>]*>`,
    "i"
  );
  const m = html.match(re);
  return stripTags(m?.[1] || m?.[2] || "");
}

/** Ekstrak ringkasan terstruktur dari dokumen HTML publik. */
export function parseHtmlContext(url: string, html: string): UrlContextItem {
  const rawTitle =
    html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ||
    readMetaContent(html, "property", "og:title");
  const title = stripTags(rawTitle).slice(0, 200);

  const description = (
    readMetaContent(html, "name", "description") ||
    readMetaContent(html, "property", "og:description")
  ).slice(0, 400);

  const headings: string[] = [];
  const seenH = new Set<string>();
  const hMatches = html.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi);
  for (const m of hMatches) {
    const clean = stripTags(m[1]).slice(0, 140);
    if (!clean || clean.includes("'+") || seenH.has(clean)) continue;
    seenH.add(clean);
    headings.push(clean);
    if (headings.length >= 15) break;
  }

  const withoutScripts = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ");
  const bodyHtml = withoutScripts.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1] || withoutScripts;
  const excerpt = stripTags(bodyHtml).slice(0, 3200);

  return { url, title, description, headings, excerpt };
}

/** Baca maksimal `MAX_BODY_BYTES` dari Response stream agar aman terhadap payload besar. */
async function readBoundedText(res: Response): Promise<string> {
  if (!res.body) return "";
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        total += value.byteLength;
        if (total > MAX_BODY_BYTES) {
          chunks.push(value.slice(0, Math.max(0, MAX_BODY_BYTES - (total - value.byteLength))));
          await reader.cancel().catch(() => {});
          break;
        }
        chunks.push(value);
      }
    }
  } finally {
    reader.releaseLock();
  }
  const merged = new Uint8Array(chunks.reduce((sum, c) => sum + c.byteLength, 0));
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(merged);
}

/** Ambil konteks satu URL publik dengan pengaman SSRF & batas ukuran. Tidak pernah throw. */
export async function fetchSafeUrlContext(rawUrl: string): Promise<UrlContextItem | null> {
  try {
    let currentUrl = (await assertSafePublicUrl(rawUrl)).toString();
    for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
      const res = await fetch(currentUrl, {
        method: "GET",
        redirect: "manual",
        headers: {
          "User-Agent": "MyWebPorto-RedaksiBot/1.0 (+https://sigitadi.id)",
          Accept: "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.1",
        },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });

      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get("location");
        if (!loc || hop === MAX_REDIRECTS) return null;
        const nextUrl = new URL(loc, currentUrl).toString();
        currentUrl = (await assertSafePublicUrl(nextUrl)).toString();
        continue;
      }

      if (!res.ok) return null;
      const contentType = (res.headers.get("content-type") || "").toLowerCase();
      if (!contentType.includes("text/html") && !contentType.includes("text/plain") && !contentType.includes("xhtml")) {
        return null;
      }
      const html = await readBoundedText(res);
      if (!html.trim()) return null;
      if (contentType.includes("text/plain")) {
        return {
          url: currentUrl,
          title: "",
          description: "",
          headings: [],
          excerpt: html.replace(/\s+/g, " ").trim().slice(0, 3200),
        };
      }
      const item = parseHtmlContext(currentUrl, html);
      if (!item.title && !item.description && !item.excerpt) return null;
      return item;
    }
  } catch {
    return null;
  }
  return null;
}

/** Ambil konteks untuk semua URL di dalam brief (paralel, fail-safe). */
export async function resolveBriefUrlContexts(brief: string): Promise<UrlContextItem[]> {
  const urls = extractUrlsFromBrief(brief);
  if (urls.length === 0) return [];
  const settled = await Promise.all(urls.map((u) => fetchSafeUrlContext(u)));
  return settled.filter((item): item is UrlContextItem => item !== null);
}

/** Format konteks URL menjadi blok teks siap pakai di prompt Redaksi. */
export function formatUrlContextsForPrompt(items: readonly UrlContextItem[]): string {
  if (items.length === 0) return "";
  const blocks = items.map((item, idx) => {
    const lines = [`[Referensi URL #${idx + 1}: ${item.url}]`];
    if (item.title) lines.push(`Judul Halaman: ${item.title}`);
    if (item.description) lines.push(`Meta Deskripsi: ${item.description}`);
    if (item.headings.length > 0) lines.push(`Sub-judul Halaman: ${item.headings.join(" | ")}`);
    if (item.excerpt) lines.push(`Cuplikan Isi Halaman: ${item.excerpt}`);
    return lines.join("\n");
  });
  return [
    "REFERENSI URL TERVERIFIKASI (hasil pembacaan langsung halaman dari brief admin; gunakan fakta, angka, fitur, dan istilah nyata dari sini, JANGAN mengarang fitur yang tidak ada):",
    ...blocks,
  ].join("\n\n");
}
