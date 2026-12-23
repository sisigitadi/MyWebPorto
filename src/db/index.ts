import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

const isBuild =
  process.env.npm_lifecycle_event === "build" ||
  process.env.NEXT_PHASE === "phase-production-build";

function isValidPostgresUrl(url: string): boolean {
  if (url.length <= 5) return false;
  if (!/^postgres(?:ql)?:\/\//i.test(url)) return false;
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

const rawDbUrl = process.env.DATABASE_URL?.trim() || "";
const hasValidDbUrl = isValidPostgresUrl(rawDbUrl);

export const isDbConnected = Boolean(hasValidDbUrl && !isBuild);

declare global {
  var __db_client__: ReturnType<typeof postgres> | undefined;
}

const connectionString = hasValidDbUrl ? rawDbUrl : "postgres://dummy:dummy@localhost/dummy";

// Serverless: tiap instance hangat memegang pool-nya sendiri, jadi `max`
// besar per instance cepat menghabiskan jatah koneksi pooler (Supabase)
// saat banyak instance hidup bersamaan — query lalu antre/macet dan
// halaman force-dynamic ikut menggantung. Data publik kini di-cache
// (src/lib/data-cache.ts), jadi 4 koneksi (`max: 4`) per instance cukup; timeout
// pendek membuat koneksi macet cepat dilepas, dan `idle_timeout: 20` detik
// menjaga kunjungan admin tidak sering membayar koneksi dingin ke pooler.
const client =
  globalThis.__db_client__ ??
  postgres(connectionString, {
    prepare: false,
    max: 4,
    idle_timeout: 30,
    connect_timeout: 10,
    max_lifetime: 300,
    // Query macet harus gagal cepat dan masuk jalur fallback halaman,
    // bukan menggantung sampai batas fungsi platform (timeout admin
    // 24 Des 2026). 10 detik jauh di atas query normal (<2 detik).
    connection: {
      statement_timeout: 10_000,
      idle_in_transaction_session_timeout: 10_000,
    },
  });

// Selalu simpan di globalThis (termasuk produksi) agar evaluasi ulang
// modul dalam instance yang sama tidak membuat pool baru.
globalThis.__db_client__ = client;

export const db = drizzle(client, { schema });

// Compatibility layer for .rows format across raw queries
const rawExecute = db.execute.bind(db);
db.execute = (async (...args: Parameters<typeof rawExecute>) => {
  const result = await rawExecute(...args);
  if (Array.isArray(result) && !("rows" in result)) {
    Object.defineProperty(result, "rows", {
      get() {
        return this;
      },
      configurable: true,
      enumerable: false,
    });
  }
  return result;
}) as typeof db.execute;

