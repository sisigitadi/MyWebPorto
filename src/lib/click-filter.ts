/**
 * Saringan klik di sisi klien — MURNI, tanpa impor server/DB.
 *
 * VisitorTracker sebelumnya mengirim beacon /api/analytics-event untuk
 * SETIAP klik tautan, lalu server membuang yang bukan klik berarti
 * (classifyClick mengembalikan null untuk navigasi biasa). Function tetap
 * terinvokasi dan tertagih Fluid Active CPU untuk klik yang dibuang.
 * Helper ini mencerminkan aturan null classifyClick di
 * src/lib/analytics-events.ts agar klik navigasi biasa tidak pernah
 * meninggalkan browser; server tetap penentu akhir klasifikasi.
 */

export const SERVICE_SLUGS = [
  "narasumber",
  "audit-keamanan-website",
  "ai-trainer",
  "integrasi-ai",
  "pembuatan-website",
  "pembuatan-web-app",
  "konsultan-wazuh-siem",
  "pelatihan-prompt-engineering",
  "chatbot-whatsapp-ai",
  "keamanan-siber-umkm",
  "otomasi-workflow-ai",
  "jasa-evaluasi-llm",
] as const;

function pathOf(href: string): string | null {
  try {
    if (href.startsWith("/")) return href.split(/[?#]/)[0];
    const url = new URL(href);
    if (url.hostname === "sigitadi.id" || url.hostname === "www.sigitadi.id") {
      return url.pathname;
    }
    return null;
  } catch {
    return null;
  }
}

/** True bila klik mungkin dicatat server; false = navigasi biasa, jangan kirim. */
export function isRecordableClick(input: {
  sourcePath: string;
  href: string;
  dataEvent?: string | null;
}): boolean {
  const source = (input.sourcePath || "/").split(/[?#]/)[0];
  const href = (input.href || "").trim();
  if (!href || href.startsWith("#") || href.startsWith("javascript:")) return false;
  if (input.dataEvent) return true;
  if (
    href.startsWith("mailto:") ||
    /wa\.me|api\.whatsapp\.com/.test(href) ||
    href.includes("agency.sigitadi.id")
  ) {
    return true;
  }
  const targetPath = pathOf(href);
  if (!targetPath) return false;
  const sourceArticle = source.startsWith("/artikel/") && source.length > "/artikel/".length;
  const targetService = (SERVICE_SLUGS as readonly string[]).includes(
    targetPath.replace(/^\//, "")
  );
  if (sourceArticle && (targetService || targetPath.startsWith("/toko"))) return true;
  if (/^\/(proyek|sertifikat)\/[^/]+/.test(targetPath)) return true;
  if (/^\/toko\/[^/]+/.test(targetPath) && !source.startsWith("/toko/")) return true;
  if (targetService && source !== targetPath) return true;
  return false;
}
