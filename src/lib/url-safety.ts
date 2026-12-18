/**
 * Utilitas validasi keamanan URL untuk link markdown, bukti transfer,
 * dan tautan pengiriman/proyek. Zero external/Node dependencies agar aman
 * diimpor di komponen client, Zod schema, maupun server actions.
 */

const MEDIA_PATH_RE = /^\/api\/media\/[0-9a-fA-F-]{8,64}$/;
const SAFE_EXTERNAL_PROTOCOLS = new Set(["http:", "https:"]);
const SAFE_LINK_PROTOCOLS = new Set(["http:", "https:", "mailto:", "tel:"]);

function hasControlOrInvalidSlash(raw: string): boolean {
  // Tolak karakter kontrol ASCII (termasuk CR/LF/NUL/tab tersembunyi).
  return /[\u0000-\u001f\u007f]/.test(raw);
}

function isSafeRelativePath(raw: string): boolean {
  if (!raw.startsWith("/")) return false;
  // Tolak protocol-relative (//evil.com) dan backslash spoofing (/\evil.com).
  if (raw.startsWith("//") || raw.startsWith("/\\")) return false;
  return true;
}

/**
 * Hanya mengizinkan path media terunggah internal `/api/media/<id>`.
 */
export function isSafeMediaPath(raw: string | null | undefined): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  if (!trimmed || hasControlOrInvalidSlash(trimmed)) return false;
  return MEDIA_PATH_RE.test(trimmed);
}

/**
 * Untuk merender & menautkan bukti pembayaran:
 * mengizinkan `/api/media/<id>` atau `http(s)://` (kompatibel data lama),
 * sambil menolak skema berbahaya seperti `javascript:`, `data:`, `vbscript:`.
 */
export function isSafePaymentProofUrl(raw: string | null | undefined): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  if (!trimmed || hasControlOrInvalidSlash(trimmed)) return false;
  if (isSafeMediaPath(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return SAFE_EXTERNAL_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
}

/**
 * Untuk tautan pengiriman / workspace Agency Hub (`order.projectUrl`):
 * hanya `http://`, `https://`, atau path relatif internal `/` yang aman.
 */
export function isSafeProjectUrl(raw: string | null | undefined): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  if (!trimmed || hasControlOrInvalidSlash(trimmed)) return false;
  if (isSafeRelativePath(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return SAFE_EXTERNAL_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
}

/**
 * Untuk link markdown/teks kaya: hanya `http:`, `https:`, `mailto:`, `tel:`,
 * path internal `/...`, atau anchor `#...`.
 */
export function isSafeLinkHref(raw: string | null | undefined): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  if (!trimmed || hasControlOrInvalidSlash(trimmed)) return false;
  if (trimmed.startsWith("#")) return trimmed.length > 1;
  if (isSafeRelativePath(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return SAFE_LINK_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
}
