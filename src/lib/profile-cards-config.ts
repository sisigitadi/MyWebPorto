/**
 * Resolusi konfigurasi kartu detail profil — SERVER-ONLY.
 *
 * Mengikuti filosofi God Mode (seperti os-apps-config.ts & ui-strings-config.ts):
 * disimpan di tabel `settings` dengan key "profile_cards".
 * Tanpa migrasi SQL Drizzle, tahan banting, dan aman dengan fallback default.
 */
import { cache } from "react";
import { getSetting, setSetting } from "@/lib/settings";
import { getCachedSiteData } from "@/lib/data-cache";
import {
  DEFAULT_PROFILE_CARDS,
  ProfileCardsConfig,
  sanitizeProfileCards,
} from "@/lib/profile-cards-meta";

const SETTING_KEY = "profile_cards";

/**
 * Baca konfigurasi kartu profil efektif untuk pengunjung.
 * Tidak pernah melempar error — bila data kosong/korup, otomatis fallback
 * ke DEFAULT_PROFILE_CARDS.
 */
async function resolveProfileCardsInternal(
  preview: boolean,
  strict = false
): Promise<ProfileCardsConfig> {
  try {
    let stored: unknown = null;
    if (preview) {
      stored = await getSetting<unknown>(`${SETTING_KEY}:draft`);
    }
    if (!stored) {
      stored = await getSetting<unknown>(SETTING_KEY, { strict: strict && !preview });
    }
    if (!stored || typeof stored !== "object") {
      return { ...DEFAULT_PROFILE_CARDS };
    }
    return sanitizeProfileCards(stored);
  } catch (err) {
    if (strict) throw err;
    console.warn(`Gagal membaca setting "${SETTING_KEY}":`, err);
    return { ...DEFAULT_PROFILE_CARDS };
  }
}

// Publik (non-preview) lewat Data Cache 300 detik; pratinjau draf God Mode
// selalu baca langsung agar draf yang baru disimpan langsung terlihat.
const resolveProfileCardsCached = cache(async (preview: boolean): Promise<ProfileCardsConfig> => {
  if (preview) return resolveProfileCardsInternal(true, false);
  return getCachedSiteData("profile-cards", () => resolveProfileCardsInternal(false, true), {
    fallback: () => resolveProfileCardsInternal(false, false),
    lastResort: { ...DEFAULT_PROFILE_CARDS },
  });
});

export async function resolveProfileCards(options?: { preview?: boolean }): Promise<ProfileCardsConfig> {
  return resolveProfileCardsCached(Boolean(options?.preview));
}

/**
 * Simpan konfigurasi kartu profil dari form panel admin.
 * Memvalidasi dan mensanitasi input sebelum disimpan ke tabel settings.
 */
export async function saveProfileCards(input: unknown): Promise<ProfileCardsConfig> {
  if (!input || typeof input !== "object") {
    throw new Error("Input kartu profil tidak valid: bukan object.");
  }

  const sanitized = sanitizeProfileCards(input);
  await setSetting(SETTING_KEY, sanitized);
  return sanitized;
}
