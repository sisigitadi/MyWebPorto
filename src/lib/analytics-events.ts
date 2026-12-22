import { sql } from "drizzle-orm";
import { db, isDbConnected } from "@/db";
import { extractClientIp } from "@/lib/client-ip";
import {
  classifyVisitor,
  hashIp,
  networkProviderName,
  parseUserAgent,
  type AnalyticsRange,
  type VisitorClass,
} from "@/lib/visitor-analytics";

/**
 * Pencatatan peristiwa klik untuk review & revisi konten.
 *
 * Melengkapi visitor_hits (tayangan halaman): tabel analytics_events
 * mencatat klik yang berarti — tombol Beli toko, CTA/email layanan,
 * klik keluar dari artikel ke layanan/toko, dan membuka proyek/sertifikat.
 * Klasifikasi Manusia/Otomasi/Belum Jelas memakai classifyVisitor yang
 * sama persis dengan analitik kunjungan, jadi angkanya konsisten.
 * Tidak ada data pribadi: IP hanya disimpan sebagai hash bersalt.
 *
 * Siap diperluas untuk produk sendiri nanti: eventType bebas teks
 * (mis. "order_started", "payment_paid") dengan section/item yang sama,
 * tanpa mengubah skema.
 */

export const SERVICE_SLUGS = [
  "narasumber",
  "audit-keamanan-website",
  "ai-trainer",
  "integrasi-ai",
  "pembuatan-website",
  "pembuatan-web-app",
  "konsultan-wazuh-siem",
  "pelatihan-prompt-engineering",
  "chatbot-whatsapp-ai",
  "keamanan-siber-umkm",
  "otomasi-workflow-ai",
  "jasa-evaluasi-llm",
] as const;

export type AnalyticsSection =
  | "toko"
  | "layanan"
  | "artikel"
  | "proyek"
  | "sertifikat"
  | "lainnya";

export interface ClickClassification {
  eventType: string;
  section: AnalyticsSection;
  itemSlug: string | null;
  target: string;
}

function pathOf(href: string): string | null {
  try {
    if (href.startsWith("/")) return href.split(/[?#]/)[0];
    const url = new URL(href);
    if (url.hostname === "sigitadi.id" || url.hostname === "www.sigitadi.id") {
      return url.pathname;
    }
    return null;
  } catch {
    return null;
  }
}

function slugAfter(path: string, prefix: string): string | null {
  if (!path.startsWith(prefix)) return null;
  const slug = path.slice(prefix.length).split("/")[0];
  return slug ? decodeURIComponent(slug) : null;
}

/**
 * Tentukan arti sebuah klik dari halaman asal + tujuan tautan.
 * Mengembalikan null untuk klik yang tidak perlu dicatat (navigasi biasa).
 * data-analytics-* pada tombol Beli memberi slug produk yang persis.
 */
export function classifyClick(input: {
  sourcePath: string;
  href: string;
  dataEvent?: string | null;
  dataSection?: string | null;
  dataItem?: string | null;
}): ClickClassification | null {
  const source = (input.sourcePath || "/").split(/[?#]/)[0];
  const href = (input.href || "").trim();
  if (!href || href.startsWith("#") || href.startsWith("javascript:")) return null;

  // Tombol berlabel eksplisit (Beli toko) menang atas tebakan dari href.
  if (input.dataEvent) {
    return {
      eventType: input.dataEvent.slice(0, 50),
      section: (["toko", "layanan", "artikel", "proyek", "sertifikat"].includes(
        input.dataSection || ""
      )
        ? input.dataSection
        : "lainnya") as AnalyticsSection,
      itemSlug: input.dataItem ? input.dataItem.slice(0, 200) : slugAfter(source, "/toko/"),
      target: href.slice(0, 500),
    };
  }

  const sourceService = SERVICE_SLUGS.find((s) => source === `/${s}`);
  const sourceArticle = slugAfter(source, "/artikel/");
  const targetPath = pathOf(href);
  const targetService = targetPath
    ? SERVICE_SLUGS.find((s) => targetPath === `/${s}`)
    : undefined;

  // Email / WhatsApp / Agency dari halaman layanan = CTA layanan.
  const isContactCta =
    href.startsWith("mailto:") ||
    /wa\.me|api\.whatsapp\.com/.test(href) ||
    href.includes("agency.sigitadi.id");
  if (isContactCta) {
    const target = href.startsWith("mailto:")
      ? "email"
      : href.includes("agency.sigitadi.id")
        ? "agency"
        : "whatsapp";
    if (sourceService) {
      return { eventType: "cta_click", section: "layanan", itemSlug: sourceService, target };
    }
    if (sourceArticle) {
      return { eventType: "outbound_click", section: "artikel", itemSlug: sourceArticle, target };
    }
    return { eventType: "cta_click", section: "lainnya", itemSlug: null, target };
  }

  if (!targetPath) return null;

  // Dari artikel ke layanan/toko = artikel berhasil mengantar pembaca.
  if (sourceArticle && (targetService || targetPath.startsWith("/toko"))) {
    return {
      eventType: "outbound_click",
      section: "artikel",
      itemSlug: sourceArticle,
      target: targetPath,
    };
  }

  // Membuka detail proyek/sertifikat/produk/artikel/layanan dari mana pun.
  const project = slugAfter(targetPath, "/proyek/");
  if (project) return { eventType: "open_click", section: "proyek", itemSlug: project, target: targetPath };
  const cert = slugAfter(targetPath, "/sertifikat/");
  if (cert) return { eventType: "open_click", section: "sertifikat", itemSlug: cert, target: targetPath };
  const product = slugAfter(targetPath, "/toko/");
  if (product && !source.startsWith("/toko/")) {
    return { eventType: "open_click", section: "toko", itemSlug: product, target: targetPath };
  }
  if (targetService && source !== targetPath) {
    return { eventType: "open_click", section: "layanan", itemSlug: targetService, target: targetPath };
  }
  return null;
}

/** Bagian + item dari path tayangan, untuk ringkasan per item. */
export function sectionItemOfPath(path: string): {
  section: AnalyticsSection;
  itemSlug: string | null;
} {
  const clean = (path || "/").split(/[?#]/)[0];
  const service = SERVICE_SLUGS.find((s) => clean === `/${s}`);
  if (service) return { section: "layanan", itemSlug: service };
  const article = slugAfter(clean, "/artikel/");
  if (article) return { section: "artikel", itemSlug: article };
  const product = slugAfter(clean, "/toko/");
  if (product) return { section: "toko", itemSlug: product };
  if (clean === "/toko") return { section: "toko", itemSlug: null };
  const project = slugAfter(clean, "/proyek/");
  if (project) return { section: "proyek", itemSlug: project };
  const cert = slugAfter(clean, "/sertifikat/");
  if (cert) return { section: "sertifikat", itemSlug: cert };
  return { section: "lainnya", itemSlug: null };
}

let tableReady: Promise<void> | null = null;

/**
 * Buat tabel bila belum ada (idempoten). Migrasi drizzle 0015 adalah
 * jalur resmi; ini jaring pengaman agar produksi tidak menunggu migrasi
 * manual — pola yang sama seperti klasifikasi tanpa migrasi sebelumnya.
 */
export function ensureAnalyticsEventsTable(): Promise<void> {
  if (!tableReady) {
    tableReady = (async () => {
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS analytics_events (
          id text PRIMARY KEY,
          event_type text NOT NULL,
          section text NOT NULL,
          item_slug text,
          item_label text,
          source_path text NOT NULL,
          target text,
          visitor_class text NOT NULL DEFAULT 'unknown',
          ip_hash text NOT NULL,
          user_agent text,
          asn text,
          network text,
          country text,
          city text,
          is_bot boolean NOT NULL DEFAULT false,
          created_at timestamptz NOT NULL DEFAULT now()
        )`);
      await db.execute(
        sql`CREATE INDEX IF NOT EXISTS analytics_events_created_at_idx ON analytics_events (created_at)`
      );
      await db.execute(
        sql`CREATE INDEX IF NOT EXISTS analytics_events_section_item_idx ON analytics_events (section, item_slug)`
      );
      await db.execute(
        sql`ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY`
      );
    })().catch((err) => {
      tableReady = null;
      throw err;
    });
  }
  return tableReady;
}

export interface AnalyticsEventPayload {
  sourcePath?: string;
  href?: string;
  dataEvent?: string;
  dataSection?: string;
  dataItem?: string;
  itemLabel?: string;
}

const recentEvents = new Map<string, number>();

export async function recordAnalyticsEvent(
  headers: Headers | undefined,
  payload: AnalyticsEventPayload
): Promise<{ ok: boolean; recorded?: boolean; optedOut?: boolean; rateLimited?: boolean }> {
  try {
    const cookieHeader = headers?.get("cookie") || "";
    if (/(?:^|;\s*)sigitos_no_track=1(?:;|$)/.test(cookieHeader)) {
      return { ok: true, optedOut: true };
    }
    const sourcePath = (payload.sourcePath || "/").slice(0, 500);
    const classified = classifyClick({
      sourcePath,
      href: payload.href || "",
      dataEvent: payload.dataEvent,
      dataSection: payload.dataSection,
      dataItem: payload.dataItem,
    });
    if (!classified || !isDbConnected) return { ok: true, recorded: false };

    const ip = extractClientIp(headers, "127.0.0.1");
    const ipHash = hashIp(ip);
    // Klik ganda tidak sengaja dalam 2,5 detik dihitung satu.
    const dedupeKey = `${ipHash}:${classified.eventType}:${classified.itemSlug}:${sourcePath}`;
    const now = Date.now();
    if (now - (recentEvents.get(dedupeKey) || 0) < 2500) {
      return { ok: true, rateLimited: true };
    }
    recentEvents.set(dedupeKey, now);
    if (recentEvents.size > 5000) {
      for (const [k, ts] of recentEvents) if (now - ts > 10000) recentEvents.delete(k);
    }

    const userAgent = headers?.get("user-agent") || "";
    const parsed = parseUserAgent(userAgent);
    const asn = headers?.get("x-vercel-ip-as-number") || headers?.get("cf-as-number") || null;
    const network = asn ? networkProviderName(null, asn) : null;
    const country =
      headers?.get("x-vercel-ip-country") || headers?.get("cf-ipcountry") || null;
    const city = headers?.get("x-vercel-ip-city") || headers?.get("cf-ipcity") || null;
    const { visitorClass } = classifyVisitor({
      isBot: parsed.isBot,
      asn,
      network,
      country,
      city,
    });

    await ensureAnalyticsEventsTable();
    await db.execute(sql`
      INSERT INTO analytics_events
        (id, event_type, section, item_slug, item_label, source_path, target,
         visitor_class, ip_hash, user_agent, asn, network, country, city, is_bot)
      VALUES
        (${crypto.randomUUID()}, ${classified.eventType}, ${classified.section},
         ${classified.itemSlug}, ${payload.itemLabel?.slice(0, 200) || null},
         ${sourcePath}, ${classified.target}, ${visitorClass}, ${ipHash},
         ${userAgent.slice(0, 500) || null}, ${asn ? String(asn).slice(0, 50) : null},
         ${network?.slice(0, 150) || null}, ${country?.slice(0, 10) || null},
         ${city?.slice(0, 100) || null}, ${parsed.isBot})`);
    return { ok: true, recorded: true };
  } catch (err) {
    console.warn(
      "analytics event record warning:",
      err instanceof Error ? err.message : err
    );
    return { ok: false };
  }
}

export interface SectionItemStat {
  section: AnalyticsSection;
  itemSlug: string;
  itemLabel: string | null;
  viewsHuman: number;
  viewsAutomation: number;
  viewsUnknown: number;
  clicksHuman: number;
  clicksAutomation: number;
  clicksUnknown: number;
  /** Klik manusia per 100 tayangan manusia; null bila belum ada tayangan. */
  clickRateHuman: number | null;
  lastEventAt: string | null;
}

export interface AnalyticsEventsSummary {
  dataSince: string | null;
  totalClicksHuman: number;
  totalClicksAutomation: number;
  totalClicksUnknown: number;
  bySection: Record<AnalyticsSection, SectionItemStat[]>;
  recentBuyClicks: {
    itemSlug: string | null;
    itemLabel: string | null;
    sourcePath: string;
    visitorClass: VisitorClass;
    createdAt: string;
  }[];
}

const EMPTY: AnalyticsEventsSummary = {
  dataSince: null,
  totalClicksHuman: 0,
  totalClicksAutomation: 0,
  totalClicksUnknown: 0,
  bySection: { toko: [], layanan: [], artikel: [], proyek: [], sertifikat: [], lainnya: [] },
  recentBuyClicks: [],
};

function toRows<T>(result: unknown): T[] {
  if (Array.isArray(result)) return result as T[];
  if (result && typeof result === "object" && "rows" in result) {
    const rows = (result as { rows: unknown }).rows;
    if (Array.isArray(rows)) return rows as T[];
  }
  return [];
}

function sinceFor(range: AnalyticsRange): Date | null {
  const now = new Date();
  if (range === "today") {
    const jakarta = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(now);
    return new Date(`${jakarta}T00:00:00+07:00`);
  }
  if (range === "7d") return new Date(now.getTime() - 7 * 86400000);
  if (range === "30d") return new Date(now.getTime() - 30 * 86400000);
  return null;
}

/**
 * Ringkasan per item: tayangan dari visitor_hits digabung klik dari
 * analytics_events. Manusia angka utama; otomasi & belum jelas terpisah.
 */
export async function getAnalyticsEventsSummary(
  range: AnalyticsRange = "30d"
): Promise<AnalyticsEventsSummary> {
  if (!isDbConnected) return EMPTY;
  try {
    await ensureAnalyticsEventsTable();
    const since = sinceFor(range);
    const sinceIso = since ? since.toISOString() : null;
    const rangeCond = sinceIso
      ? sql`created_at >= ${sinceIso}::timestamptz`
      : sql`1=1`;

    const clickRows = toRows<{
      section: string;
      item_slug: string | null;
      item_label: string | null;
      visitor_class: string;
      clicks: number;
      last_at: string | null;
    }>(
      await db.execute(sql`
        SELECT section, item_slug, MAX(item_label) AS item_label, visitor_class,
               COUNT(*)::int AS clicks, MAX(created_at)::text AS last_at
        FROM analytics_events
        WHERE ${rangeCond} AND item_slug IS NOT NULL
        GROUP BY section, item_slug, visitor_class`)
    );

    // Tayangan per path; klasifikasi ulang dari sinyal tersimpan memakai
    // classifyVisitor agar konsisten dengan kartu Manusia/Otomasi.
    const viewRows = toRows<{
      path: string;
      is_bot: boolean;
      asn: string | null;
      network: string | null;
      country: string | null;
      city: string | null;
      referrer: string | null;
      hits: number;
    }>(
      await db.execute(sql`
        SELECT path, is_bot, asn, network, country, city, referrer,
               COUNT(*)::int AS hits
        FROM visitor_hits
        WHERE ${rangeCond}
        GROUP BY path, is_bot, asn, network, country, city, referrer`)
    );

    const items = new Map<string, SectionItemStat>();
    const get = (section: AnalyticsSection, slug: string) => {
      const key = `${section}:${slug}`;
      let row = items.get(key);
      if (!row) {
        row = {
          section,
          itemSlug: slug,
          itemLabel: null,
          viewsHuman: 0,
          viewsAutomation: 0,
          viewsUnknown: 0,
          clicksHuman: 0,
          clicksAutomation: 0,
          clicksUnknown: 0,
          clickRateHuman: null,
          lastEventAt: null,
        };
        items.set(key, row);
      }
      return row;
    };

    for (const r of viewRows) {
      const { section, itemSlug } = sectionItemOfPath(r.path);
      if (!itemSlug || section === "lainnya") continue;
      const { visitorClass } = classifyVisitor({
        isBot: r.is_bot,
        asn: r.asn,
        network: r.network,
        country: r.country,
        city: r.city,
        referrer: r.referrer,
      });
      const row = get(section, itemSlug);
      if (visitorClass === "human") row.viewsHuman += Number(r.hits);
      else if (visitorClass === "automation") row.viewsAutomation += Number(r.hits);
      else row.viewsUnknown += Number(r.hits);
    }

    const summary: AnalyticsEventsSummary = {
      ...EMPTY,
      bySection: { toko: [], layanan: [], artikel: [], proyek: [], sertifikat: [], lainnya: [] },
      recentBuyClicks: [],
    };
    for (const r of clickRows) {
      const section = (
        ["toko", "layanan", "artikel", "proyek", "sertifikat"].includes(r.section)
          ? r.section
          : "lainnya"
      ) as AnalyticsSection;
      const row = get(section, String(r.item_slug));
      if (r.item_label) row.itemLabel = r.item_label;
      const clicks = Number(r.clicks);
      if (r.visitor_class === "human") {
        row.clicksHuman += clicks;
        summary.totalClicksHuman += clicks;
      } else if (r.visitor_class === "automation") {
        row.clicksAutomation += clicks;
        summary.totalClicksAutomation += clicks;
      } else {
        row.clicksUnknown += clicks;
        summary.totalClicksUnknown += clicks;
      }
      if (r.last_at && (!row.lastEventAt || r.last_at > row.lastEventAt)) {
        row.lastEventAt = r.last_at;
      }
    }

    for (const row of items.values()) {
      row.clickRateHuman =
        row.viewsHuman > 0
          ? Math.round((row.clicksHuman / row.viewsHuman) * 1000) / 10
          : null;
      summary.bySection[row.section].push(row);
    }
    for (const section of Object.keys(summary.bySection) as AnalyticsSection[]) {
      summary.bySection[section].sort(
        (a, b) =>
          b.clicksHuman - a.clicksHuman ||
          b.viewsHuman - a.viewsHuman ||
          b.clicksUnknown - a.clicksUnknown
      );
      summary.bySection[section] = summary.bySection[section].slice(0, 15);
    }

    const sinceRows = toRows<{ data_since: string | null }>(
      await db.execute(
        sql`SELECT MIN(created_at)::text AS data_since FROM analytics_events`
      )
    );
    summary.dataSince = sinceRows[0]?.data_since || null;

    summary.recentBuyClicks = toRows<{
      item_slug: string | null;
      item_label: string | null;
      source_path: string;
      visitor_class: string;
      created_at: string;
    }>(
      await db.execute(sql`
        SELECT item_slug, item_label, source_path, visitor_class,
               created_at::text AS created_at
        FROM analytics_events
        WHERE event_type = 'buy_click'
        ORDER BY created_at DESC
        LIMIT 10`)
    ).map((r) => ({
      itemSlug: r.item_slug,
      itemLabel: r.item_label,
      sourcePath: r.source_path,
      visitorClass: (["human", "automation"].includes(r.visitor_class)
        ? r.visitor_class
        : "unknown") as VisitorClass,
      createdAt: r.created_at,
    }));

    return summary;
  } catch (err) {
    console.error("Failed to query analytics events:", err);
    return EMPTY;
  }
}
