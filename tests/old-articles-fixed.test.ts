import { describe, expect, it } from "vitest";
import { OLD_ARTICLES_FIXED } from "../src/lib/old-articles-fixed";

describe("17 artikel lama versi perbaikan", () => {
  it("17 slug unik, terbit, judul pendek tidak terpotong", () => {
    expect(OLD_ARTICLES_FIXED).toHaveLength(17);
    expect(new Set(OLD_ARTICLES_FIXED.map((a) => a.slug)).size).toBe(17);
    for (const a of OLD_ARTICLES_FIXED) {
      expect(a.published).toBe(true);
      expect(a.title.length).toBeLessThanOrEqual(48);
    }
  });

  it("konten ID mendalam dan EN terisi semua", () => {
    for (const a of OLD_ARTICLES_FIXED) {
      expect(a.content.split(/\s+/).length).toBeGreaterThan(800);
      expect((a.contentEn || "").split(/\s+/).length).toBeGreaterThan(800);
    }
  });

  it("tanpa klaim usang, angka persen tanpa sumber, dan nama lengkap di isi", () => {
    const all = OLD_ARTICLES_FIXED.map((a) => `${a.title}\n${a.content}`).join("\n");
    expect(all).not.toContain("Sigit Adi Irianto");
    expect(all).not.toMatch(/\d+(?:[.,]\d+)?\s?%/);
    expect(all).not.toContain("Next.js 15");
    expect(all).not.toContain("SAFETY_VIOLATION");
    expect(all).not.toContain("Studi Kasus");
  });

  it("pola anti-templat: FAQ bervariasi, pembuka tidak seragam, tanpa Pendahuluan", () => {
    const faqCounts = OLD_ARTICLES_FIXED.map(
      (a) => (a.content.match(/^### /gm) || []).length,
    );
    expect(new Set(faqCounts).size).toBeGreaterThan(1);
    for (const n of faqCounts) {
      expect(n).toBeGreaterThanOrEqual(3);
      expect(n).toBeLessThanOrEqual(5);
    }
    const openings = OLD_ARTICLES_FIXED.map((a) =>
      a.content.split(/\s+/).slice(0, 3).join(" "),
    );
    expect(new Set(openings).size).toBe(openings.length);
    for (const a of OLD_ARTICLES_FIXED) {
      expect(a.content).not.toMatch(/^## Pendahuluan/m);
    }
  });
});
