import crypto from "crypto";
import { sql, desc, and, gte } from "drizzle-orm";
import { db, isDbConnected } from "@/db";
import { visitorHits } from "@/db/schema";
import { extractClientIp, getVisitorSalt } from "@/lib/client-ip";

function toRows<T>(result: unknown): T[] {
  if (Array.isArray(result)) return result as T[];
  if (
    result &&
    typeof result === "object" &&
    "rows" in result &&
    Array.isArray((result as { rows: unknown[] }).rows)
  ) {
    return (result as { rows: T[] }).rows;
  }
  return [];
}


export interface ParsedUA {
  isBot: boolean;
  device: "desktop" | "mobile" | "tablet" | "bot" | "unknown";
  browser: string;
  os: string;
}

const BOT_REGEX =
  /bot|crawl|spider|slurp|facebookexternalhit|bingbot|googlebot|yandex|duckduckbot|baiduspider|twitterbot|headless|curl|wget|lighthouse|bytespider|semrush|ahrefs|uptime|postman/i;

/**
 * Urai User-Agent ringan tanpa dependency eksternal.
 * Menentukan tipe perangkat, sistem operasi, browser, dan deteksi bot/crawler.
 */
export function parseUserAgent(ua: string | null | undefined): ParsedUA {
  if (!ua || typeof ua !== "string") {
    return { isBot: false, device: "unknown", browser: "Unknown", os: "Unknown" };
  }

  const isBot = BOT_REGEX.test(ua);

  // Device
  let device: ParsedUA["device"] = "desktop";
  if (isBot) {
    device = "bot";
  } else if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) {
    device = "tablet";
  } else if (/mobile|iphone|ipod|android.*mobile|blackberry|phone|iemobile/i.test(ua)) {
    device = "mobile";
  }

  // OS
  let os = "Other";
  if (isBot) {
    os = "Bot";
  } else if (/iphone|ipad|ipod/i.test(ua)) {
    os = "iOS";
  } else if (/windows nt 10/i.test(ua)) {
    os = "Windows 10/11";
  } else if (/windows/i.test(ua)) {
    os = "Windows";
  } else if (/macintosh|mac os x/i.test(ua)) {
    os = "macOS";
  } else if (/android/i.test(ua)) {
    os = "Android";
  } else if (/linux/i.test(ua)) {
    os = "Linux";
  } else if (/cros/i.test(ua)) {
    os = "ChromeOS";
  }

  // Browser
  let browser = "Other";
  if (isBot) {
    browser = "Bot/Crawler";
  } else if (/edg\//i.test(ua)) {
    browser = "Edge";
  } else if (/opr\/|opera/i.test(ua)) {
    browser = "Opera";
  } else if (/samsungbrowser/i.test(ua)) {
    browser = "Samsung Internet";
  } else if (/chrome|crios/i.test(ua)) {
    browser = "Chrome";
  } else if (/firefox|fxios/i.test(ua)) {
    browser = "Firefox";
  } else if (/safari/i.test(ua) && !/chrome|crios/i.test(ua)) {
    browser = "Safari";
  }

  return { isBot, device, browser, os };
}

/**
 * Hash IP dengan salt SHA-256 (UU PDP & privasi ramah).
 * Raw IP tidak pernah masuk ke database atau log.
 */
export function hashIp(ip: string, salt: string = getVisitorSalt()): string {
  return crypto.createHash("sha256").update(`${salt}:${ip.trim()}`).digest("hex");
}

/**
 * Peta kamus ASN ke Nama Operator / ISP yang ramah dan mudah dipahami.
 * Menghindari tampilan kode teknis mentah semata (misal AS17974 -> Telkomsel).
 */
export const ASN_REGISTRY: Record<string, string> = {
  // Provider / ISP Indonesia
  AS7713: "Telkom Indonesia (IndiHome)",
  AS17974: "Telkomsel (PT Telekomunikasi Selular)",
  AS24203: "Indosat Ooredoo Hutchison (IM3)",
  AS4761: "Indosat Ooredoo Hutchison",
  AS23693: "Biznet Networks (PT Supra Primatama Nusantara)",
  AS23947: "MNC Play (PT MNC Kabel Mediacom)",
  AS24521: "MyRepublic (PT Eka Mas Republik)",
  AS136052: "First Media (PT Link Net Tbk)",
  AS24213: "XL Axiata (PT XL Axiata Tbk)",
  AS9341: "Smartfren (PT Smartfren Telecom Tbk)",
  AS55688: "CBN (PT Cyberindo Adhitama)",
  AS45727: "Moratelindo (Oxygen.id)",
  AS58395: "Fiberstar (PT Mega Akses Persada)",
  AS131759: "Balifiber (PT Bali Towerindo Sentra)",
  AS55685: "Citranet (PT Citra Jelajah Informatika)",
  AS132061: "Nusanet (PT Media Antar Nusa)",
  AS55699: "Lintasarta (PT Aplikanusa Lintasarta)",
  AS45729: "PGNCOM (PT PGAS Telekomunikasi Nusantara)",
  AS134704: "PLN Icon Plus (Icon+)",
  AS133036: "PT Mora Telematika Indonesia",
  AS136034: "Transvision (PT Indonusa Telemedia)",
  AS138977: "XLSmart Telecom",
  AS24155: "APJII / IDNIC",
  AS45778: "CBN Internet Service",
  AS17642: "Matrix (PT NAP Info Lintas Nusantara)",
  AS18004: "Artha Telekomindo",

  // Cloud Providers, Global CDNs & Tech Networks
  AS13335: "Cloudflare, Inc.",
  AS209242: "Cloudflare Warp",
  AS15169: "Google LLC",
  AS396982: "Google Cloud",
  AS19527: "Google Fiber",
  AS16509: "Amazon Web Services (AWS)",
  AS14618: "Amazon.com, Inc.",
  AS8075: "Microsoft Corporation",
  AS32934: "Meta Platforms (Facebook/Instagram)",
  AS14061: "DigitalOcean, LLC",
  AS63949: "Linode / Akamai Cloud",
  AS20473: "Vultr (The Constant Company)",
  AS54113: "Fastly CDN",
  AS20940: "Akamai Technologies",
  AS16276: "OVHcloud",
  AS24940: "Hetzner Online GmbH",
  AS46484: "Hetzner Online GmbH",
  AS714: "Apple Inc.",
  AS132203: "Tencent Cloud",
  AS37963: "Alibaba Cloud",
  AS45102: "Alibaba Cloud",
  AS7018: "AT&T Services",
  AS7922: "Comcast Cable",
  AS3356: "Lumen Technologies",
  AS1299: "Arelion (Telia)",
  AS6453: "TATA Communications",
  AS7473: "Singtel (Singapore)",
  AS4657: "StarHub Ltd",
  AS4837: "China Unicom",
  AS4134: "China Telecom",
  AS9808: "China Mobile",
  AS2516: "KDDI Corporation",
  AS4713: "NTT Communications",
  AS45899: "VNPT Telecom",
  AS7552: "Viettel Group",
};

/**
 * Format string jaringan dan ASN menjadi nama operator/ISP yang jelas dan ramah manusia.
 * Jika hanya berupa kode ASN (misal "AS17974"), otomatis dikonversi ke nama ISP resminya.
 */
export function formatReadableNetwork(
  network: string | null | undefined,
  asn?: string | null | undefined
): string {
  const rawCandidate =
    asn ||
    (typeof network === "string" && /^AS\d+/i.test(network.trim())
      ? network.trim().match(/^AS\d+/i)?.[0]
      : null) ||
    "";
  // Header edge memberi nomor polos ("17974"), kamus memakai "AS17974".
  const candidateAsn = /^\d+$/.test(String(rawCandidate).trim())
    ? `AS${String(rawCandidate).trim()}`
    : String(rawCandidate).toUpperCase().trim();

  // 1. Jika cocok dengan kamus ASN yang terdaftar
  if (candidateAsn && ASN_REGISTRY[candidateAsn]) {
    return ASN_REGISTRY[candidateAsn];
  }

  if (!network || network === "Unknown" || network === "undefined" || network === "null") {
    if (candidateAsn) {
      return `Jaringan ${candidateAsn} (ISP Publik)`;
    }
    return "Jaringan Publik / Terbuka";
  }

  const trimmed = network.trim();

  // 2. Jika nilai hanya kode ASN semata seperti "AS17974" atau "AS7713"
  const asnOnly = trimmed.match(/^AS(\d+)$/i);
  if (asnOnly) {
    const key = `AS${asnOnly[1]}`.toUpperCase();
    if (ASN_REGISTRY[key]) return ASN_REGISTRY[key];
    return `Jaringan ${key} (ISP Publik)`;
  }

  // 3. Jika nilai berupa gabungan "ASxxxx <Nama Org>"
  const asnPrefixMatch = trimmed.match(/^AS\d+[\s\-:]+(.+)$/i);
  if (asnPrefixMatch) {
    const orgName = asnPrefixMatch[1].trim();
    if (candidateAsn && ASN_REGISTRY[candidateAsn]) {
      return ASN_REGISTRY[candidateAsn];
    }
    return orgName;
  }

  // 4. Jika nilai berupa tipe koneksi seluler seperti "Cellular / 4G"
  if (/^Cellular\s*\/\s*(.+)$/i.test(trimmed)) {
    const type = trimmed.replace(/^Cellular\s*\/\s*/i, "").trim().toLowerCase();
    if (type === "4g") return "Koneksi Seluler (4G / LTE)";
    if (type === "5g") return "Koneksi Seluler (5G Superfast)";
    if (type === "3g") return "Koneksi Seluler (3G / HSPA)";
    if (type === "2g" || type === "slow-2g") return "Koneksi Seluler (2G / Edge)";
    return `Koneksi Seluler (${type.toUpperCase()})`;
  }

  return trimmed;
}

/**
 * Klasifikasi kunjungan: manusia / otomasi / belum jelas.
 *
 * Sinyal kuat otomasi: User-Agent bot, ASN/organisasi datacenter-cloud,
 * kota datacenter yang dikenal. Sinyal manusia: jaringan residensial
 * Indonesia, negara Indonesia di luar datacenter, referrer pencarian/sosial.
 * Sisanya jujur "belum jelas" — otomasi ber-UA Chrome dari IP residensial
 * atau VPN tidak bisa dibedakan dari manusia, dan manusia di luar negeri
 * tanpa referrer tidak dipaksa jadi otomasi.
 */
export type VisitorClass = "human" | "automation" | "unknown";
export type AnalyticsClassFilter = VisitorClass | "all";

export const DATACENTER_ASNS = new Set([
  "AS13335", "AS209242", // Cloudflare
  "AS15169", "AS396982", // Google / Google Cloud
  "AS16509", "AS14618", // Amazon / AWS
  "AS8075", // Microsoft
  "AS32934", // Meta
  "AS14061", // DigitalOcean
  "AS63949", // Linode / Akamai Cloud
  "AS20473", // Vultr
  "AS54113", // Fastly
  "AS20940", // Akamai
  "AS16276", // OVHcloud
  "AS24940", "AS46484", // Hetzner
  "AS132203", // Tencent Cloud
  "AS37963", "AS45102", // Alibaba Cloud
]);

export const RESIDENTIAL_ID_ASNS = new Set([
  "AS7713", "AS17974", "AS24203", "AS4761", "AS23693", "AS23947",
  "AS24521", "AS136052", "AS24213", "AS9341", "AS55688", "AS45727",
  "AS58395", "AS131759", "AS55685", "AS132061", "AS55699", "AS45729",
  "AS134704", "AS133036", "AS136034", "AS138977", "AS45778", "AS17642",
  "AS18004",
]);

/** Kota yang praktis hanya berisi datacenter besar (Google/Microsoft/AWS). */
export const DATACENTER_CITIES = new Set([
  "des moines", "council bluffs", "papillion", "altoona", "boydton",
  "boardman", "ashburn", "moses lake", "dulles", "dulles town center",
  "forest city", "lenoir", "moncks corner", "the dalles", "prineville",
  "quincy", "cheyenne", "northlake", "eagle mountain", "midlothian",
]);

const DATACENTER_ORG_PATTERN =
  /google|microsoft|amazon|cloudflare|digitalocean|meta platforms|facebook|linode|vultr|fastly|akamai|ovh|hetzner|tencent cloud|alibaba cloud|oracle cloud|hosting|datacenter|data center/i;
const RESIDENTIAL_ID_ORG_PATTERN =
  /telkom|telkomsel|indihome|indosat|biznet|xl axiata|xlsmart|smartfren|first media|myrepublic|mnc play|cbn|moratel|oxygen|fiberstar|balifiber|citranet|nusanet|lintasarta|pgncom|icon plus|transvision|artha telekomindo|matrix/i;
const HUMAN_REFERRER_PATTERN =
  /google\.|bing\.|duckduckgo|linkedin\.com|facebook\.com|instagram\.com|whatsapp\.|t\.co|twitter\.com|x\.com|github\.com|medium\.com/i;

export interface VisitorClassInput {
  isBot?: boolean | null;
  userAgent?: string | null;
  asn?: string | null;
  network?: string | null;
  country?: string | null;
  city?: string | null;
  referrer?: string | null;
}

export function normalizeAsn(asn: string | null | undefined): string {
  if (!asn) return "";
  const digits = String(asn).replace(/^AS/i, "").trim();
  return /^\d+$/.test(digits) ? `AS${digits}` : "";
}

export function classifyVisitor(input: VisitorClassInput): { visitorClass: VisitorClass; reason: string } {
  const asn = normalizeAsn(input.asn);
  const network = (input.network || "").trim();
  const country = (input.country || "").toUpperCase().trim();
  const city = decodeURIComponent(input.city || "").toLowerCase().trim();

  if (input.isBot || (input.userAgent && BOT_REGEX.test(input.userAgent))) {
    return { visitorClass: "automation", reason: "User-Agent bot/crawler" };
  }
  if (asn && DATACENTER_ASNS.has(asn)) {
    return { visitorClass: "automation", reason: `ASN datacenter/cloud (${asn})` };
  }
  if (network && DATACENTER_ORG_PATTERN.test(network)) {
    return { visitorClass: "automation", reason: `Organisasi datacenter/cloud (${network})` };
  }
  if (country === "US" && DATACENTER_CITIES.has(city)) {
    return { visitorClass: "automation", reason: `Kota datacenter (${input.city})` };
  }
  if (asn && RESIDENTIAL_ID_ASNS.has(asn)) {
    return { visitorClass: "human", reason: `Jaringan residensial Indonesia (${asn})` };
  }
  if (network && RESIDENTIAL_ID_ORG_PATTERN.test(network)) {
    return { visitorClass: "human", reason: `Operator Indonesia (${network})` };
  }
  if (country === "ID") {
    return { visitorClass: "human", reason: "Negara Indonesia di luar datacenter dikenal" };
  }
  if (input.referrer && HUMAN_REFERRER_PATTERN.test(input.referrer)) {
    return { visitorClass: "human", reason: "Referrer pencarian/sosial" };
  }
  return { visitorClass: "unknown", reason: "Sinyal tidak cukup kuat" };
}

/** Tipe koneksi ("4g" dsb) bukan penyedia jaringan; pisahkan dari nama ISP. */
export function connectionTypeOf(network: string | null | undefined): string | null {
  if (!network) return null;
  const trimmed = network.trim();
  const cellular = trimmed.match(/^Cellular\s*\/\s*(.+)$/i);
  const raw = (cellular ? cellular[1] : trimmed).trim().toLowerCase();
  if (["slow-2g", "2g", "3g", "4g", "5g"].includes(raw)) return raw.toUpperCase();
  return null;
}

/** Nama penyedia jaringan sebenarnya; tipe koneksi tidak pernah jadi penyedia. */
export function networkProviderName(
  network: string | null | undefined,
  asn?: string | null | undefined
): string {
  if (connectionTypeOf(network) && !normalizeAsn(asn)) {
    return "Penyedia tidak diketahui";
  }
  const name = formatReadableNetwork(
    connectionTypeOf(network) ? null : network,
    asn
  );
  return connectionTypeOf(name) ? "Penyedia tidak diketahui" : name;
}

// Global in-memory cache untuk debouncing hit burst dari ip+path yang sama (< 2.5s)
const recentHitsCache = new Map<string, number>();

export interface VisitorHitPayload {
  path?: string;
  referrer?: string;
  timezone?: string;
  connection?: string;
  country?: string;
  city?: string;
  region?: string;
}

export const VISITOR_ANALYTICS_ENABLED = true;

/**
 * Catat satu hit kunjungan ke database PostgreSQL secara aman dan non-blocking.
 * Jika VISITOR_ANALYTICS_ENABLED bernilai false, hit tidak akan disimpan ke database.
 */
export async function recordVisitorHit(
  headers?: Headers,
  payload: VisitorHitPayload = {}
): Promise<{ ok: boolean; rateLimited?: boolean; disabled?: boolean; optedOut?: boolean }> {
  try {
    // Penanda opt-out perangkat pemilik/admin (dipasang saat membuka /admin):
    // kunjungan pemeriksaan sendiri tidak dicatat sama sekali.
    const cookieHeader = headers?.get("cookie") || "";
    if (/(?:^|;\s*)sigitos_no_track=1(?:;|$)/.test(cookieHeader)) {
      return { ok: true, optedOut: true };
    }
    const rawPath = typeof payload?.path === "string" ? payload.path.trim() : "/";
    const path = rawPath.startsWith("/") ? rawPath.slice(0, 500) : `/${rawPath.slice(0, 499)}`;

    // Ambil IP klien terpusat (cf-connecting-ip hanya bila TRUST_CLOUDFLARE_PROXY=true)
    const ip = extractClientIp(headers, "127.0.0.1");

    const ipHash = hashIp(ip);

    // Debounce hit burst dari IP yang sama pada path yang sama dalam 2.5 detik
    const cacheKey = `${ipHash}:${path}`;
    const now = Date.now();
    const lastHit = recentHitsCache.get(cacheKey);
    if (lastHit && now - lastHit < 2500) {
      return { ok: true, rateLimited: true };
    }
    recentHitsCache.set(cacheKey, now);

    // Prune cache bila terlalu besar (> 5000 entri)
    if (recentHitsCache.size > 5000) {
      for (const [k, ts] of recentHitsCache.entries()) {
        if (now - ts > 10000) recentHitsCache.delete(k);
      }
    }

    // Jika pelacakan dinonaktifkan, hentikan tanpa menulis ke database
    if (!VISITOR_ANALYTICS_ENABLED) {
      return { ok: true, disabled: true };
    }

    const userAgent = headers?.get("user-agent") || "";
    const parsed = parseUserAgent(userAgent);

    // Bot throttling: batasi crawler dan bot maksimal 1 hit per 60 detik per IP agar hemat resource
    if (parsed.isBot) {
      const botKey = `bot:${ipHash}`;
      const lastBotHit = recentHitsCache.get(botKey);
      if (lastBotHit && now - lastBotHit < 60000) {
        return { ok: true, rateLimited: true };
      }
      recentHitsCache.set(botKey, now);
    }

    // Geolocation headers dari edge proxy (Vercel / Cloudflare)
    const country = payload.country || headers?.get("x-vercel-ip-country") || headers?.get("cf-ipcountry") || null;
    const city = payload.city || headers?.get("x-vercel-ip-city") || headers?.get("cf-ipcity") || null;
    const region = payload.region || headers?.get("x-vercel-ip-country-region") || headers?.get("cf-region") || null;
    const asn = headers?.get("x-vercel-ip-as-number") || headers?.get("cf-as-number") || null;
    // Penyedia jaringan dari ASN/organisasi edge, BUKAN tipe koneksi klien
    // ("4g" dari navigator.connection dulu tercemar jadi nama penyedia).
    const readableNetwork = asn ? networkProviderName(null, asn) : null;

    const rawTimezone =
      typeof payload.timezone === "string" && payload.timezone.trim()
        ? payload.timezone.trim().slice(0, 100)
        : headers?.get("x-vercel-ip-timezone")?.slice(0, 100) || null;

    if (isDbConnected) {
      await db.insert(visitorHits).values({
        ipHash,
        path,
        referrer: payload.referrer ? payload.referrer.slice(0, 500) : null,
        userAgent: userAgent ? userAgent.slice(0, 500) : null,
        browser: parsed.browser,
        os: parsed.os,
        device: parsed.device,
        country: country ? country.slice(0, 10) : null,
        city: city ? city.slice(0, 100) : null,
        region: region ? region.slice(0, 100) : null,
        timezone: rawTimezone,
        asn: asn ? String(asn).slice(0, 50) : null,
        network: readableNetwork ? readableNetwork.slice(0, 150) : null,
        isBot: parsed.isBot,
      });
    }

    return { ok: true };
  } catch (err) {
    console.warn("visitor analytics record warning:", err instanceof Error ? err.message : err);
    return { ok: false };
  }
}

export type AnalyticsRange = "today" | "7d" | "30d" | "all";

export interface PageStat {
  path: string;
  hits: number;
  unique: number;
}

export interface ReferrerStat {
  referrer: string;
  domain: string;
  hits: number;
}

export interface DimensionStat {
  name: string;
  count: number;
  percentage: number;
}

export interface CountryStat {
  code: string;
  name: string;
  flag: string;
  count: number;
  percentage: number;
}

export interface CityStat {
  city: string;
  count: number;
  percentage: number;
}

export interface LocationStat {
  countryCode: string;
  countryName: string;
  flag: string;
  city: string | null;
  region: string | null;
  fullLocation: string;
  count: number;
  percentage: number;
}

export interface TimezoneStat {
  timezone: string;
  count: number;
  percentage: number;
}

export interface NetworkStat {
  network: string;
  count: number;
  percentage: number;
}

export interface DailyTrendStat {
  date: string;
  hits: number;
  unique: number;
}

export interface RecentVisitLog {
  id: string;
  path: string;
  referrer: string | null;
  browser: string | null;
  os: string | null;
  device: string | null;
  country: string | null;
  countryName: string;
  countryFlag: string;
  city: string | null;
  region: string | null;
  fullLocation: string;
  timezone: string | null;
  asn: string | null;
  network: string | null;
  isBot: boolean;
  visitorClass: VisitorClass;
  classReason: string;
  createdAt: Date;
  ipHashShort: string;
}

export interface ClassStat {
  hits: number;
  unique: number;
  todayHits: number;
  todayUnique: number;
}

export interface VisitorAnalyticsSummary {
  totalHits: number;
  uniqueVisitors: number;
  todayHits: number;
  todayUniq: number;
  /** Rincian per kelas pada rentang terpilih (semua kelas, bukan filter aktif). */
  classBreakdown: Record<VisitorClass, ClassStat>;
  /** Hit pertama yang pernah tercatat; label rentang tidak boleh mengarang. */
  dataSince: string | null;
  connectionBreakdown: DimensionStat[];
  topPages: PageStat[];
  topReferrers: ReferrerStat[];
  deviceBreakdown: DimensionStat[];
  browserBreakdown: DimensionStat[];
  osBreakdown: DimensionStat[];
  countryBreakdown: CountryStat[];
  cityBreakdown: CityStat[];
  locationBreakdown: LocationStat[];
  timezoneBreakdown: TimezoneStat[];
  networkBreakdown: NetworkStat[];
  dailyTrend: DailyTrendStat[];
  recentVisits: RecentVisitLog[];
}

/**
 * Konversi ISO 3166-1 alpha-2 code menjadi emoji bendera dan nama negara.
 */
export function getCountryInfo(code: string | null | undefined): { code: string; name: string; flag: string } {
  if (!code || code === "Unknown" || code === "--") {
    return { code: "--", name: "Tidak Diketahui", flag: "🌐" };
  }
  const cleanCode = code.toUpperCase().trim();
  let flag = "🌐";
  if (/^[A-Z]{2}$/.test(cleanCode)) {
    const codePoints = [...cleanCode].map((c) => 127397 + c.charCodeAt(0));
    flag = String.fromCodePoint(...codePoints);
  }

  const COUNTRY_NAMES: Record<string, string> = {
    ID: "Indonesia",
    US: "Amerika Serikat",
    SG: "Singapura",
    MY: "Malaysia",
    JP: "Jepang",
    AU: "Australia",
    GB: "Inggris (UK)",
    DE: "Jerman",
    NL: "Belanda",
    FR: "Prancis",
    IN: "India",
    CN: "Tiongkok",
    KR: "Korea Selatan",
    CA: "Kanada",
    BR: "Brasil",
    RU: "Rusia",
    VN: "Vietnam",
    TH: "Thailand",
    PH: "Filipina",
    HK: "Hong Kong",
    TW: "Taiwan",
  };

  const name = COUNTRY_NAMES[cleanCode] || cleanCode;
  return { code: cleanCode, name, flag };
}

/**
 * Normalisasi URL referrer menjadi domain bersih untuk grouping.
 */
export function extractReferrerDomain(rawReferrer: string | null | undefined): string {
  if (!rawReferrer) return "Langsung / Direct";
  try {
    const url = new URL(rawReferrer);
    const host = url.hostname.replace(/^www\./, "");
    if (host.includes("google.")) return "Google";
    if (host.includes("bing.")) return "Bing";
    if (host.includes("github.com")) return "GitHub";
    if (host.includes("linkedin.com")) return "LinkedIn";
    if (host.includes("t.co") || host.includes("twitter.com") || host.includes("x.com")) return "X (Twitter)";
    if (host.includes("facebook.com")) return "Facebook";
    if (host.includes("instagram.com")) return "Instagram";
    if (host.includes("whatsapp.")) return "WhatsApp";
    return host;
  } catch {
    return rawReferrer.slice(0, 30);
  }
}

// Cache in-memory berdurasi 30 detik untuk ringkasan analitik agar hemat CPU & query database
const analyticsCache = new Map<string, { data: VisitorAnalyticsSummary; expiresAt: number }>();

/**
 * Ekspresi SQL klasifikasi, diturunkan dari konstanta yang sama dengan
 * classifyVisitor agar data lama ikut terklasifikasi tanpa migrasi.
 */
function visitorClassSql() {
  const asnExpr = sql`'AS' || regexp_replace(coalesce(asn, ''), '^AS', '', 'i')`;
  const dcAsns = sql.join([...DATACENTER_ASNS].map((a) => sql`${a}`), sql`, `);
  const resAsns = sql.join([...RESIDENTIAL_ID_ASNS].map((a) => sql`${a}`), sql`, `);
  const dcCities = sql.join([...DATACENTER_CITIES].map((c) => sql`${c}`), sql`, `);
  return sql`CASE
    WHEN is_bot = true THEN 'automation'
    WHEN ${asnExpr} IN (${dcAsns}) THEN 'automation'
    WHEN coalesce(network, '') ~* ${DATACENTER_ORG_PATTERN.source} THEN 'automation'
    WHEN upper(coalesce(country, '')) = 'US'
      AND replace(lower(coalesce(city, '')), '%20', ' ') IN (${dcCities}) THEN 'automation'
    WHEN ${asnExpr} IN (${resAsns}) THEN 'human'
    WHEN coalesce(network, '') ~* ${RESIDENTIAL_ID_ORG_PATTERN.source} THEN 'human'
    WHEN upper(coalesce(country, '')) = 'ID' THEN 'human'
    WHEN coalesce(referrer, '') ~* ${HUMAN_REFERRER_PATTERN.source} THEN 'human'
    ELSE 'unknown'
  END`;
}

/**
 * Ambil analitik lengkap dari database PostgreSQL.
 * classFilter menyaring breakdown; kartu per kelas selalu semua kelas.
 */
export async function getVisitorAnalytics(
  range: AnalyticsRange = "30d",
  classFilter: AnalyticsClassFilter = "all"
): Promise<VisitorAnalyticsSummary> {
  const cacheKey = `${range}:${classFilter}`;
  const nowMs = Date.now();
  const cached = analyticsCache.get(cacheKey);
  if (cached && nowMs < cached.expiresAt) {
    return cached.data;
  }

  const emptyResult: VisitorAnalyticsSummary = {
    totalHits: 0,
    uniqueVisitors: 0,
    todayHits: 0,
    todayUniq: 0,
    classBreakdown: {
      human: { hits: 0, unique: 0, todayHits: 0, todayUnique: 0 },
      automation: { hits: 0, unique: 0, todayHits: 0, todayUnique: 0 },
      unknown: { hits: 0, unique: 0, todayHits: 0, todayUnique: 0 },
    },
    dataSince: null,
    connectionBreakdown: [],
    topPages: [],
    topReferrers: [],
    deviceBreakdown: [],
    browserBreakdown: [],
    osBreakdown: [],
    countryBreakdown: [],
    cityBreakdown: [],
    locationBreakdown: [],
    timezoneBreakdown: [],
    networkBreakdown: [],
    dailyTrend: [],
    recentVisits: [],
  };

  if (!isDbConnected) {
    return emptyResult;
  }

  try {
    const now = new Date();
    // Tentukan awal hari dalam zona waktu Asia/Jakarta (WIB, UTC+7)
    const jakartaDateStr = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(now);

    const startOfTodayJakarta = new Date(`${jakartaDateStr}T00:00:00+07:00`);

    let since: Date | null = null;
    if (range === "today") {
      since = startOfTodayJakarta;
    } else if (range === "7d") {
      since = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (range === "30d") {
      since = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    const sinceIso = since ? since.toISOString() : null;
    const startOfTodayJakartaIso = startOfTodayJakarta.toISOString();

    // Filter kondisi query: kelas kunjungan terpilih
    const classExpr = visitorClassSql();
    const botCondition =
      classFilter === "all" ? sql`1=1` : sql`(${classExpr}) = ${classFilter}`;
    const rangeCondition = sinceIso ? sql`created_at >= ${sinceIso}::timestamptz` : sql`1=1`;

    // 1. Overall stats
    const totalQuery = await db.execute<{
      total_hits: number;
      unique_visitors: number;
    }>(sql`
      SELECT
        COUNT(*)::int AS total_hits,
        COUNT(DISTINCT ip_hash)::int AS unique_visitors
      FROM visitor_hits
      WHERE ${botCondition} AND ${rangeCondition}
    `);

    const todayQuery = await db.execute<{
      today_hits: number;
      today_uniq: number;
    }>(sql`
      SELECT
        COUNT(*)::int AS today_hits,
        COUNT(DISTINCT ip_hash)::int AS today_uniq
      FROM visitor_hits
      WHERE ${botCondition} AND created_at >= ${startOfTodayJakartaIso}::timestamptz
    `);

    const totalRows = toRows<{ total_hits: number; unique_visitors: number }>(totalQuery);
    const todayRows = toRows<{ today_hits: number; today_uniq: number }>(todayQuery);
    const totalHits = Number(totalRows[0]?.total_hits || 0);
    const uniqueVisitors = Number(totalRows[0]?.unique_visitors || 0);
    const todayHits = Number(todayRows[0]?.today_hits || 0);
    const todayUniq = Number(todayRows[0]?.today_uniq || 0);

    // 1b. Rincian per kelas (semua kelas, rentang terpilih + hari ini)
    const classQuery = await db.execute<{
      visitor_class: VisitorClass;
      hits: number;
      unique: number;
      today_hits: number;
      today_unique: number;
    }>(sql`
      SELECT
        (${classExpr}) AS visitor_class,
        COUNT(*) FILTER (WHERE ${rangeCondition})::int AS hits,
        COUNT(DISTINCT ip_hash) FILTER (WHERE ${rangeCondition})::int AS unique,
        COUNT(*) FILTER (WHERE created_at >= ${startOfTodayJakartaIso}::timestamptz)::int AS today_hits,
        COUNT(DISTINCT ip_hash) FILTER (WHERE created_at >= ${startOfTodayJakartaIso}::timestamptz)::int AS today_unique
      FROM visitor_hits
      GROUP BY visitor_class
    `);
    const classBreakdown: Record<VisitorClass, ClassStat> = {
      human: { hits: 0, unique: 0, todayHits: 0, todayUnique: 0 },
      automation: { hits: 0, unique: 0, todayHits: 0, todayUnique: 0 },
      unknown: { hits: 0, unique: 0, todayHits: 0, todayUnique: 0 },
    };
    for (const r of toRows<{
      visitor_class: VisitorClass;
      hits: number;
      unique: number;
      today_hits: number;
      today_unique: number;
    }>(classQuery)) {
      if (r.visitor_class in classBreakdown) {
        classBreakdown[r.visitor_class] = {
          hits: Number(r.hits),
          unique: Number(r.unique),
          todayHits: Number(r.today_hits),
          todayUnique: Number(r.today_unique),
        };
      }
    }

    const sinceQuery = await db.execute<{ data_since: string | null }>(sql`
      SELECT MIN(created_at)::text AS data_since FROM visitor_hits
    `);
    const dataSince = toRows<{ data_since: string | null }>(sinceQuery)[0]?.data_since || null;

    // 2. Top Pages
    const pagesQuery = await db.execute<{
      path: string;
      hits: number;
      unique: number;
    }>(sql`
      SELECT
        path,
        COUNT(*)::int AS hits,
        COUNT(DISTINCT ip_hash)::int AS unique
      FROM visitor_hits
      WHERE ${botCondition} AND ${rangeCondition}
      GROUP BY path
      ORDER BY hits DESC
      LIMIT 15
    `);

    const topPages: PageStat[] = toRows<{ path: string; hits: number; unique: number }>(pagesQuery).map((r) => ({
      path: String(r.path),
      hits: Number(r.hits),
      unique: Number(r.unique),
    }));

    // 3. Top Referrers
    const referrersQuery = await db.execute<{
      referrer: string | null;
      hits: number;
    }>(sql`
      SELECT
        COALESCE(referrer, 'direct') AS referrer,
        COUNT(*)::int AS hits
      FROM visitor_hits
      WHERE ${botCondition} AND ${rangeCondition}
      GROUP BY referrer
      ORDER BY hits DESC
      LIMIT 15
    `);

    // Grouping per domain
    const domainMap = new Map<string, { referrer: string; domain: string; hits: number }>();
    for (const r of toRows<{ referrer: string | null; hits: number }>(referrersQuery)) {
      const ref = r.referrer === "direct" ? null : String(r.referrer);
      const domain = extractReferrerDomain(ref);
      const hits = Number(r.hits);
      const existing = domainMap.get(domain);
      if (existing) {
        existing.hits += hits;
      } else {
        domainMap.set(domain, { referrer: ref || "Langsung / Direct", domain, hits });
      }
    }
    const topReferrers = Array.from(domainMap.values())
      .sort((a, b) => b.hits - a.hits)
      .slice(0, 10);

    // Query negara, kota, jaringan, lokasi, perangkat, browser, OS, dan zona waktu
    const [
      countryQuery,
      citiesQuery,
      networksQuery,
      locationsQuery,
      deviceQuery,
      browserQuery,
      osQuery,
      timezoneQuery,
    ] = await Promise.all([
      db.execute<{ name: string | null; count: number }>(sql`
        SELECT
          COALESCE(country, 'Unknown') AS name,
          COUNT(*)::int AS count
        FROM visitor_hits
        WHERE ${botCondition} AND ${rangeCondition}
        GROUP BY country
        ORDER BY count DESC
        LIMIT 10
      `),
      db.execute<{ city: string | null; count: number }>(sql`
        SELECT
          city,
          COUNT(*)::int AS count
        FROM visitor_hits
        WHERE ${botCondition} AND ${rangeCondition} AND city IS NOT NULL AND city != ''
        GROUP BY city
        ORDER BY count DESC
        LIMIT 10
      `),
      db.execute<{ network: string | null; asn: string | null; count: number }>(sql`
        SELECT
          network,
          asn,
          COUNT(*)::int AS count
        FROM visitor_hits
        WHERE ${botCondition} AND ${rangeCondition} AND (network IS NOT NULL OR asn IS NOT NULL)
        GROUP BY network, asn
        ORDER BY count DESC
        LIMIT 30
      `),
      db.execute<{ country: string | null; city: string | null; region: string | null; count: number }>(sql`
        SELECT
          country,
          city,
          region,
          COUNT(*)::int AS count
        FROM visitor_hits
        WHERE ${botCondition} AND ${rangeCondition} AND (country IS NOT NULL OR city IS NOT NULL OR region IS NOT NULL)
        GROUP BY country, city, region
        ORDER BY count DESC
        LIMIT 12
      `),
      db.execute<{ name: string | null; count: number }>(sql`
        SELECT
          COALESCE(NULLIF(device, ''), 'unknown') AS name,
          COUNT(*)::int AS count
        FROM visitor_hits
        WHERE ${botCondition} AND ${rangeCondition}
        GROUP BY device
        ORDER BY count DESC
        LIMIT 8
      `),
      db.execute<{ name: string | null; count: number }>(sql`
        SELECT
          COALESCE(NULLIF(browser, ''), 'Unknown') AS name,
          COUNT(*)::int AS count
        FROM visitor_hits
        WHERE ${botCondition} AND ${rangeCondition}
        GROUP BY browser
        ORDER BY count DESC
        LIMIT 10
      `),
      db.execute<{ name: string | null; count: number }>(sql`
        SELECT
          COALESCE(NULLIF(os, ''), 'Unknown') AS name,
          COUNT(*)::int AS count
        FROM visitor_hits
        WHERE ${botCondition} AND ${rangeCondition}
        GROUP BY os
        ORDER BY count DESC
        LIMIT 10
      `),
      db.execute<{ name: string | null; count: number }>(sql`
        SELECT
          COALESCE(NULLIF(timezone, ''), 'Unknown') AS name,
          COUNT(*)::int AS count
        FROM visitor_hits
        WHERE ${botCondition} AND ${rangeCondition} AND timezone IS NOT NULL AND timezone != ''
        GROUP BY timezone
        ORDER BY count DESC
        LIMIT 10
      `),
    ]);

    const toDimensionStats = (q: unknown): DimensionStat[] =>
      toRows<{ name: string | null; count: number }>(q).map((r) => ({
        name: String(r.name || "Unknown"),
        count: Number(r.count),
        percentage: totalHits > 0 ? Math.round((Number(r.count) / totalHits) * 100) : 0,
      }));

    const deviceBreakdown = toDimensionStats(deviceQuery);
    const browserBreakdown = toDimensionStats(browserQuery);
    const osBreakdown = toDimensionStats(osQuery);
    const timezoneBreakdown: TimezoneStat[] = toRows<{ name: string | null; count: number }>(timezoneQuery).map((r) => ({
      timezone: String(r.name || "Unknown"),
      count: Number(r.count),
      percentage: totalHits > 0 ? Math.round((Number(r.count) / totalHits) * 100) : 0,
    }));

    const countryBreakdown: CountryStat[] = toRows<{ name: string | null; count: number }>(countryQuery).map((c) => {
      const info = getCountryInfo(c.name);
      return {
        code: info.code,
        name: info.name,
        flag: info.flag,
        count: Number(c.count),
        percentage: totalHits > 0 ? Math.round((Number(c.count) / totalHits) * 100) : 0,
      };
    });

    const cityBreakdown: CityStat[] = toRows<{ city: string | null; count: number }>(citiesQuery).map((r) => ({
      city: String(r.city || "Unknown"),
      count: Number(r.count),
      percentage: totalHits > 0 ? Math.round((Number(r.count) / totalHits) * 100) : 0,
    }));

    // Agregasi nama jaringan manusiawi yang rapi dan terstandardisasi
    const networkMap = new Map<string, number>();
    for (const r of toRows<{ network: string | null; asn: string | null; count: number }>(networksQuery)) {
      const cleanName = networkProviderName(r.network, r.asn);
      networkMap.set(cleanName, (networkMap.get(cleanName) || 0) + Number(r.count));
    }
    // Tipe koneksi dari data lama ("4g" tersimpan di kolom network) tampil
    // sebagai dimensi sendiri, tidak lagi menyamar jadi penyedia.
    const connectionMap = new Map<string, number>();
    for (const r of toRows<{ network: string | null; asn: string | null; count: number }>(networksQuery)) {
      const ct = connectionTypeOf(r.network);
      if (ct) connectionMap.set(ct, (connectionMap.get(ct) || 0) + Number(r.count));
    }
    const connectionBreakdown: DimensionStat[] = Array.from(connectionMap.entries())
      .map(([name, count]) => ({
        name,
        count,
        percentage: totalHits > 0 ? Math.round((count / totalHits) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    const networkBreakdown: NetworkStat[] = Array.from(networkMap.entries())
      .map(([network, count]) => ({
        network,
        count,
        percentage: totalHits > 0 ? Math.round((count / totalHits) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const locationBreakdown: LocationStat[] = toRows<{
      country: string | null;
      city: string | null;
      region: string | null;
      count: number;
    }>(locationsQuery).map((r) => {
      const countryInfo = getCountryInfo(r.country);
      const locParts: string[] = [];
      if (r.city) locParts.push(r.city);
      if (r.region) locParts.push(r.region);
      if (countryInfo.name && countryInfo.name !== "--") locParts.push(countryInfo.name);
      const fullLocation = locParts.length > 0 ? locParts.join(", ") : "Tidak Diketahui";

      return {
        countryCode: countryInfo.code,
        countryName: countryInfo.name,
        flag: countryInfo.flag,
        city: r.city ? String(r.city) : null,
        region: r.region ? String(r.region) : null,
        fullLocation,
        count: Number(r.count),
        percentage: totalHits > 0 ? Math.round((Number(r.count) / totalHits) * 100) : 0,
      };
    });

    // 4. Daily Trend
    const trendQuery = await db.execute<{
      day: string;
      hits: number;
      unique: number;
    }>(sql`
      SELECT
        TO_CHAR(created_at AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM-DD') AS day,
        COUNT(*)::int AS hits,
        COUNT(DISTINCT ip_hash)::int AS unique
      FROM visitor_hits
      WHERE ${botCondition} AND ${rangeCondition}
      GROUP BY day
      ORDER BY day ASC
      LIMIT 60
    `);

    const dailyTrend: DailyTrendStat[] = toRows<{ day: string; hits: number; unique: number }>(trendQuery).map((r) => ({
      date: String(r.day),
      hits: Number(r.hits),
      unique: Number(r.unique),
    }));

    // 5. Recent Visits Log (mengikuti filter kelas + rentang)
    const recentConditions = [];
    if (classFilter !== "all") {
      recentConditions.push(sql`(${visitorClassSql()}) = ${classFilter}`);
    }
    if (since) recentConditions.push(gte(visitorHits.createdAt, since));
    const recentWhere = recentConditions.length > 0 ? and(...recentConditions) : undefined;

    const recentRows = await db
      .select()
      .from(visitorHits)
      .where(recentWhere)
      .orderBy(desc(visitorHits.createdAt))
      .limit(30);

    const recentVisits: RecentVisitLog[] = recentRows.map((r) => {
      const countryInfo = getCountryInfo(r.country);
      const locParts: string[] = [];
      if (r.city) locParts.push(r.city);
      if (r.region) locParts.push(r.region);
      if (countryInfo.name && countryInfo.name !== "--") locParts.push(countryInfo.name);
      const fullLocation = locParts.length > 0 ? locParts.join(", ") : "-";

      return {
        id: r.id,
        path: r.path,
        referrer: r.referrer,
        browser: r.browser,
        os: r.os,
        device: r.device,
        country: r.country,
        countryName: countryInfo.name,
        countryFlag: countryInfo.flag,
        city: r.city,
        region: r.region,
        fullLocation,
        timezone: r.timezone,
        asn: r.asn,
        network: networkProviderName(r.network, r.asn),
        isBot: r.isBot,
        ...(() => {
          const c = classifyVisitor(r);
          return { visitorClass: c.visitorClass, classReason: c.reason };
        })(),
        createdAt: r.createdAt,
        ipHashShort: r.ipHash.slice(0, 8),
      };
    });

    const result: VisitorAnalyticsSummary = {
      totalHits,
      uniqueVisitors,
      todayHits,
      todayUniq,
      classBreakdown,
      dataSince,
      connectionBreakdown,
      topPages,
      topReferrers,
      deviceBreakdown,
      browserBreakdown,
      osBreakdown,
      countryBreakdown,
      cityBreakdown,
      locationBreakdown,
      timezoneBreakdown,
      networkBreakdown,
      dailyTrend,
      recentVisits,
    };

    analyticsCache.set(cacheKey, { data: result, expiresAt: nowMs + 30000 });
    return result;
  } catch (err) {
    console.error("Failed to query visitor analytics:", err);
    return emptyResult;
  }
}
