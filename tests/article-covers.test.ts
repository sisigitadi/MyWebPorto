import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { OLD_ARTICLE_COVER_SLUGS, resolveArticleImageUrl } from "../src/lib/article-covers";

describe("cover retro-OS artikel lama", () => {
  it("13 slug terdaftar dan berkas SVG-nya ada serta unik", () => {
    expect(OLD_ARTICLE_COVER_SLUGS).toHaveLength(13);
    expect(new Set(OLD_ARTICLE_COVER_SLUGS).size).toBe(13);
    const contents = OLD_ARTICLE_COVER_SLUGS.map((slug) => {
      const path = `public/artikel/${slug}.svg`;
      expect(existsSync(path), path).toBe(true);
      const svg = readFileSync(path, "utf8");
      expect(svg).toContain('width="1200" height="630"');
      expect(svg).toContain("SIGITADI.ID //");
      return svg;
    });
    expect(new Set(contents).size).toBe(13);
  });

  it("Unsplash/kosong diganti cover lokal, media DB tetap menang", () => {
    const slug = OLD_ARTICLE_COVER_SLUGS[0];
    expect(resolveArticleImageUrl(slug, "https://images.unsplash.com/photo-1?w=800")).toBe(`/artikel/${slug}.svg`);
    expect(resolveArticleImageUrl(slug, null)).toBe(`/artikel/${slug}.svg`);
    expect(resolveArticleImageUrl(slug, "/api/media/abc-123")).toBe("/api/media/abc-123");
    // Empat cover media DB artikel lama lain tidak disentuh.
    for (const kept of [
      "panduan-ssh-untuk-mengamankan-akses-server",
      "membuat-video-di-chatgpt",
      "membuat-gambar-di-gemini-panduan-teknis-integrasi-api",
      "membangun-dashboard-halaqah-digitalisasi-presensi-santri-dan-evaluasi-kurikulum-taklim",
    ]) {
      expect(resolveArticleImageUrl(kept, "/api/media/xyz")).toBe("/api/media/xyz");
      expect(OLD_ARTICLE_COVER_SLUGS).not.toContain(kept);
    }
    expect(resolveArticleImageUrl("artikel-lain", "https://images.unsplash.com/photo-2")).toBe(
      "https://images.unsplash.com/photo-2",
    );
  });
});
