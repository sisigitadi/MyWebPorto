import { MetadataRoute } from "next";
import { getProjects, getArticles, getProducts, getCertificates } from "@/lib/actions";
import { getProductSlug } from "@/lib/product-link";
import { canonicalBaseUrl } from "@/lib/canonical-host";
import { isPublished } from "@/lib/public-catalog";

// Entri sitemap dibangun saat runtime oleh route handler
// src/app/sitemap.xml/route.ts. Bukan metadata route src/app/sitemap.ts:
// metadata route Next menimpa Cache-Control menjadi max-age=0,
// must-revalidate, sehingga setiap fetch Googlebot memukul function + DB
// dan cold start bisa terbaca "unreachable" di GSC. Route handler biasa
// mengendalikan header cache CDN sendiri (s-maxage + stale-while-revalidate)
// sambil tetap membaca konten terbit terbaru dari database.
export async function buildSitemapEntries(): Promise<MetadataRoute.Sitemap> {
  // PENTING: harus sama dengan domain di Vercel env & GSC property (tanpa trailing slash)
  const baseUrl = canonicalBaseUrl();
  // image:loc wajib URL absolut (skema + host) — kolom DB menyimpan path relatif /api/media/<id>.
  // Escape XML dilakukan serializer di bawah, jadi URL di sini tetap mentah.
  const toAbsoluteImageUrl = (url: string): string =>
    /^https?:\/\//i.test(url) ? url : `${baseUrl}${url.startsWith("/") ? "" : "/"}${url}`;
  const [projects, articles, products, certificates] = await Promise.all([
    getProjects(),
    getArticles(),
    getProducts(),
    getCertificates().catch(() => []),
  ]);

  // SEO: varian "?lang=id" / "?lang=en" TIDAK diiklankan sebagai alternate di
  // sitemap. i18n 100% client-side, sehingga HTML kedua varian identik dengan
  // kanoniknya — GSC mengelompokkannya "Alternate page with proper canonical
  // tag" (duplikat yang boros crawl budget). "?lang=" tetap berfungsi sebagai
  // deep-link/toggle.

  // Dapatkan timestamp terbaru dari koleksi konten untuk 'lastModified' jujur
  // pada halaman katalog (/artikel, /proyek, /toko) dan homepage (/).
  // Ini mencegah sinyal palsu 'new Date()' harian sekaligus memberi tahu Googlebot
  // secara presisi kapan konten baru diterbitkan atau diperbarui.
  const getLatestTimestamp = (
    items: Array<{ updatedAt?: string | null; createdAt?: string | null }>
  ): Date | undefined => {
    let latestMs: number | undefined;
    for (const item of items) {
      const raw = item.updatedAt || item.createdAt;
      if (!raw) continue;
      const ms = new Date(raw).getTime();
      if (!Number.isNaN(ms)) {
        if (!latestMs || ms > latestMs) latestMs = ms;
      }
    }
    return latestMs ? new Date(latestMs) : undefined;
  };

  const latestProjectDate = getLatestTimestamp(projects.filter(isPublished));
  const latestArticleDate = getLatestTimestamp(articles.filter(isPublished));
  const latestProductDate = getLatestTimestamp(products.filter(isPublished));
  const latestCertificateDate = getLatestTimestamp(certificates.filter(isPublished));

  const allTimestamps = [latestProjectDate, latestArticleDate, latestProductDate, latestCertificateDate]
    .filter((d): d is Date => Boolean(d))
    .map((d) => d.getTime());
  const latestGlobalDate = allTimestamps.length > 0 ? new Date(Math.max(...allTimestamps)) : undefined;

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: latestGlobalDate,
      changeFrequency: "daily" as const,
      priority: 1.0,
      images: [`${baseUrl}/opengraph-image`],
    },
    {
      url: `${baseUrl}/proyek`,
      lastModified: latestProjectDate,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/sertifikat`,
      lastModified: latestCertificateDate,
      changeFrequency: "monthly" as const,
      priority: 0.85,
      images: [`${baseUrl}/sertifikat/opengraph-image`],
    },
    {
      url: `${baseUrl}/narasumber`,
      changeFrequency: "monthly" as const,
      priority: 0.9,
      images: [`${baseUrl}/narasumber/opengraph-image`],
    },
    ...["/audit-keamanan-website", "/ai-trainer", "/integrasi-ai", "/pembuatan-web-app", "/pembuatan-website", "/konsultan-wazuh-siem", "/pelatihan-prompt-engineering", "/chatbot-whatsapp-ai", "/keamanan-siber-umkm", "/otomasi-workflow-ai", "/jasa-evaluasi-llm"].map(
      (path) => ({
        url: `${baseUrl}${path}`,
        // Isi halaman layanan ada di kode tanpa timestamp per halaman.
        // lastmod sengaja dikosongkan daripada meminjam tanggal konten
        // terbaru situs, yang membuat semua layanan terlihat baru diubah
        // setiap ada artikel/produk baru (audit 28 Des 2026).
        changeFrequency: "monthly" as const,
        priority: 0.9,
        images: [`${baseUrl}${path}/opengraph-image`],
      })
    ),
    {
      url: `${baseUrl}/artikel`,
      lastModified: latestArticleDate,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/toko`,
      lastModified: latestProductDate,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/privasi`,
      lastModified: new Date("2026-12-23T00:00:00+07:00"),
      changeFrequency: "yearly" as const,
      priority: 0.5,
    },
  ];

  const projectRoutes: MetadataRoute.Sitemap = projects
    .filter(isPublished)
    .map((p) => ({
      url: `${baseUrl}/proyek/${p.slug}`,
      lastModified: p.updatedAt || p.createdAt ? new Date(p.updatedAt || p.createdAt) : undefined,
      changeFrequency: "weekly" as const,
      priority: p.featured ? 0.85 : 0.75,
      images: p.thumbnailUrl ? [toAbsoluteImageUrl(p.thumbnailUrl)] : undefined,
    }));

  const articleRoutes: MetadataRoute.Sitemap = articles
    .filter(isPublished)
    .map((a) => ({
      url: `${baseUrl}/artikel/${a.slug}`,
      lastModified: a.updatedAt || a.createdAt ? new Date(a.updatedAt || a.createdAt) : undefined,
      changeFrequency: "weekly" as const,
      priority: a.featured ? 0.85 : 0.75,
      images: a.imageUrl ? [toAbsoluteImageUrl(a.imageUrl)] : undefined,
    }));

  const productRoutes: MetadataRoute.Sitemap = products
    .filter(isPublished)
    .map((p) => ({
      url: `${baseUrl}/toko/${getProductSlug(p)}`,
      lastModified: p.updatedAt || p.createdAt ? new Date(p.updatedAt || p.createdAt!) : undefined,
      changeFrequency: "monthly" as const,
      priority: 0.7,
      images: p.thumbnailUrl ? [toAbsoluteImageUrl(p.thumbnailUrl)] : undefined,
    }));

  return [...staticRoutes, ...projectRoutes, ...articleRoutes, ...productRoutes];
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** Serialisasi entri menjadi XML sitemap (termasuk ekstensi image). */
export function serializeSitemap(entries: MetadataRoute.Sitemap): string {
  const urls = entries.map((entry) => {
    const lines = [`    <loc>${escapeXml(entry.url)}</loc>`];
    for (const image of entry.images ?? []) {
      lines.push(
        "    <image:image>",
        `      <image:loc>${escapeXml(image)}</image:loc>`,
        "    </image:image>",
      );
    }
    if (entry.lastModified) {
      const date =
        entry.lastModified instanceof Date ? entry.lastModified : new Date(entry.lastModified);
      if (!Number.isNaN(date.getTime())) {
        lines.push(`    <lastmod>${date.toISOString()}</lastmod>`);
      }
    }
    if (entry.changeFrequency) {
      lines.push(`    <changefreq>${entry.changeFrequency}</changefreq>`);
    }
    if (entry.priority !== undefined) {
      lines.push(`    <priority>${entry.priority}</priority>`);
    }
    return ["  <url>", ...lines, "  </url>"].join("\n");
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n");
}
