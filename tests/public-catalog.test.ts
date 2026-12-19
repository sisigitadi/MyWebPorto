import { describe, expect, it } from "vitest";
import { getVisibleProjects, isPublished, isRetiredProductSlug, PUBLIC_AI_ARTICLE_LIMIT, PUBLIC_AI_CONTEXT_LIMIT } from "@/lib/public-catalog";

describe("getVisibleProjects", () => {
  it("menampilkan semua proyek terbit termasuk yang tidak ditandai featured", () => {
    const input = [
      { id: "1", published: true, featured: false },
      { id: "2", published: true, featured: true },
      { id: "3", published: false, featured: true },
      { id: "4", published: true, featured: false },
      { id: "5", published: true, featured: true },
      { id: "6", published: true, featured: true },
      { id: "7", published: true, featured: true },
      { id: "8", published: true, featured: false },
    ];
    const out = getVisibleProjects(input);
    expect(out).toHaveLength(7);
    expect(out.map((p) => p.id)).toEqual(["2", "5", "6", "7", "1", "4", "8"]);
  });

  it("menangani input kosong atau null/undefined dengan aman", () => {
    expect(getVisibleProjects(null)).toEqual([]);
    expect(getVisibleProjects(undefined)).toEqual([]);
    expect(getVisibleProjects([])).toEqual([]);
  });

  it("isPublished: hanya false eksplisit yang menyembunyikan (default DB true)", () => {
    expect(isPublished({ published: true })).toBe(true);
    expect(isPublished({ published: false })).toBe(false);
    // Data fallback/legacy tanpa field = terbit, sama seperti default DB
    // `published notNull default true` dan simpan admin `published ?? true`.
    expect(isPublished({})).toBe(true);
    expect(isPublished({ published: undefined })).toBe(true);
    expect(isPublished({ published: null })).toBe(true);
    expect(isPublished(null)).toBe(false);
    expect(isPublished(undefined)).toBe(false);
  });

  it("produk pensiun tidak tayang walau published true (Gemini Pro, 14 Des 2026)", () => {
    expect(isRetiredProductSlug("gemini-pro-18-bulan")).toBe(true);
    expect(isPublished({ published: true, slug: "gemini-pro-18-bulan" })).toBe(false);
    expect(isPublished({ slug: "gemini-pro-18-bulan" })).toBe(false);
    expect(isPublished({ published: true, slug: "e-book-belajar-freelance" })).toBe(false);
    expect(isPublished({ published: true, slug: "template-portfolio-notion" })).toBe(false);
    expect(isRetiredProductSlug(null)).toBe(false);
    expect(isRetiredProductSlug(undefined)).toBe(false);
  });

  it("PUBLIC_AI_CONTEXT_LIMIT cukup untuk katalog aktif (20)", () => {
    expect(PUBLIC_AI_CONTEXT_LIMIT).toBe(20);
    // Artikel bot harus mencakup seluruh katalog artikel (sitemap 64 URL).
    expect(PUBLIC_AI_ARTICLE_LIMIT).toBe(80);
  });
});
