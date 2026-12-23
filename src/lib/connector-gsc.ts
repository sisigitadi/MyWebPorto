/**
 * Google Search Console API — server-only, read-only.
 *
 * Auth resmi: OAuth 2.0 service account. Pemilik memasang JSON service
 * account sebagai env GSC_SERVICE_ACCOUNT_JSON (Vercel Production, tipe
 * Secret) dan menambahkan client_email-nya sebagai user Restricted pada
 * properti sc-domain:sigitadi.id. Scope dikunci di kode ke
 * webmasters.readonly; token tidak bisa dipakai menulis apa pun.
 * Tanpa env itu, status jujur: belum terhubung, tanpa data karangan.
 */
import { createSign } from "node:crypto";

export const GSC_PROPERTY = "sc-domain:sigitadi.id";
export const GSC_SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const API_BASE = "https://www.googleapis.com/webmasters/v3";
const INSPECT_URL = "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect";

export interface GscServiceAccount {
  clientEmail: string;
  privateKey: string;
}

export function parseGscServiceAccount(
  raw: string | undefined
): GscServiceAccount | null {
  if (!raw || !raw.trim()) return null;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const clientEmail = typeof parsed.client_email === "string" ? parsed.client_email.trim() : "";
    const privateKey = typeof parsed.private_key === "string" ? parsed.private_key : "";
    if (!clientEmail.endsWith(".iam.gserviceaccount.com")) return null;
    if (!privateKey.includes("BEGIN PRIVATE KEY")) return null;
    return { clientEmail, privateKey };
  } catch {
    return null;
  }
}

function base64url(input: string): string {
  return Buffer.from(input, "utf8").toString("base64url");
}

/** JWT service-account -> access token. Diekspor untuk tes struktur. */
export function buildGscJwt(
  account: GscServiceAccount,
  nowSeconds: number
): string {
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = base64url(
    JSON.stringify({
      iss: account.clientEmail,
      scope: GSC_SCOPE,
      aud: TOKEN_URL,
      iat: nowSeconds,
      exp: nowSeconds + 3600,
    })
  );
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${claims}`);
  const signature = signer.sign(account.privateKey).toString("base64url");
  return `${header}.${claims}.${signature}`;
}

let tokenCache: { token: string; expiresAt: number } | null = null;

async function accessToken(
  account: GscServiceAccount,
  fetchImpl: typeof fetch
): Promise<string> {
  const now = Date.now();
  if (tokenCache && tokenCache.expiresAt > now + 60_000) return tokenCache.token;
  const jwt = buildGscJwt(account, Math.floor(now / 1000));
  const res = await fetchImpl(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`token exchange gagal (HTTP ${res.status})`);
  const data = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!data.access_token) throw new Error("token exchange tanpa access_token");
  tokenCache = {
    token: data.access_token,
    expiresAt: now + (data.expires_in ?? 3600) * 1000,
  };
  return data.access_token;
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
  account: GscServiceAccount,
  options: { days?: number; inspectUrl?: string; fetchImpl?: typeof fetch } = {}
): Promise<GscReport> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const token = await accessToken(account, fetchImpl);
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
      "Service account belum diberi akses ke properti sc-domain:sigitadi.id (Settings > Users and permissions > Add user)."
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

/** Langkah persis yang hanya pemilik bisa lakukan. */
export const GSC_SETUP_STEPS = [
  "Google Cloud console > pilih/buat project khusus sigitadi.id > APIs & Services > API Library > cari 'Google Search Console API' > Enable.",
  "IAM & Admin > Service Accounts > Create service account (mis. sigitadi-gsc-readonly) > Create and continue > jangan beri role IAM apa pun > Done.",
  "Klik service account itu > tab Keys > Add key > Create new key > JSON > Create; file JSON terunduh, catat client_email-nya.",
  "Google Search Console > properti sigitadi.id > Settings > Users and permissions > Add user > masukkan client_email > pilih Restricted > Add.",
  "Vercel project my-web-porto > Settings > Environment Variables > Add: nama GSC_SERVICE_ACCOUNT_JSON, isi seluruh file JSON, environment Production saja, tipe Secret bila ada > Save > Deployments > Redeploy.",
  "Hapus salinan JSON dari Downloads sesudah terpasang; jangan kirim lewat chat dan jangan commit ke repo.",
];
