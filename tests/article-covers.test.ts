import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { OLD_ARTICLE_COVER_SLUGS, resolveArticleImageUrl } from "../src/lib/article-covers";

describe("cover retro-OS artikel lama", () => {
  it("17 slug terdaftar dan berkas SVG-nya ada serta unik", () => {
    expect(OLD_ARTICLE_COVER_SLUGS).toHaveLength(17);
    expect(new Set(OLD_ARTICLE_COVER_SLUGS).size).toBe(17);
    const contents = OLD_ARTICLE_COVER_SLUGS.map((slug) => {
      const path = `public/artikel/${slug}.svg`;
      expect(existsSync(path), path).toBe(true);
      const svg = readFileSync(path, "utf8");
      expect(svg).toContain('width="1200" height="630"');
      expect(svg).toContain("SIGITADI.ID //");
      return svg;
    });
    expect(new Set(contents).size).toBe(17);
  });

  it("Unsplash/kosong diganti cover lokal, media DB tetap menang", () => {
    const slug = OLD_ARTICLE_COVER_SLUGS[0];
    expect(resolveArticleImageUrl(slug, "https://images.unsplash.com/photo-1?w=800")).toBe(`/artikel/${slug}.svg`);
    expect(resolveArticleImageUrl(slug, null)).toBe(`/artikel/${slug}.svg`);
    expect(resolveArticleImageUrl(slug, "/api/media/abc-123")).toBe("/api/media/abc-123");
    // Media DB video ChatGPT diganti cover lokal agar seragam;
    // media lain dari admin tetap menang.
    expect(
      resolveArticleImageUrl(
        "membuat-video-di-chatgpt",
        "/api/media/0b15a13f-7953-49ec-b55e-9c95bf9d6767",
      ),
    ).toBe("/artikel/membuat-video-di-chatgpt.svg");
    expect(resolveArticleImageUrl("membuat-video-di-chatgpt", "/api/media/baru")).toBe(
      "/api/media/baru",
    );
    // Media DB SSH yang hilang diganti cover lokal; media lain tetap menang.
    expect(
      resolveArticleImageUrl(
        "panduan-ssh-untuk-mengamankan-akses-server",
        "/api/media/572cf64d-2e85-489d-9512-0d3dd3611c57",
      ),
    ).toBe("/artikel/panduan-ssh-untuk-mengamankan-akses-server.svg");
    expect(
      resolveArticleImageUrl("panduan-ssh-untuk-mengamankan-akses-server", "/api/media/baru"),
    ).toBe("/api/media/baru");
    // Media DB Gemini/halaqah yang salah pasang diganti cover lokal;
    // media lain dari admin tetap menang.
    expect(
      resolveArticleImageUrl(
        "membuat-gambar-di-gemini-panduan-teknis-integrasi-api",
        "/api/media/6bce3bf7-c95e-4a2a-ace6-04be64303c5f",
      ),
    ).toBe("/artikel/membuat-gambar-di-gemini-panduan-teknis-integrasi-api.svg");
    expect(
      resolveArticleImageUrl(
        "membangun-dashboard-halaqah-digitalisasi-presensi-santri-dan-evaluasi-kurikulum-taklim",
        "/api/media/3f069a13-121d-485a-9daa-7596533d5412",
      ),
    ).toBe(
      "/artikel/membangun-dashboard-halaqah-digitalisasi-presensi-santri-dan-evaluasi-kurikulum-taklim.svg",
    );
    expect(
      resolveArticleImageUrl("membuat-gambar-di-gemini-panduan-teknis-integrasi-api", "/api/media/baru"),
    ).toBe("/api/media/baru");
    expect(resolveArticleImageUrl("artikel-lain", "https://images.unsplash.com/photo-2")).toBe(
      "https://images.unsplash.com/photo-2",
    );
  });
});
