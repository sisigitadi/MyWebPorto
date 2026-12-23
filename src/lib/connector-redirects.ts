/**
 * Redirect dinamis connector — validasi murni, dipakai endpoint aksi
 * (sebelum menyimpan) dan proxy runtime (sebelum menerapkan).
 *
 * Aturan aman: hanya path internal, tanpa query/hash di sumber, tanpa
 * segmen titik atau encoding licik, tidak menimpa rute sistem, tidak
 * membentuk loop. Status default 307 (sementara) supaya pencabutan
 * benar-benar berlaku dan browser tidak mengunci redirect permanen;
 * 308 hanya bila pemilik eksplisit meminta permanen.
 */

export interface ConnectorRedirect {
  from: string;
  to: string;
  status: 307 | 308;
  createdAt?: string;
}

const PROTECTED_PREFIXES = ["/api", "/admin", "/_next", "/__clerk"];
const MAX_PATH = 200;

function hasUnsafeChars(value: string): boolean {
  // Spasi, kontrol, backslash, dan encoding slash/backslash/titik
  // adalah jalur klasik menyelundupkan path lain dari yang divalidasi.
  return /[\s\\\u0000-\u001f\u007f]|%(?:2f|5c|2e|00)/i.test(value);
}

function normalizePathname(value: string): string | null {
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  if (value.length > MAX_PATH || hasUnsafeChars(value)) return null;
  if (value.includes("?") || value.includes("#")) return null;
  const segments = value.split("/").slice(1);
  if (segments.some((s) => s === "." || s === "..")) return null;
  // Ekstensi berkas tidak dilewati matcher proxy (robots.txt, gambar, dll).
  const last = segments[segments.length - 1] || "";
  if (/\.[a-z0-9]{1,10}$/i.test(last)) return null;
  const trimmed = value.length > 1 ? value.replace(/\/+$/, "") : value;
  return trimmed || "/";
}

function isProtected(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );
}

/** Tujuan boleh membawa query/hash internal, tetap tanpa skema/host. */
function normalizeTarget(value: string): string | null {
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  if (value.length > MAX_PATH + 200 || hasUnsafeChars(value)) return null;
  const [pathname] = value.split(/[?#]/);
  const clean = normalizePathname(pathname);
  if (!clean) return null;
  const suffix = value.slice(pathname.length);
  return clean + suffix;
}

export type RedirectValidation =
  | { ok: true; redirect: ConnectorRedirect }
  | { ok: false; error: string };

export function validateRedirectInput(
  input: { from?: unknown; to?: unknown; permanent?: unknown },
  existing: ConnectorRedirect[]
): RedirectValidation {
  const fromRaw = typeof input.from === "string" ? input.from.trim() : "";
  const toRaw = typeof input.to === "string" ? input.to.trim() : "";
  const from = normalizePathname(fromRaw);
  const to = normalizeTarget(toRaw);
  if (!from || from === "/") {
    return { ok: false, error: "from harus path internal seperti /halaman-lama (bukan /, bukan rute sistem, tanpa query)." };
  }
  if (isProtected(from)) {
    return { ok: false, error: "from tidak boleh menimpa rute sistem (/api, /admin, /_next)." };
  }
  if (!to) {
    return { ok: false, error: "to harus path internal seperti /halaman-baru, bukan URL luar." };
  }
  const toPath = to.split(/[?#]/)[0];
  if (from === toPath) {
    return { ok: false, error: "from dan to tidak boleh sama." };
  }
  if (existing.some((r) => r.from === from)) {
    return { ok: false, error: `Redirect untuk ${from} sudah ada; cabut dulu bila mau mengganti.` };
  }
  // Anti-loop: ikuti rantai tujuan yang sudah ada; bila kembali ke from, tolak.
  const byFrom = new Map(existing.map((r) => [r.from, r.to.split(/[?#]/)[0]]));
  let cursor = toPath;
  for (let hop = 0; hop <= existing.length; hop++) {
    if (cursor === from) {
      return { ok: false, error: "Redirect itu membentuk loop dengan redirect yang sudah ada." };
    }
    const next = byFrom.get(cursor);
    if (!next) break;
    cursor = next;
  }
  return {
    ok: true,
    redirect: {
      from,
      to,
      status: input.permanent === true ? 308 : 307,
      createdAt: new Date().toISOString(),
    },
  };
}

/** Saring daftar tersimpan: entri rusak/loop dibuang, tidak pernah diterapkan. */
export function parseStoredRedirects(value: unknown): ConnectorRedirect[] {
  if (!Array.isArray(value)) return [];
  const out: ConnectorRedirect[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const checked = validateRedirectInput(
      { from: rec.from, to: rec.to, permanent: rec.status === 308 },
      out
    );
    if (checked.ok) {
      out.push({
        ...checked.redirect,
        createdAt: typeof rec.createdAt === "string" ? rec.createdAt : undefined,
      });
    }
  }
  return out;
}

export function resolveConnectorRedirect(
  pathname: string,
  redirects: ConnectorRedirect[]
): ConnectorRedirect | null {
  const clean = normalizePathname(pathname);
  if (!clean || isProtected(clean)) return null;
  return redirects.find((r) => r.from === clean) ?? null;
}
