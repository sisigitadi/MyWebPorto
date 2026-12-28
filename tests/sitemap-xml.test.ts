import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { serializeSitemap } from "@/lib/sitemap-entries";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

// Sitemap dilayani route handler biasa, bukan metadata route sitemap.ts,
// karena metadata route menimpa Cache-Control menjadi max-age=0 sehingga
// setiap fetch Googlebot memukul function + DB (risiko "unreachable" di GSC
// saat cold start). Serializer dan header cache dikunci di sini.
describe("serializeSitemap", () => {
  it("menghasilkan urlset valid dengan loc, lastmod, changefreq, priority", () => {
    const xml = serializeSitemap([
      {
        url: "https://sigitadi.id/",
        lastModified: new Date("2026-12-18T00:00:00.000Z"),
        changeFrequency: "daily",
        priority: 1,
      },
    ]);
    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
    expect(xml).toContain("<loc>https://sigitadi.id/</loc>");
    expect(xml).toContain("<lastmod>2026-12-18T00:00:00.000Z</lastmod>");
    expect(xml).toContain("<changefreq>daily</changefreq>");
    expect(xml).toContain("<priority>1</priority>");
  });

  it("meng-escape & pada URL dan image:loc tepat satu kali", () => {
    const xml = serializeSitemap([
      {
        url: "https://sigitadi.id/toko/infory",
        images: ["https://sigitadi.id/api/media/abc?q=80&w=800"],
        priority: 0.7,
      },
    ]);
    expect(xml).toContain(
      "<image:loc>https://sigitadi.id/api/media/abc?q=80&amp;w=800</image:loc>",
    );
    expect(xml).not.toContain("&amp;amp;");
  });

  it("lastmod halaman layanan tidak meminjam tanggal konten terbaru", () => {
    const source = read("src/lib/sitemap-entries.ts");
    // Layanan/narasumber tanpa timestamp per halaman: lastmod dikosongkan,
    // bukan diisi latestGlobalDate/latestCertificateDate (audit 28 Des 2026).
    expect(source).not.toContain("lastModified: latestCertificateDate,\n      changeFrequency: \"monthly\"");
    expect(source).not.toContain("Date.now()");
  });

  it("route sitemap.xml mengendalikan cache CDN sendiri", () => {
    const route = read("src/app/sitemap.xml/route.ts");
    expect(route).toContain(
      '"Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=86400"',
    );
    expect(route).toContain('"Content-Type": "application/xml"');
  });
});
