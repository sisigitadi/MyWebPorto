import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CODE_PRODUCTS, mergeCodeProducts } from "@/lib/code-products";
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
  it("hub proyek: tombol Detail ber-aria-label nama proyek, sama dengan homepage", () => {
    const src = read("src/components/public/projects-catalog-content.tsx");
    expect(src).toContain('aria-label={`${isEn ? "Details" : "Detail"} ${title}`}');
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

describe("sisa verifikasi PR #294", () => {
  it("baris DB tanpa badgeEn dilengkapi badge Inggris dari produk kode", () => {
    const code = CODE_PRODUCTS.find((p) => p.slug === "vps-nextgen-2gb-singapura-onenesia")!;
    const dbRow = { ...code, badgeEn: null, title: "VPS dari DB" };
    const merged = mergeCodeProducts([dbRow]);
    const row = merged.find((p) => p.slug === code.slug)!;
    expect(row.title).toBe("VPS dari DB");
    expect(row.badgeEn).toBe("Affiliate recommendation — not tested by me yet");
  });

  it("badge afiliasi Indonesia tanpa padanan kode tetap dapat badgeEn", () => {
    const dbRow = {
      ...CODE_PRODUCTS[0],
      id: "db-only",
      slug: "produk-db-saja",
      badgeEn: null,
    };
    const merged = mergeCodeProducts([dbRow]);
    expect(merged.find((p) => p.slug === "produk-db-saja")?.badgeEn).toBe(
      "Affiliate recommendation — not tested by me yet",
    );
  });

  it("tombol Beli/Buy ber-aria-label nama produk di hub, homepage, detail", () => {
    for (const file of [
      "src/components/public/products-catalog-content.tsx",
      "src/components/public/product-detail-content.tsx",
    ]) {
      const src = read(file);
      expect(src, file).toContain('aria-label={`${isEn ? "Buy" : "Beli"} ${title}`}');
    }
    const section = read("src/components/public/products-section.tsx");
    expect(section).toContain('aria-label={`${language === "en" ? "Buy" : "Beli"} ${title}`}');
    // teks terlihat tetap pendek sesuai aturan toko
    const catalog = read("src/components/public/products-catalog-content.tsx");
    expect(catalog).toContain('{isEn ? "Buy" : "Beli"}');
  });

  it("teks TERLIHAT tombol beli afiliasi Buy di EN dan Beli di ID di semua permukaan", () => {
    // Katalog /toko (grid + list): teks terlihat kondisional bahasa.
    const catalog = read("src/components/public/products-catalog-content.tsx");
    expect(catalog).toContain('<span className="whitespace-nowrap">{isEn ? "Buy" : "Beli"}</span>');
    expect(catalog).toContain('<span>{isEn ? "Details" : "Detail"}</span>');
    // Homepage bagian toko: list kondisional; grid afiliasi harus menang
    // atas customButtonLabel tersimpan ("Beli") agar EN terlihat "Buy".
    const section = read("src/components/public/products-section.tsx");
    expect(section).toContain('<span>{language === "en" ? "Buy" : "Beli"}</span>');
    expect(section).toContain("product.purchaseType === 'affiliate'");
    expect(section).toContain('language === "en" ? "Buy" : "Beli"');
    expect(section).not.toContain(
      "product.customButtonLabel ||\n                                    (product.purchaseType === 'referral'",
    );
    expect(section).toContain('<span>{language === "en" ? "Details" : "Detail"}</span>');
    // Detail produk (utama + dock mobile): afiliasi BUY/BELI + Details/Detail.
    const detail = read("src/components/public/product-detail-content.tsx");
    expect(detail).toContain('isEn ? "BUY" : "BELI"');
    expect(detail).toContain('<span>{isEn ? "Details" : "Detail"}</span>');
  });

  it("aria-label filter sertifikat mengikuti bahasa", () => {
    const src = read("src/components/public/certificates-section.tsx");
    expect(src).toContain(
      'aria-label={isEn ? "Certificate category filter" : "Filter kategori sertifikat"}',
    );
    expect(src).not.toContain('aria-label="Filter kategori sertifikat"');
  });
});
