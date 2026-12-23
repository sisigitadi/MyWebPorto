/**
 * Google Search Console API — server-only, read-only, OAuth akun pemilik.
 *
 * Jalur service account ditinggalkan 23 Des 2026: Search Console menolak
 * menambahkan service account baru ("Failed to add user: email not found",
 * bug Google yang dikenal). Penggantinya OAuth 2.0 akun Google pemilik
 * sendiri dengan scope dikunci di kode ke webmasters.readonly.
 *
 * Pemilik memasang GSC_OAUTH_CLIENT_ID + GSC_OAUTH_CLIENT_SECRET (OAuth
 * client web di project Google Cloud yang sama, redirect URI persis
 * GSC_REDIRECT_URI) sebagai env Vercel Production Secret, lalu menyetujui
 * sekali dari halaman admin. Refresh token hasil persetujuan disimpan
 * terenkripsi AES-256-GCM (lihat gsc-oauth.ts); tidak pernah ditampilkan
 * di layar, log, atau chat. Tanpa konfigurasi/izin itu statusnya jujur:
 * belum terhubung, tanpa data karangan.
 */
import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from "node:crypto";

export const GSC_PROPERTY = "sc-domain:sigitadi.id";
export const GSC_SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
export const GSC_REDIRECT_URI =
  "https://sigitadi.id/api/admin/gsc-oauth/callback";
const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const REVOKE_URL = "https://oauth2.googleapis.com/revoke";
const API_BASE = "https://www.googleapis.com/webmasters/v3";
const INSPECT_URL = "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect";

export interface GscOAuthConfig {
  clientId: string;
  clientSecret: string;
}

/** Baca konfigurasi OAuth dari env; null bila belum lengkap. */
export function getGscOAuthConfig(
  env: Record<string, string | undefined> = process.env
): GscOAuthConfig | null {
  const clientId = (env.GSC_OAUTH_CLIENT_ID || "").trim();
  const clientSecret = (env.GSC_OAUTH_CLIENT_SECRET || "").trim();
  if (!clientId.endsWith(".apps.googleusercontent.com")) return null;
  if (clientSecret.length < 10) return null;
  return { clientId, clientSecret };
}

/**
 * URL persetujuan Google. Scope hanya readonly, access_type offline +
 * prompt consent agar refresh token selalu diterbitkan, state anti-CSRF
 * dari pemanggil (disimpan di cookie httpOnly oleh route start).
 */
export function buildGscAuthUrl(config: GscOAuthConfig, state: string): string {
  const url = new URL(AUTH_URL);
  url.searchParams.set("client_id", config.clientId);
  url.searchParams.set("redirect_uri", GSC_REDIRECT_URI);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", GSC_SCOPE);
  url.searchParams.set("access_type", "offline");
  url.searchParams.set("prompt", "consent");
  url.searchParams.set("include_granted_scopes", "false");
  url.searchParams.set("state", state);
  return url.toString();
}

/** State acak anti-CSRF untuk alur persetujuan. */
export function newGscOAuthState(): string {
  return randomBytes(32).toString("base64url");
}

export interface EncryptedGscToken {
  v: 1;
  iv: string;
  tag: string;
  data: string;
  scope: string;
  connectedAt: string;
}

function tokenKey(clientSecret: string): Buffer {
  // Kunci enkripsi diturunkan dari client secret (env Production Secret):
  // kebocoran database saja tidak membuka refresh token. Mengganti client
  // secret membuat token lama tidak terbaca -> pemilik menyetujui ulang.
  return createHash("sha256")
    .update(`sigitadi-gsc-refresh-token-v1:${clientSecret}`)
    .digest();
}

export function encryptGscRefreshToken(
  refreshToken: string,
  clientSecret: string,
  connectedAt = new Date().toISOString()
): EncryptedGscToken {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", tokenKey(clientSecret), iv);
  const data = Buffer.concat([
    cipher.update(refreshToken, "utf8"),
    cipher.final(),
  ]);
  return {
    v: 1,
    iv: iv.toString("base64url"),
    tag: cipher.getAuthTag().toString("base64url"),
    data: data.toString("base64url"),
    scope: GSC_SCOPE,
    connectedAt,
  };
}

export function decryptGscRefreshToken(
  stored: EncryptedGscToken | null | undefined,
  clientSecret: string
): string | null {
  if (!stored || stored.v !== 1 || stored.scope !== GSC_SCOPE) return null;
  try {
    const decipher = createDecipheriv(
      "aes-256-gcm",
      tokenKey(clientSecret),
      Buffer.from(stored.iv, "base64url")
    );
    decipher.setAuthTag(Buffer.from(stored.tag, "base64url"));
    return Buffer.concat([
      decipher.update(Buffer.from(stored.data, "base64url")),
      decipher.final(),
    ]).toString("utf8");
  } catch {
    return null;
  }
}

/** Kegagalan otorisasi Google (token dicabut/kedaluwarsa, code tidak sah). */
export class GscAuthError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

async function tokenRequest(
  body: URLSearchParams,
  fetchImpl: typeof fetch
): Promise<Record<string, unknown>> {
  const res = await fetchImpl(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    signal: AbortSignal.timeout(10_000),
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    const code = typeof data.error === "string" ? data.error : `http_${res.status}`;
    // Pesan aman: jangan pernah sertakan token/code/secret dari respons.
    throw new GscAuthError(code, `Google menolak permintaan token (${code}).`);
  }
  return data;
}

/** Tukar authorization code -> refresh token. Scope hasil wajib readonly saja. */
export async function exchangeGscCode(
  config: GscOAuthConfig,
  code: string,
  fetchImpl: typeof fetch = fetch
): Promise<string> {
  const data = await tokenRequest(
    new URLSearchParams({
      code,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: GSC_REDIRECT_URI,
      grant_type: "authorization_code",
    }),
    fetchImpl
  );
  const granted = typeof data.scope === "string" ? data.scope.split(" ") : [];
  if (granted.length !== 1 || granted[0] !== GSC_SCOPE) {
    throw new GscAuthError(
      "scope_mismatch",
      "Izin yang diberikan Google bukan read-only saja; koneksi ditolak."
    );
  }
  if (typeof data.refresh_token !== "string" || !data.refresh_token) {
    throw new GscAuthError(
      "no_refresh_token",
      "Google tidak menerbitkan refresh token; ulangi persetujuan dari admin."
    );
  }
  return data.refresh_token;
}

let tokenCache: { token: string; expiresAt: number } | null = null;

async function accessToken(
  config: GscOAuthConfig,
  refreshToken: string,
  fetchImpl: typeof fetch
): Promise<string> {
  const now = Date.now();
  if (tokenCache && tokenCache.expiresAt > now + 60_000) return tokenCache.token;
  const data = await tokenRequest(
    new URLSearchParams({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
    fetchImpl
  );
  if (typeof data.access_token !== "string" || !data.access_token) {
    throw new GscAuthError("no_access_token", "Google tidak memberi access token.");
  }
  tokenCache = {
    token: data.access_token,
    expiresAt: now + (Number(data.expires_in) || 3600) * 1000,
  };
  return data.access_token;
}

/** Cabut refresh token di Google (best-effort dari pemanggil). */
export async function revokeGscToken(
  refreshToken: string,
  fetchImpl: typeof fetch = fetch
): Promise<void> {
  const res = await fetchImpl(REVOKE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ token: refreshToken }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok && res.status !== 400) {
    throw new Error(`Pencabutan token gagal (HTTP ${res.status}).`);
  }
  tokenCache = null;
}

export interface GscReport {
  connected: true;
  property: string;
  permissionLevel: string | null;
  range: { startDate: string; endDate: string };
  totals: { clicks: number; impressions: number; ctr: number; position: number } | null;
  topQueries: Array<Record<string, unknown>>;
  topPages: Array<Record<string, unknown>>;
  sitemaps: Array<Record<string, unknown>>;
  inspection?: Record<string, unknown> | null;
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

async function gscFetch(
  token: string,
  url: string,
  fetchImpl: typeof fetch,
  init: RequestInit = {}
): Promise<Record<string, unknown>> {
  const res = await fetchImpl(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
    signal: AbortSignal.timeout(15_000),
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    const err = data.error as { message?: string } | undefined;
    throw new Error(err?.message || `Search Console API HTTP ${res.status}`);
  }
  return data;
}

const sitePath = encodeURIComponent(GSC_PROPERTY);

export async function fetchGscReport(
  config: GscOAuthConfig,
  refreshToken: string,
  options: { days?: number; inspectUrl?: string; fetchImpl?: typeof fetch } = {}
): Promise<GscReport> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const token = await accessToken(config, refreshToken, fetchImpl);
  const days = Math.min(90, Math.max(1, options.days ?? 28));
  // Data GSC tertinggal 2-3 hari; akhiri 3 hari lalu agar tidak kosong palsu.
  const end = new Date(Date.now() - 3 * 86_400_000);
  const start = new Date(end.getTime() - (days - 1) * 86_400_000);
  const range = { startDate: isoDate(start), endDate: isoDate(end) };

  const sites = await gscFetch(token, `${API_BASE}/sites`, fetchImpl);
  const entries = Array.isArray(sites.siteEntry) ? sites.siteEntry : [];
  const mine = entries.find(
    (e) => (e as Record<string, unknown>).siteUrl === GSC_PROPERTY
  ) as Record<string, unknown> | undefined;
  if (!mine) {
    throw new Error(
      "Akun Google yang menyetujui tidak punya akses ke properti sc-domain:sigitadi.id; setujui ulang dengan akun pemilik properti."
    );
  }

  const query = (dimensions: string[], rowLimit: number) =>
    gscFetch(token, `${API_BASE}/sites/${sitePath}/searchAnalytics/query`, fetchImpl, {
      method: "POST",
      body: JSON.stringify({ ...range, dimensions, rowLimit }),
    });
  const [totalsRes, queriesRes, pagesRes, sitemapsRes] = await Promise.all([
    query([], 1),
    query(["query"], 25),
    query(["page"], 25),
    gscFetch(token, `${API_BASE}/sites/${sitePath}/sitemaps`, fetchImpl),
  ]);
  const rows = (r: Record<string, unknown>) =>
    (Array.isArray(r.rows) ? r.rows : []) as Array<Record<string, unknown>>;
  const totalRow = rows(totalsRes)[0];

  let inspection: Record<string, unknown> | null | undefined;
  if (options.inspectUrl) {
    const res = await gscFetch(token, INSPECT_URL, fetchImpl, {
      method: "POST",
      body: JSON.stringify({
        inspectionUrl: options.inspectUrl,
        siteUrl: GSC_PROPERTY,
        languageCode: "id",
      }),
    });
    inspection = (res.inspectionResult as Record<string, unknown>) ?? null;
  }

  return {
    connected: true,
    property: GSC_PROPERTY,
    permissionLevel:
      typeof mine.permissionLevel === "string" ? mine.permissionLevel : null,
    range,
    totals: totalRow
      ? {
          clicks: Number(totalRow.clicks ?? 0),
          impressions: Number(totalRow.impressions ?? 0),
          ctr: Number(totalRow.ctr ?? 0),
          position: Number(totalRow.position ?? 0),
        }
      : null,
    topQueries: rows(queriesRes),
    topPages: rows(pagesRes),
    sitemaps: (Array.isArray(sitemapsRes.sitemap)
      ? sitemapsRes.sitemap
      : []) as Array<Record<string, unknown>>,
    ...(inspection !== undefined ? { inspection } : {}),
  };
}

/** Langkah persis yang hanya pemilik bisa lakukan (OAuth, bukan service account). */
export const GSC_SETUP_STEPS = [
  "Google Cloud Console > project FreelanceOps > APIs & Services > Credentials > Create credentials > OAuth client ID > Application type: Web application > nama: sigitadi.id Search Console (read-only).",
  `Authorized redirect URIs > Add URI > isi persis ${GSC_REDIRECT_URI} > Create. Bila diminta OAuth consent screen: External, nama aplikasi sigitadi.id, email pemilik, scope cukup webmasters.readonly, lalu Publish app sampai statusnya In production (mode Testing membuat refresh token kedaluwarsa 7 hari; layar peringatan aplikasi belum terverifikasi boleh dilanjutkan pemilik).`,
  "Catat Client ID dan Client secret yang tampil (jangan kirim lewat chat).",
  "Vercel project my-web-porto > Settings > Environment Variables > tambahkan GSC_OAUTH_CLIENT_ID dan GSC_OAUTH_CLIENT_SECRET, environment Production saja, tipe Secret > Save > Deployments > Redeploy.",
  "Login admin sigitadi.id > Analitik > kartu Connector Agent > tombol Hubungkan Search Console > setujui layar izin Google dengan akun pemilik properti (izinnya hanya membaca).",
  "Pencabutan: tombol Putuskan Search Console di kartu yang sama, atau myaccount.google.com > Data & privacy > Third-party apps > hapus akses aplikasi ini. Sesudah dicabut connector menjawab belum terhubung sampai disetujui ulang.",
];
