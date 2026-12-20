/**
 * Penanda opt-out analytics untuk perangkat pemilik/admin.
 * Dipasang saat membuka /admin (sudah login sebagai pemilik), dihormati
 * tracker publik di perangkat/browser yang sama. Batasnya jujur: perangkat
 * yang belum pernah membuka admin tetap terhitung seperti pengunjung biasa.
 */
export const ANALYTICS_OPTOUT_KEY = "sigitos_no_track";
export const ANALYTICS_OPTOUT_COOKIE = "sigitos_no_track=1";

export function hasAnalyticsOptOut(
  storageValue: string | null | undefined,
  cookieHeader: string | null | undefined
): boolean {
  if (storageValue === "1") return true;
  return /(?:^|;\s*)sigitos_no_track=1(?:;|$)/.test(cookieHeader || "");
}
