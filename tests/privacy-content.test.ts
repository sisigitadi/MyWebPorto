import { readFileSync } from "fs";
import { describe, expect, it } from "vitest";
import {
  PRIVACY_EMAIL,
  PRIVACY_PATH,
  PRIVACY_SECTIONS,
} from "@/lib/privacy-content";
import { buildLlmsTxt } from "@/lib/seo";

const read = (path: string) => readFileSync(path, "utf8");

describe("halaman privasi", () => {
  it("konten ID+EN lengkap dan jujur soal pemrosesan data", () => {
    expect(PRIVACY_PATH).toBe("/privasi");
    expect(PRIVACY_EMAIL).toBe("x@sigitadi.id");
    const all = JSON.stringify(PRIVACY_SECTIONS);
    for (const needle of [
      "manusia, otomasi, dan belum jelas",
      "human, automation, and unclear",
      "formulir kontak",
      "contact form",
      "dimasker",
      "masked",
      "90 hari",
      "90 days",
      "afiliasi",
      "affiliate",
      "cookie",
      "Search Console",
      "baca saja",
      "read-only",
      "tidak dijual",
      "not sold",
    ]) {
      expect(all.toLowerCase()).toContain(needle.toLowerCase());
    }
    for (const section of PRIVACY_SECTIONS) {
      expect(section.titleId.length).toBeGreaterThan(0);
      expect(section.titleEn.length).toBeGreaterThan(0);
      expect(section.bodyId.length).toBeGreaterThan(0);
      expect(section.bodyEn.length).toBe(section.bodyId.length);
    }
    expect(all).not.toContain("6285117616631");
  });

  it("footer kontak, sitemap, dan llms.txt menautkan /privasi", () => {
    expect(read("src/components/public/contact-section.tsx")).toContain('href="/privasi"');
    expect(read("src/lib/sitemap-entries.ts")).toContain("`${baseUrl}/privasi`");
    const out = buildLlmsTxt({
      baseUrl: "https://sigitadi.id",
      profile: { name: "Sigit Adi Irianto", headline: "AI | Cybersecurity", bio: "Bio.", skills: [] },
      services: [],
      projects: [],
      articles: [],
    });
    expect(out).toContain("https://sigitadi.id/privasi");
  });

  it("halaman memakai DetailBackNav dan metadata kanonik", () => {
    const page = read("src/app/(public)/privasi/page.tsx");
    const content = read("src/components/public/privacy-content.tsx");
    expect(page).toContain("localeAlternates(pageUrl)");
    expect(content).toContain("<DetailBackNav");
    expect(content).toContain('href={`mailto:${PRIVACY_EMAIL}');
  });
});
