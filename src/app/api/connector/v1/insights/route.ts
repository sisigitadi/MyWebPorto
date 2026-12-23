import { NextRequest } from "next/server";
import { getArticles, getProducts, getProjects } from "@/lib/actions";
import { getAnalyticsEventsSummary } from "@/lib/analytics-events";
import { auditConnector, connectorJson, guardConnector } from "@/lib/connector-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function timedFetch(url: string) {
  const started = Date.now();
  try {
    const res = await fetch(url, { redirect: "manual", cache: "no-store" });
    const text = await res.text();
    return { url, status: res.status, ms: Date.now() - started, text, headers: res.headers };
  } catch {
    return { url, status: 0, ms: Date.now() - started, text: "", headers: new Headers() };
  }
}

/**
 * Pemeriksaan langsung satu panggilan: SEO/sitemap/llms, duplikat &
 * kanibalisasi judul, saran tautan internal, kecepatan & uptime beranda,
 * sinkron pengetahuan Sigit_Bot, monitor afiliasi, konten basi, sinkron
 * ID/EN, aksesibilitas dasar, header keamanan & paparan admin, ringkasan
 * klik WA/email/UTM (dari analitik), dan ringkasan mingguan.
 */
export async function GET(req: NextRequest) {
  const denied = guardConnector(req, 20);
  if (denied) return denied;

  const [articles, products, projects, home, sitemap, llms, admin, snapshot, weekly] =
    await Promise.all([
      getArticles(), getProducts(), getProjects(),
      timedFetch("https://sigitadi.id/"),
      timedFetch("https://sigitadi.id/sitemap.xml"),
      timedFetch("https://sigitadi.id/llms.txt"),
      timedFetch("https://sigitadi.id/admin"),
      timedFetch("https://sigitadi.id/api/retrobot/snapshot"),
      getAnalyticsEventsSummary("7d"),
    ]);

  const titleCount = new Map<string, number>();
  for (const a of articles) {
    const key = a.title.toLowerCase().replace(/\s+/g, " ").trim();
    titleCount.set(key, (titleCount.get(key) || 0) + 1);
  }
  const duplicateTitles = [...titleCount.entries()].filter(([, n]) => n > 1).map(([t]) => t);

  const staleBefore = Date.now() - 180 * 86400000;
  const stale = articles
    .filter((a) => a.updatedAt && new Date(a.updatedAt).getTime() < staleBefore)
    .map((a) => a.slug);
  const missingEn = articles.filter((a) => !a.titleEn || !a.summaryEn).map((a) => a.slug);

  const linkSuggestions: { from: string; to: string; sharedTags: string[] }[] = [];
  for (const a of articles) {
    for (const b of articles) {
      if (a.slug >= b.slug) continue;
      const shared = a.tags.filter((t) => b.tags.includes(t));
      if (shared.length && !a.content.includes(`/artikel/${b.slug}`) && !b.content.includes(`/artikel/${a.slug}`)) {
        linkSuggestions.push({ from: a.slug, to: b.slug, sharedTags: shared });
      }
    }
    if (linkSuggestions.length >= 20) break;
  }

  const sitemapMissing = [
    ...articles.filter((a) => !sitemap.text.includes(`/artikel/${a.slug}`)).map((a) => `artikel/${a.slug}`),
    ...products.filter((p) => p.slug && !sitemap.text.includes(`/toko/${p.slug}`)).map((p) => `toko/${p.slug}`),
  ];
  const llmsMissing = products
    .filter((p) => p.slug && !llms.text.includes(p.slug))
    .map((p) => p.slug);

  const botSlugs = new Set(
    [...snapshot.text.matchAll(/"slug"\s*:\s*"([^"]+)"/g)].map((m) => m[1])
  );
  const botMissing = [
    ...articles.filter((a) => !botSlugs.has(a.slug)).map((a) => `artikel/${a.slug}`),
    ...products.filter((p) => p.slug && !botSlugs.has(p.slug)).map((p) => `toko/${p.slug}`),
  ];

  const imgTags = home.text.match(/<img[^>]*>/gi) || [];
  const imgNoAlt = imgTags.filter((t) => !/alt="[^"]+"/i.test(t)).length;

  await auditConnector("connector.read", "insights", "all");
  return connectorJson({
    ok: true,
    uptime: { homeStatus: home.status, homeMs: home.ms },
    seo: {
      title: /<title>([^<]*)<\/title>/i.exec(home.text)?.[1] ?? null,
      hasMetaDescription: /name="description"/i.test(home.text),
      hasJsonLd: home.text.includes("application/ld+json"),
      sitemapStatus: sitemap.status, llmsStatus: llms.status,
      sitemapMissing, llmsMissing,
    },
    duplicateTitles,
    staleArticles: stale,
    missingEnglish: missingEn,
    internalLinkSuggestions: linkSuggestions.slice(0, 20),
    affiliateMonitor: products.map((p) => ({
      slug: p.slug, price: p.priceFormatted, ctaUrl: p.ctaUrl,
      imageLocal: Boolean(p.thumbnailUrl?.startsWith("/") || p.thumbnailUrl?.includes("sigitadi.id")),
    })),
    botKnowledge: { snapshotStatus: snapshot.status, missingFromBot: botMissing },
    accessibility: {
      htmlLang: /<html[^>]*lang="([^"]+)"/i.exec(home.text)?.[1] ?? null,
      imagesOnHome: imgTags.length, imagesWithoutAlt: imgNoAlt,
    },
    security: {
      headers: {
        contentSecurityPolicy: home.headers.has("content-security-policy"),
        xContentTypeOptions: home.headers.has("x-content-type-options"),
        referrerPolicy: home.headers.has("referrer-policy"),
        strictTransportSecurity: home.headers.has("strict-transport-security"),
      },
      adminStatusWithoutLogin: admin.status,
    },
    projects: projects.length,
    weeklySummary: {
      clicksHuman: weekly.totalClicksHuman,
      clicksAutomation: weekly.totalClicksAutomation,
      topToko: weekly.bySection.toko.slice(0, 5),
      topLayanan: weekly.bySection.layanan.slice(0, 5),
      topArtikel: weekly.bySection.artikel.slice(0, 5),
      recentBuyClicks: weekly.recentBuyClicks,
    },
  });
}
