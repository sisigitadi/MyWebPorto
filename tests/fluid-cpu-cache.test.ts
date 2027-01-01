import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { isRecordableClick } from "@/lib/click-filter";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

// Penjaga hemat Fluid Active CPU (24 Des 2026 75%, 27 Des 2026 sebesar 90% kuota gratis
// 4 jam): halaman publik teramai tidak boleh kembali force-dynamic, Clerk
// tidak boleh membungkus rute publik/API, dan cache CDN endpoint publik
// tidak boleh kalah oleh rule no-store /api.
describe("hemat Fluid Active CPU", () => {
  it("beranda dan halaman daftar memakai ISR 21600 detik (6 jam)", () => {
    for (const p of [
      "src/app/(public)/(home)/page.tsx",
      "src/app/(public)/artikel/page.tsx",
      "src/app/(public)/proyek/page.tsx",
      "src/app/(public)/toko/page.tsx",
      "src/app/(public)/sertifikat/page.tsx",
    ]) {
      const src = read(p);
      expect(src, p).toContain("export const revalidate = 21600;");
      expect(src, p).not.toContain('export const dynamic = "force-dynamic";');
    }
  });

  it("Clerk hanya untuk admin/sign-in/indexnow, publik lewat plainProxy", () => {
    const src = read("src/proxy.ts");
    expect(src).toContain("needsClerk");
    expect(src).toContain('pathname === "/api/indexnow"');
    expect(src).toContain("return plainProxy(req);");
    expect(src).toContain("900_000");
  });

  it("cache CDN endpoint publik menang atas no-store /api", () => {
    const config = read("next.config.ts");
    for (const source of ["/llms.txt", "/feed.xml", "/api/retrobot/snapshot", "/api/connector/redirects"]) {
      expect(config).toContain(`source: "${source}"`);
    }
    expect(config).toContain("s-maxage=3600");
    expect(config).toContain("s-maxage=3600");
  });

  it("snapshot bot tidak fetch no-store dan menghormati kesegaran lokal", () => {
    const src = read("src/lib/bot-snapshot.ts");
    expect(src).not.toContain('cache: "no-store"');
    expect(src).toContain("15 * 60_000");
  });

  it("baca connector biasa tidak menulis audit, pesan tetap diaudit", () => {
    const src = read("src/lib/connector-api.ts");
    expect(src).toContain('action === "connector.read" && entity !== "messages"');
  });

  it("saringan klik klien membuang navigasi biasa, mempertahankan klik berarti", () => {
    expect(isRecordableClick({ sourcePath: "/", href: "/artikel" })).toBe(false);
    expect(isRecordableClick({ sourcePath: "/", href: "/proyek" })).toBe(false);
    expect(isRecordableClick({ sourcePath: "/toko", href: "https://partner.example/beli", dataEvent: "buy_click" })).toBe(true);
    expect(isRecordableClick({ sourcePath: "/", href: "/proyek/sentinel-soc" })).toBe(true);
    expect(isRecordableClick({ sourcePath: "/integrasi-ai", href: "mailto:x@sigitadi.id" })).toBe(true);
    expect(isRecordableClick({ sourcePath: "/artikel/contoh", href: "/toko" })).toBe(true);
    expect(isRecordableClick({ sourcePath: "/", href: "https://example.com/" })).toBe(false);
  });
  it("semua halaman admin punya maxDuration 60 dan kerangka muat", () => {
    // Hanya halaman server: halaman "use client" tidak boleh mengekspor
    // segment config; mereka dilindungi layout + statement_timeout DB.
    const adminPages = [
      "analytics", "appearance", "cloud-ai", "features", "media",
      "redaksi", "redaksi/otomasi", "seo", "strings", "system",
    ];
    for (const slug of adminPages) {
      const src = read(`src/app/admin/${slug}/page.tsx`);
      expect(src, slug).toContain("export const maxDuration = 60;");
    }
    expect(read("src/app/admin/loading.tsx")).toContain("Memuat data admin");
  });

  it("query DB macet gagal cepat dan analitik admin tidak menggantung", () => {
    const db = read("src/db/index.ts");
    expect(db).toContain("statement_timeout: 10_000");
    expect(db).toContain("max: 4,");
    const analytics = read("src/app/admin/analytics/page.tsx");
    expect(analytics).toContain('withTimeout(getVisitorAnalytics(range, classFilter), 15_000');
    expect(analytics).toContain("Data analitik sedang lambat dimuat");
  });
});
