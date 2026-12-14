/**
 * Cache data publik (katalog + konfigurasi settings) — SERVER-ONLY.
 *
 * Latar: halaman publik `force-dynamic` (agar render kosong saat build tidak
 * membeku — lihat beranda & halaman daftar), sehingga SEBELUM ini setiap
 * request membaca database untuk profil/proyek/layanan/produk/testimoni/
 * sertifikat/artikel + konfigurasi settings. Saat pooler DB lambat/macet,
 * query yang menggantung tidak pernah mencapai blok `catch` getter, dan
 * halaman ikut menggantung sampai timeout platform (terukur 14 Des 2026:
 * /toko & beranda >20 detik tanpa TTFB, padahal halaman layanan statis
 * <1 detik).
 *
 * Pola di sini:
 *  1. Hasil baca DB yang SUKSES disimpan di Data Cache Next
 *     (`unstable_cache`, revalidate 300 detik, tag `site-data`), jadi
 *     request berikutnya tidak menyentuh DB sama sekali.
 *  2. Loader yang di-cache bersifat STRICT: error/timeout DB MELEMPAR,
 *     sehingga fallback lokal/dummy TIDAK PERNAH ikut ter-cache (itu akar
 *     bug sertifikat kosong: fallback hasil build/error membeku).
 *  3. Di luar cache, kegagalan dijawab berurutan: nilai terakhir yang
 *     berhasil dibaca instance ini (last-good), lalu fallback lama getter
 *     (dibatasi timeout pendek), lalu nilai last-resort dari pemanggil.
 *     Halaman selalu selesai render — tidak menunggu query macet.
 *  4. Mutasi admin memanggil `bustSiteDataCache()` (updateTag di Server
 *     Action = read-your-writes) di samping `revalidatePath` yang sudah ada.
 *  5. Bila DB tidak terhubung (build, dev offline, test), cache dilewati
 *     total dan fallback lama dipakai apa adanya — build tidak pernah
 *     mengisi Data Cache dengan fallback.
 */
import { revalidateTag, unstable_cache, updateTag } from "next/cache";
import { isDbConnected } from "@/db";

export const SITE_DATA_TAG = "site-data";
export const SITE_DATA_REVALIDATE_SECONDS = 300;
/** Batas tunggu satu baca DB sebelum dianggap macet (query normal <2 dtk). */
export const SITE_DATA_TIMEOUT_MS = 8_000;
/** Batas tunggu fallback lama (ia membaca DB lagi, bisa ikut macet). */
export const SITE_DATA_FALLBACK_TIMEOUT_MS = 2_000;

export class DataTimeoutError extends Error {
  constructor(label: string, timeoutMs: number) {
    super(`Baca data "${label}" melewati batas ${timeoutMs}ms (DB diduga macet)`);
    this.name = "DataTimeoutError";
  }
}

/** Key parts Data Cache: stabil per getter + argumennya. */
export function siteDataKeyParts(
  name: string,
  ...args: Array<string | number | boolean>
): string[] {
  return [SITE_DATA_TAG, name, ...args.map((a) => String(a))];
}

function siteDataKey(name: string, args: Array<string | number | boolean>): string {
  return siteDataKeyParts(name, ...args).join(":");
}

/**
 * Balapan promise vs batas waktu. Promise yang kalah tetap berjalan di
 * latar (query tidak dibatalkan), tetapi pemanggil tidak ikut menggantung;
 * error susulannya ditelan agar tidak menjadi unhandled rejection.
 */
export async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  label: string
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new DataTimeoutError(label, timeoutMs)), timeoutMs);
    // Jangan tahan proses serverless hanya demi timer ini.
    if (typeof timer === "object" && "unref" in timer) timer.unref();
  });
  promise.catch(() => {});
  try {
    return await Promise.race([promise, timeout]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

const DB_COOLDOWN_MS = 10_000;
let dbCooldownUntil = 0;

/** Reset circuit cooldown (khusus isolasi pengujian unit). */
export function resetDbCooldown(): void {
  dbCooldownUntil = 0;
}

/** Deteksi error timeout/koneksi DB termasuk cause berantai pada Drizzle/postgres-js. */
export function isDbTimeoutOrConnectError(err: unknown): boolean {
  let curr: unknown = err;
  for (let depth = 0; depth < 5 && curr && typeof curr === "object"; depth++) {
    if (curr instanceof DataTimeoutError) return true;
    const rec = curr as { code?: unknown; errno?: unknown; message?: unknown; cause?: unknown };
    const code = typeof rec.code === "string" ? rec.code : typeof rec.errno === "string" ? rec.errno : "";
    const msg = typeof rec.message === "string" ? rec.message : "";
    if (/^(CONNECT_TIMEOUT|ETIMEDOUT|57014)$/.test(code) || /CONNECT_TIMEOUT|ETIMEDOUT|57014|statement timeout/i.test(msg)) {
      return true;
    }
    curr = rec.cause;
  }
  return false;
}

// Nilai terakhir yang berhasil dibaca per key, khusus instance ini.
// Sengaja TIDAK ikut dibuang saat cache di-bust mutasi admin: bila DB
// macet tepat sesudah simpan, data sebelum simpan tetap lebih benar
// daripada fallback dummy. Nilai ini diganti pada baca sukses berikutnya.
const lastGood = new Map<string, unknown>();

export function rememberLastGood(key: string, value: unknown): void {
  lastGood.set(key, value);
}

export function getLastGood<T>(key: string): T | undefined {
  return lastGood.get(key) as T | undefined;
}

// Wrapper unstable_cache dibuat sekali per key (bukan per request).
const cachedLoaders = new Map<string, () => Promise<unknown>>();

export interface CachedSiteDataOptions<T> {
  /** Argumen pembeda key (mis. includeScheduled) — masuk key parts. */
  keyArgs?: Array<string | number | boolean>;
  /** Fallback lama getter (local-store/dummy), dipakai bila cache gagal. */
  fallback: () => Promise<T>;
  /** Jawaban terakhir bila fallback pun macet/gagal. */
  lastResort: T;
  timeoutMs?: number;
  fallbackTimeoutMs?: number;
}

/**
 * Baca data publik lewat Data Cache.
 *
 * `loadStrict` WAJIB melempar bila DB gagal/macet — jangan kembalikan
 * fallback dari dalamnya, karena apa pun yang ia kembalikan akan di-cache
 * 300 detik. Fallback hanya boleh datang dari `options.fallback`, yang
 * hasilnya tidak pernah di-cache.
 */
export async function getCachedSiteData<T>(
  name: string,
  loadStrict: () => Promise<T>,
  options: CachedSiteDataOptions<T>
): Promise<T> {
  if (!isDbConnected) {
    // Build/dev/test: perilaku lama persis, Data Cache tidak disentuh.
    return options.fallback();
  }

  const keyArgs = options.keyArgs ?? [];
  const key = siteDataKey(name, keyArgs);

  if (Date.now() < dbCooldownUntil) {
    const cached = getLastGood<T>(key);
    return cached !== undefined ? cached : options.lastResort;
  }

  const timeoutMs = options.timeoutMs ?? SITE_DATA_TIMEOUT_MS;

  let loader = cachedLoaders.get(key);
  if (!loader) {
    const load = () => withTimeout(loadStrict(), timeoutMs, name);
    loader =
      typeof unstable_cache === "function"
        ? unstable_cache(load, siteDataKeyParts(name, ...keyArgs), {
            revalidate: SITE_DATA_REVALIDATE_SECONDS,
            tags: [SITE_DATA_TAG],
          })
        : load;
    cachedLoaders.set(key, loader);
  }

  try {
    const value = (await loader()) as T;
    rememberLastGood(key, value);
    return value;
  } catch (err) {
    console.warn(
      `Data cache "${name}" gagal, memakai last-good/fallback:`,
      err instanceof Error ? err.message : err
    );
    const last = getLastGood<T>(key);
    if (isDbTimeoutOrConnectError(err)) {
      dbCooldownUntil = Date.now() + DB_COOLDOWN_MS;
      return last !== undefined ? last : options.lastResort;
    }
    if (last !== undefined) return last;
    try {
      return await withTimeout(
        options.fallback(),
        options.fallbackTimeoutMs ?? SITE_DATA_FALLBACK_TIMEOUT_MS,
        `${name}:fallback`
      );
    } catch {
      return options.lastResort;
    }
  }
}

/**
 * Buang seluruh cache data publik sesudah mutasi admin.
 *
 * Di Server Action, `updateTag` memberi read-your-writes (baca berikutnya
 * menunggu data segar). Di luar Server Action ia melempar, jadi jatuh ke
 * `revalidateTag(tag, { expire: 0 })` (Next 16 mewajibkan argumen profil;
 * expire 0 = tanpa jendela stale). Kegagalan bust tidak boleh menggagalkan
 * mutasi yang sudah tersimpan — cache tetap kedaluwarsa sendiri ≤300 detik.
 */
export function bustSiteDataCache(): void {
  try {
    if (typeof updateTag === "function") {
      updateTag(SITE_DATA_TAG);
      return;
    }
  } catch {
    // Bukan konteks Server Action — lanjut ke revalidateTag di bawah.
  }
  try {
    if (typeof revalidateTag === "function") {
      revalidateTag(SITE_DATA_TAG, { expire: 0 });
    }
  } catch (err) {
    console.warn("bustSiteDataCache gagal (cache kedaluwarsa sendiri ≤300 dtk):", err);
  }
}
