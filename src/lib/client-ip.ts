import { isProduction } from "@/lib/env";

/**
 * Mengekstrak IP klien untuk rate-limit & analitik non-kritis.
 *
 * Header `cf-connecting-ip` hanya dipercaya saat `TRUST_CLOUDFLARE_PROXY`
 * bernilai `"true"`. Tanpa flag tersebut, utamakan `x-real-ip` (reverse proxy
 * hosting tepercaya) lalu entri pertama `x-forwarded-for`.
 */
export function extractClientIp(
  headerSource: { get(name: string): string | null } | null | undefined,
  fallback = "127.0.0.1"
): string {
  if (!headerSource) return fallback;

  if (process.env.TRUST_CLOUDFLARE_PROXY === "true") {
    const cfIp = headerSource.get("cf-connecting-ip")?.trim();
    if (cfIp) return cfIp;
  }

  const realIp = headerSource.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwarded = headerSource.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  return fallback;
}

let warnedMissingSalt = false;

/**
 * Salt hashing IP pengunjung (`VISITOR_SALT`). Memberi peringatan satu kali di
 * log server produksi bila masih memakai fallback bawaan.
 */
export function getVisitorSalt(overrideSalt?: string): string {
  if (overrideSalt !== undefined) return overrideSalt;
  const configured = process.env.VISITOR_SALT?.trim();
  if (configured) return configured;
  if (isProduction() && !warnedMissingSalt) {
    warnedMissingSalt = true;
    console.warn(
      "[visitor-analytics] VISITOR_SALT belum disetel di produksi; memakai salt default."
    );
  }
  return "mywebporto-vtr-salt-2026";
}
