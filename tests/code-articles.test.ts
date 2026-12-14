import { describe, expect, it } from "vitest";
import { CODE_ARTICLES } from "../src/lib/code-articles";

describe("artikel SEO terkurasi", () => {
  it("slug unik dan semua terbit dengan cover", () => {
    expect(new Set(CODE_ARTICLES.map((a) => a.slug)).size).toBe(CODE_ARTICLES.length);
    for (const a of CODE_ARTICLES) {
      expect(a.published).toBe(true);
      expect(a.imageUrl).toBe(`/artikel/${a.slug}.svg`);
    }
  });
  it("konten ID mendalam dan dwibahasa", () => {
    for (const a of CODE_ARTICLES) {
      expect(a.content.split(/\s+/).length).toBeGreaterThan(800);
      expect((a.contentEn || "").split(/\s+/).length).toBeGreaterThan(400);
    }
  });
  it("tiap artikel menaut halaman layanan kontekstual", () => {
    for (const a of CODE_ARTICLES) expect(a.content).toMatch(/\]\((https:\/\/sigitadi\.id)?\/[a-z-]+\)/);
  });
});
