/**
 * Penyimpanan pengaturan aplikasi (key/value) — SERVER-ONLY.
 *
 * Sama filosofinya dengan actions.ts: database PostgreSQL (Supabase) bila DATABASE_URL terisi,
 * fallback ke file JSON lokal bila tidak (dev/offline). Perbedaan: tabelnya
 * terpisah (`settings`) dan valuenya JSON, karena yang disimpan adalah
 * konfigurasi terstruktur (mis. {provider, apiKey, model} untuk Cloud AI).
 *
 * Keamanan: value bisa berisi rahasia. Pengakses wajib mem-mask sebelum
 * mengembalikan ke client; penulisan hanya lewat server action + verifyAdmin.
 */
import { cache } from "react";
import fs from "fs";
import path from "path";
import { desc, eq } from "drizzle-orm";
import { db, isDbConnected } from "@/db";
import { settings, settingsHistory } from "@/db/schema";

const isVercel = Boolean(process.env.VERCEL);
const DATA_DIR = isVercel ? path.join("/tmp", "my-web-porto-data") : path.join(process.cwd(), "data");
const LOCAL_FILE = path.join(DATA_DIR, "local-settings.json");

function unwrapDoubleEncodedJson(val: unknown): unknown {
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (
      (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
      (trimmed.startsWith("[") && trimmed.endsWith("]"))
    ) {
      try {
        return JSON.parse(trimmed);
      } catch {
        return val;
      }
    }
  }
  return val;
}

async function fetchSettingRaw(key: string, strict = false): Promise<unknown> {
  if (strict && !isDbConnected) {
    // Jalur cache data publik: fallback tidak boleh ikut ter-cache.
    throw new Error(`getSetting strict "${key}": database tidak terhubung`);
  }
  if (isDbConnected) {
    try {
      const rows = await db.select().from(settings).where(eq(settings.key, key)).limit(1);
      if (rows.length && rows[0].value !== undefined) {
        return unwrapDoubleEncodedJson(rows[0].value ?? null);
      }
    } catch (dbErr) {
      if (strict) throw dbErr;
      console.warn(`getSetting: DB query gagal untuk "${key}", beralih ke fallback lokal:`, dbErr);
    }
  }
  const parsed = readLocal();
  return unwrapDoubleEncodedJson(parsed?.[key] ?? null);
}

const getRequestSettingsCache = cache(() => new Map<string, unknown>());

/** Baca satu pengaturan (ter-parse), atau null bila tidak ada / gagal. Ter-memoize per-request. */
export async function getSetting<T>(
  key: string,
  options?: { strict?: boolean }
): Promise<T | null> {
  if (options?.strict) {
    // Untuk loader Data Cache (src/lib/data-cache.ts): error DB harus
    // melempar agar fallback tidak ter-cache, dan memo per-request
    // dilewati agar hasil fallback request ini tidak menyamar jadi data DB.
    const val = await fetchSettingRaw(key, true);
    return (val as T) ?? null;
  }
  try {
    if (process.env.NODE_ENV === "test" || process.env.VITEST) {
      const val = await fetchSettingRaw(key);
      return (val as T) ?? null;
    }
    const reqCache = getRequestSettingsCache();
    if (reqCache.has(key)) {
      return (reqCache.get(key) as T) ?? null;
    }
    const val = await fetchSettingRaw(key);
    reqCache.set(key, val ?? null);
    return (val as T) ?? null;
  } catch (err) {
    console.warn(`Gagal membaca setting "${key}":`, err);
    return null;
  }
}

/** Tulis satu pengaturan (upsert). Dual-Persistence: selalu tulis ke file lokal dan DB. */
export async function setSetting(key: string, value: unknown): Promise<void> {
  try {
    const normalizedValue = unwrapDoubleEncodedJson(value);
    if (process.env.NODE_ENV !== "test" && !process.env.VITEST) {
      try {
        getRequestSettingsCache().set(key, normalizedValue ?? null);
      } catch {
        // Di luar konteks request React
      }
    }

    // 1. Selalu tulis ke file lokal terlebih dahulu
    try {
      const parsed = readLocal() || {};
      parsed[key] = normalizedValue;
      ensureDir();
      fs.writeFileSync(LOCAL_FILE, JSON.stringify(parsed, null, 2), "utf-8");
      try {
        const stat = fs.statSync(LOCAL_FILE);
        localSettingsCache = { data: parsed, mtime: stat.mtimeMs };
      } catch {
        localSettingsCache = null;
      }
    } catch (localErr) {
      console.warn(`setSetting: gagal menulis ke local file untuk "${key}":`, localErr);
    }

    // 2. Jika database online, sinkronkan ke Postgres
    if (isDbConnected) {
      try {
        await db
          .insert(settings)
          .values({ key, value: normalizedValue })
          .onConflictDoUpdate({ target: settings.key, set: { value: normalizedValue, updatedAt: new Date() } });
      } catch (dbErr) {
        console.warn(`setSetting: Database offline untuk "${key}", tersimpan di fallback lokal:`, dbErr);
      }
    }
  } catch (err) {
    console.warn(`Gagal menulis setting "${key}":`, err);
  }
}

/** Hapus satu pengaturan. Berguna untuk membuang draf saat publish / discard. */
export async function deleteSetting(key: string): Promise<void> {
  try {
    if (process.env.NODE_ENV !== "test" && !process.env.VITEST) {
      try {
        getRequestSettingsCache().set(key, null);
      } catch {
        // Di luar konteks request React
      }
    }
    const parsed = readLocal();
    if (parsed && key in parsed) {
      delete parsed[key];
      ensureDir();
      fs.writeFileSync(LOCAL_FILE, JSON.stringify(parsed, null, 2), "utf-8");
      try {
        const stat = fs.statSync(LOCAL_FILE);
        localSettingsCache = { data: parsed, mtime: stat.mtimeMs };
      } catch {
        localSettingsCache = null;
      }
    }
    if (isDbConnected) {
      try {
        await db.delete(settings).where(eq(settings.key, key));
      } catch (dbErr) {
        console.warn(`deleteSetting: DB delete gagal untuk "${key}":`, dbErr);
      }
    }
  } catch (err) {
    console.warn(`Gagal menghapus setting "${key}":`, err);
  }
}

export interface SettingHistoryRecord {
  id: string;
  key: string;
  value: unknown;
  label?: string | null;
  actor?: string | null;
  createdAt: string;
}

const HISTORY_LOCAL_FILE = path.join(DATA_DIR, "local-settings-history.json");

function readLocalHistory(): SettingHistoryRecord[] {
  try {
    if (!fs.existsSync(HISTORY_LOCAL_FILE)) return [];
    const raw = fs.readFileSync(HISTORY_LOCAL_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Simpan snapshot konfigurasi ke tabel / file riwayat settings_history */
export async function recordSettingHistory(input: {
  key: string;
  value: unknown;
  label?: string;
  actor?: string | null;
}): Promise<SettingHistoryRecord> {
  const record: SettingHistoryRecord = {
    id: crypto.randomUUID(),
    key: input.key,
    value: input.value,
    label: input.label ?? null,
    actor: input.actor ?? null,
    createdAt: new Date().toISOString(),
  };

  try {
    if (isDbConnected) {
      await db.insert(settingsHistory).values({
        id: record.id,
        key: record.key,
        value: record.value,
        label: record.label,
        actor: record.actor,
        createdAt: new Date(record.createdAt),
      });
      return record;
    }

    const list = readLocalHistory();
    list.unshift(record);
    // Batasi retensi lokal hingga 100 snapshot terbaru
    const trimmed = list.slice(0, 100);
    ensureDir();
    fs.writeFileSync(HISTORY_LOCAL_FILE, JSON.stringify(trimmed, null, 2), "utf-8");
    return record;
  } catch (err) {
    console.warn(`Gagal mencatat history setting "${input.key}":`, err);
    return record;
  }
}

/** Ambil daftar riwayat untuk key tertentu (diurutkan dari yang paling baru) */
export async function getSettingHistory(key: string, limit = 20): Promise<SettingHistoryRecord[]> {
  try {
    if (isDbConnected) {
      const rows = await db
        .select()
        .from(settingsHistory)
        .where(eq(settingsHistory.key, key))
        .orderBy(desc(settingsHistory.createdAt))
        .limit(limit);

      return rows.map((r) => ({
        id: r.id,
        key: r.key,
        value: r.value,
        label: r.label,
        actor: r.actor,
        createdAt: r.createdAt.toISOString(),
      }));
    }

    const list = readLocalHistory();
    return list.filter((item) => item.key === key).slice(0, limit);
  } catch (err) {
    console.warn(`Gagal mengambil history setting "${key}":`, err);
    return [];
  }
}

/** Ambil snapshot riwayat spesifik berdasarkan ID */
export async function getSettingHistoryById(id: string): Promise<SettingHistoryRecord | null> {
  try {
    if (isDbConnected) {
      const rows = await db
        .select()
        .from(settingsHistory)
        .where(eq(settingsHistory.id, id))
        .limit(1);

      if (!rows.length) return null;
      const r = rows[0];
      return {
        id: r.id,
        key: r.key,
        value: r.value,
        label: r.label,
        actor: r.actor,
        createdAt: r.createdAt.toISOString(),
      };
    }

    const list = readLocalHistory();
    return list.find((item) => item.id === id) ?? null;
  } catch (err) {
    console.warn(`Gagal mengambil history setting by id "${id}":`, err);
    return null;
  }
}


function ensureDir(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  } catch {
    // Direktori read-only (serverless) — ditangani pemanggil.
  }
}

let localSettingsCache: { data: Record<string, unknown> | null; mtime: number } | null = null;

function readLocal(): Record<string, unknown> | null {
  try {
    if (!fs.existsSync(LOCAL_FILE)) {
      localSettingsCache = null;
      return null;
    }
    if (process.env.NODE_ENV === "test" || process.env.VITEST) {
      const raw = fs.readFileSync(LOCAL_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : null;
    }
    const stat = fs.statSync(LOCAL_FILE);
    if (localSettingsCache && localSettingsCache.mtime === stat.mtimeMs) {
      return localSettingsCache.data;
    }
    const raw = fs.readFileSync(LOCAL_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    const data = parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : null;
    localSettingsCache = { data, mtime: stat.mtimeMs };
    return data;
  } catch {
    return null;
  }
}
