import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CODE_PRODUCTS } from "@/lib/code-products";
import { LANDING_PAGES } from "@/lib/landing-pages";

const read = (p: string) => readFileSync(p, "utf8");

/**
 * Sisa mode Inggris + label generik hasil verifikasi live 20 Des 2026:
 * badge/harga produk afiliasi, breadcrumb & judul tab layanan, dan tombol
 * hub harus deskriptif per item, bukan "BUKA"/"Detail" polos.
 */
describe("mode Inggris bersih", () => {
  it("produk afiliasi punya badgeEn dan priceLabelEn tanpa sisa Indonesia", () => {
    const affiliates = CODE_PRODUCTS.filter((p) => p.purchaseType === "affiliate");
    expect(affiliates.length).toBeGreaterThan(0);
    for (const p of affiliates) {
      expect(p.badgeEn, p.slug ?? p.id).toBeTruthy();
      expect(p.badgeEn).not.toMatch(/belum saya uji|Rekomendasi/);
      expect(p.priceLabelEn, p.slug ?? p.id).toBeTruthy();
      expect(p.priceLabelEn).not.toMatch(/sekali bayar/);
    }
  });

  it("setiap halaman layanan punya metaTitleEn dan serviceNameEn", () => {
    for (const page of LANDING_PAGES) {
      expect(page.metaTitleEn, page.slug).toBeTruthy();
      expect(page.serviceNameEn, page.slug).toBeTruthy();
      expect(page.serviceNameEn).not.toMatch(/Pembuatan|Jasa |untuk UMKM|Otomasi/);
    }
  });

  it("breadcrumb layanan memakai serviceNameEn saat Inggris", () => {
    const src = read("src/components/public/landing-page-content.tsx");
    expect(src).toContain("isEn ? page.serviceNameEn : page.serviceName");
    expect(src).toContain("useDocumentTitle(page.metaTitle, page.metaTitleEn)");
  });
});

describe("label tombol hub deskriptif per item", () => {
  it("hub proyek: tombol Buka ber-aria-label nama proyek", () => {
    const src = read("src/components/public/projects-catalog-content.tsx");
    expect(src).toContain('aria-label={`${isEn ? "Open" : "Buka"} ${title}`}');
  });

  it("hub artikel: tombol Buka Dokumen ber-aria-label judul artikel", () => {
    const src = read("src/components/public/articles-catalog-content.tsx");
    expect(src).toContain("aria-label={`${t.articles_read_more}: ${title}`}");
  });

  it("hub toko: tombol Detail ber-aria-label nama produk dan teks EN Details", () => {
    const src = read("src/components/public/products-catalog-content.tsx");
    expect(src).toContain('aria-label={`${isEn ? "View details for" : "Lihat detail"} ${title}`}');
    expect(src).toContain('{isEn ? "Details" : "Detail"}');
    expect(src).not.toContain("<span>Detail</span>");
  });

  it("strip artikel terbaru homepage terlihat dan dari data", () => {
    const hero = read("src/components/public/hero-section.tsx");
    expect(hero).toContain("latestArticles");
    expect(hero).toContain("Artikel Terbaru");
    const desktop = read("src/components/public/os/os-desktop-manager.tsx");
    expect(desktop).toContain("latestArticles={enableArticles ? latestArticles : []}");
  });

  it("gelembung sapaan Sigit_Bot hanya auto-muncul di homepage", () => {
    const bot = read("src/components/public/retro-bot.tsx");
    expect(bot).toContain('window.location.pathname === "/"');
    expect(bot).toContain("localStorage?.setItem(STORAGE_DISMISSED");
  });
});
