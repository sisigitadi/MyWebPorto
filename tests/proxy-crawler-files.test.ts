import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

// Regresi 16-17 Des 2026: live test Google Search Console berulang kali
// melaporkan "robots.txt unreachable" padahal robots.txt sehat dari luar.
// Penyebab: matcher proxy (clerkMiddleware) tidak mengecualikan .txt/.xml,
// sehingga robots.txt/sitemap.xml/llms.txt melewati cold start + handshake
// Clerk dan bisa timeout di fetcher Google.
//
// Tes ini mengevaluasi regex matcher yang sebenarnya (bukan sekadar mencari
// substring), supaya perubahan pola yang diam-diam memasukkan lagi file
// crawler ke middleware langsung ketahuan.
function proxyMatchers(): RegExp[] {
  const src = read("src/proxy.ts");
  const block = src.match(/matcher:\s*\[([\s\S]*?)\n\s*\],/);
  if (!block) throw new Error("blok matcher proxy tidak ditemukan");
  const literals = [...block[1].matchAll(/"((?:[^"\\]|\\.)*)"/g)].map(
    (m) => JSON.parse(`"${m[1]}"`) as string,
  );
  if (literals.length === 0) throw new Error("matcher proxy kosong");
  return literals.map((pattern) => new RegExp(`^${pattern}$`));
}

const runsProxy = (path: string) => proxyMatchers().some((re) => re.test(path));

describe("file crawler tidak melewati middleware Clerk", () => {
  it("matcher proxy mengecualikan txt dan xml", () => {
    const src = read("src/proxy.ts");
    expect(src).toContain("webmanifest|txt|xml");
  });

  it("robots/sitemap/llms/feed dan file verifikasi tidak menjalankan proxy", () => {
    for (const path of [
      "/robots.txt",
      "/sitemap.xml",
      "/llms.txt",
      "/feed.xml",
      "/BingSiteAuth.xml",
      "/4f6dc4780bb44561ab73494acc72057a.txt",
    ]) {
      expect(runsProxy(path), path).toBe(false);
    }
  });

  it("halaman publik dan admin tetap menjalankan proxy", () => {
    for (const path of ["/", "/admin", "/admin/seo", "/artikel/contoh", "/toko/infory"]) {
      expect(runsProxy(path), path).toBe(true);
    }
  });

  it("API publik tidak menjalankan proxy, API admin/indexnow tetap", () => {
    // Hemat Fluid Active CPU: analitik/bot/connector/kontak tidak butuh
    // redirect atau cookie bahasa proxy; yang membaca auth Clerk tetap.
    for (const path of ["/api/contact", "/api/visitor-hit", "/api/analytics-event", "/api/retrobot", "/api/connector/v1/health"]) {
      expect(runsProxy(path), path).toBe(false);
    }
    // "/api/admin/:path*" adalah sintaks matcher Next (bukan regex),
    // jadi keberadaannya ditegaskan sebagai string di tes berikutnya.
    expect(runsProxy("/api/indexnow")).toBe(true);
  });

  it("matcher API dan proteksi admin tetap ada", () => {
    const src = read("src/proxy.ts");
    expect(src).toContain('"/api/admin/:path*"');
    expect(src).toContain('"/api/indexnow"');
    expect(src).toContain('"/__clerk/:path*"');
    expect(src).toContain("auth.protect()");
  });

  it("robots.txt dan sitemap.xml punya cache CDN tahan cold start", () => {
    const config = read("next.config.ts");
    expect(config).toContain('source: "/robots.txt"');
    expect(config).toContain(
      "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
    );
    expect(config).toContain('source: "/sitemap.xml"');
    expect(config).toContain(
      "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    );
  });
});
