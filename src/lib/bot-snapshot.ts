import { queryAIEngine, type EngineContext } from "@/lib/ai-engine";
const KEY = "sigitbot_catalog_snapshot_v1";
export interface BotSnapshot { updatedAt: string; ctx: EngineContext }
export function saveBotSnapshot(ctx: EngineContext, updatedAt = new Date().toISOString()) {
  try { localStorage.setItem(KEY, JSON.stringify({ updatedAt, ctx })); } catch {}
}
export function loadBotSnapshot(): BotSnapshot | null {
  try { const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) as BotSnapshot : null; } catch { return null; }
}
export async function refreshBotSnapshot(): Promise<BotSnapshot | null> {
  // Snapshot lokal yang masih segar (<5 menit) tidak perlu fetch ulang:
  // RetroBot mount di setiap halaman, dan fetch no-store sebelumnya
  // memukul function pembangun katalog pada tiap kunjungan.
  const existing = loadBotSnapshot();
  if (existing && Date.now() - Date.parse(existing.updatedAt) < 15 * 60_000) {
    return existing;
  }
  try {
    // Tanpa no-store: CDN boleh menyajikan salinan s-maxage snapshot.
    const res = await fetch("/api/retrobot/snapshot");
    if (!res.ok) return loadBotSnapshot();
    const snap = await res.json() as BotSnapshot;
    saveBotSnapshot(snap.ctx, snap.updatedAt);
    return snap;
  } catch { return loadBotSnapshot(); }
}
export function answerFromSnapshot(text: string, lang: "id" | "en", fallbackCtx?: EngineContext): string | null {
  const snap = loadBotSnapshot();
  const ctx = snap?.ctx || fallbackCtx;
  if (!ctx) return null;
  const result = queryAIEngine(text, ctx, lang);
  const when = snap?.updatedAt ? new Date(snap.updatedAt).toLocaleString(lang === "en" ? "en-GB" : "id-ID") : "";
  const note = lang === "en"
    ? `\n\n(Offline snapshot${when ? ` updated ${when}` : ""}; it will refresh automatically when online.)`
    : `\n\n(Snapshot lokal offline${when ? ` diperbarui ${when}` : ""}; otomatis diperbarui lagi saat online.)`;
  return result.text + note;
}
