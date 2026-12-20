import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getAppShareMeta } from "@/lib/os-apps-meta";

const read = (p: string) => readFileSync(p, "utf8");

/**
 * Audit permukaan ganda 20 Des 2026: bagian homepage (#toko, #proyek,
 * #artikel, #sertifikat, #layanan) dan halaman khususnya (/toko,
 * /proyek, /artikel, /sertifikat, halaman layanan) boleh beda jumlah
 * item (ringkasan vs katalog penuh) tetapi tidak boleh beda fakta
 * atau label untuk item yang sama.
 */
describe("konsistensi permukaan ganda homepage vs halaman khusus", () => {
  it("badge unggulan dwibahasa di semua permukaan artikel/proyek", () => {
    for (const file of [
      "src/components/public/articles-section.tsx",
      "src/components/public/articles-catalog-content.tsx",
      "src/components/public/article-detail-content.tsx",
      "src/components/public/featured-projects-section.tsx",
      "src/components/public/projects-catalog-content.tsx",
    ]) {
      const src = read(file);
      expect(src, file).toContain('"FEATURED" : "UNGGULAN"');
      expect(src, file).not.toMatch(/^\s+FEATURED\s*$/m);
    }
  });

  it("tanggal artikel dari publishAt di strip, section, katalog, dan detail", () => {
    for (const file of [
      "src/components/public/hero-section.tsx",
      "src/components/public/articles-section.tsx",
      "src/components/public/articles-catalog-content.tsx",
      "src/components/public/article-detail-content.tsx",
    ]) {
      const src = read(file);
      expect(src, file).toContain("article.publishAt || article.createdAt");
      expect(src, file).not.toContain("new Date(article.createdAt)");
    }
  });

  it("ringkasan proyek EN fallback sama di homepage dan katalog", () => {
    for (const file of [
      "src/components/public/featured-projects-section.tsx",
      "src/components/public/projects-catalog-content.tsx",
    ]) {
      const src = read(file);
      expect(src, file).toContain("project.summaryEn");
      expect(src, file).toContain("project.descriptionEn");
    }
  });

  it("tombol proyek Detail/Details sama di homepage dan katalog", () => {
    const catalog = read("src/components/public/projects-catalog-content.tsx");
    expect(catalog).toContain('<span>{isEn ? "Details" : "Detail"}</span>');
    expect(catalog).not.toContain('"Open" : "Buka"');
  });

  it("sertifikat katalog memakai komponen section yang sama dengan homepage", () => {
    const catalog = read("src/components/public/certificates-catalog-content.tsx");
    expect(catalog).toContain("<CertificatesSection certificates={certificates} standalone />");
  });

  it("meta bagikan toko tidak menjanjikan produk yang tidak dijual", () => {
    for (const lang of ["id", "en"] as const) {
      const meta = getAppShareMeta("toko", lang);
      expect(meta.url).toBe("/toko");
      expect(meta.summary).not.toMatch(/boilerplate|source code|template SaaS/i);
    }
  });

  it("meta bagikan section homepage memakai path polos bersih yang redirect ke anchor", () => {
    // Disengaja tanpa #: URL bagikan bersih untuk copas (tests/share-feature),
    // proxy me-redirect /layanan -> /#layanan dsb. (section-redirects).
    expect(getAppShareMeta("layanan", "id").url).toBe("/layanan");
    expect(getAppShareMeta("terminal", "id").url).toBe("/terminal");
    expect(getAppShareMeta("testimoni", "id").url).toBe("/testimoni");
    expect(getAppShareMeta("kontak", "id").url).toBe("/kontak");
  });
});
