/**
 * Penyimpanan koneksi OAuth Search Console — SERVER-ONLY.
 *
 * Refresh token disimpan terenkripsi (AES-256-GCM, kunci diturunkan dari
 * client secret env) di tabel settings situs. Nilai token tidak pernah
 * dikembalikan ke client, log, atau chat; yang boleh keluar hanya status
 * terhubung/belum dan tanggal persetujuan.
 */
import {
  decryptGscRefreshToken,
  encryptGscRefreshToken,
  getGscOAuthConfig,
  revokeGscToken,
  type EncryptedGscToken,
  type GscOAuthConfig,
} from "@/lib/connector-gsc";
import { deleteSetting, getSetting, setSetting } from "@/lib/settings";

const SETTING_KEY = "gsc_oauth_refresh_token";

/** Cookie state anti-CSRF alur persetujuan (httpOnly, 10 menit). */
export const GSC_STATE_COOKIE = "gsc_oauth_state";

export interface GscConnection {
  config: GscOAuthConfig;
  refreshToken: string;
  connectedAt: string;
}

export type GscConnectionStatus =
  | { state: "env-belum"; connectedAt: null }
  | { state: "belum-izin"; connectedAt: null }
  | { state: "terhubung"; connectedAt: string };

async function readStored(): Promise<EncryptedGscToken | null> {
  return getSetting<EncryptedGscToken>(SETTING_KEY);
}

/** Status aman untuk ditampilkan di admin (tanpa token). */
export async function getGscConnectionStatus(): Promise<GscConnectionStatus> {
  const config = getGscOAuthConfig();
  if (!config) return { state: "env-belum", connectedAt: null };
  const stored = await readStored();
  if (!stored || !decryptGscRefreshToken(stored, config.clientSecret)) {
    return { state: "belum-izin", connectedAt: null };
  }
  return { state: "terhubung", connectedAt: stored.connectedAt };
}

/** Koneksi siap pakai untuk pembacaan connector, atau null + alasannya. */
export async function getGscConnection(): Promise<
  | { ok: true; connection: GscConnection }
  | { ok: false; reason: "env-belum" | "belum-izin" }
> {
  const config = getGscOAuthConfig();
  if (!config) return { ok: false, reason: "env-belum" };
  const stored = await readStored();
  const refreshToken = decryptGscRefreshToken(stored, config.clientSecret);
  if (!stored || !refreshToken) return { ok: false, reason: "belum-izin" };
  return {
    ok: true,
    connection: { config, refreshToken, connectedAt: stored.connectedAt },
  };
}

/** Simpan refresh token hasil persetujuan pemilik, terenkripsi. */
export async function saveGscRefreshToken(refreshToken: string): Promise<void> {
  const config = getGscOAuthConfig();
  if (!config) throw new Error("Konfigurasi OAuth Search Console belum terpasang.");
  await setSetting(
    SETTING_KEY,
    encryptGscRefreshToken(refreshToken, config.clientSecret)
  );
}

/**
 * Putuskan koneksi: cabut token di Google (best-effort) lalu hapus
 * simpanan lokal. Sesudah ini connector menjawab belum terhubung.
 */
export async function disconnectGsc(): Promise<void> {
  const config = getGscOAuthConfig();
  const stored = await readStored();
  const refreshToken = config
    ? decryptGscRefreshToken(stored, config.clientSecret)
    : null;
  if (refreshToken) {
    try {
      await revokeGscToken(refreshToken);
    } catch {
      // Pencabutan di Google gagal tidak boleh menghalangi penghapusan
      // lokal; pemilik tetap bisa mencabut dari myaccount.google.com.
    }
  }
  await deleteSetting(SETTING_KEY);
}
