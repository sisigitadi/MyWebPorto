import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { AGENCY_HUB_PROJECT, ARYAMARKET_PROJECT, CODE_PROJECTS, mergeCodeProjects } from "../src/lib/code-projects";
import type { ProjectData } from "../src/lib/dummy-data";

const dbProject = (slug: string, order: number): ProjectData => ({
  id: `db-${slug}`,
  slug,
  title: `DB ${slug}`,
  summary: "ringkasan",
  description: "isi",
  thumbnailUrl: "/x.svg",
  techStack: [],
  featured: false,
  published: true,
  order,
  createdAt: "2026-01-01",
});

describe("proyek terkurasi di kode (Agency Hub)", () => {
  it("slug agency-hub terbit dengan cover lokal dan CTA demo tetap", () => {
    expect(AGENCY_HUB_PROJECT.slug).toBe("agency-hub");
    expect(AGENCY_HUB_PROJECT.published).toBe(true);
    expect(AGENCY_HUB_PROJECT.thumbnailUrl).toBe("/proyek/agency-hub.svg");
    expect(AGENCY_HUB_PROJECT.demoUrl).toBe("https://agency.sigitadi.id/?demo=1");
    expect(AGENCY_HUB_PROJECT.description).toContain("https://agency.sigitadi.id/?demo=1");
    expect(AGENCY_HUB_PROJECT.descriptionEn).toContain("https://agency.sigitadi.id/?demo=1");
  });

  it("konten dwibahasa POV orang pertama, tanpa klaim harga", () => {
    expect(AGENCY_HUB_PROJECT.description).toMatch(/\bsaya\b/i);
    expect(AGENCY_HUB_PROJECT.descriptionEn).toMatch(/\bI\b/);
    expect(AGENCY_HUB_PROJECT.description.split(/\s+/).length).toBeGreaterThan(450);
    expect((AGENCY_HUB_PROJECT.descriptionEn || "").split(/\s+/).length).toBeGreaterThan(350);
    const all = `${AGENCY_HUB_PROJECT.summary} ${AGENCY_HUB_PROJECT.description} ${AGENCY_HUB_PROJECT.summaryEn} ${AGENCY_HUB_PROJECT.descriptionEn}`;
    expect(all).not.toMatch(/Rp\s?\d|IDR\s?\d|\$\s?\d|mulai dari|starting at/i);
  });

  it("FAQ ID/EN ada untuk skema FAQPage dan tautan internal kontekstual", () => {
    expect(AGENCY_HUB_PROJECT.description).toContain("## Pertanyaan Umum");
    expect(AGENCY_HUB_PROJECT.descriptionEn).toContain("## Frequently Asked Questions");
    expect((AGENCY_HUB_PROJECT.description.match(/^### /gm) || []).length).toBe(4);
    expect(AGENCY_HUB_PROJECT.description).toContain("](/pembuatan-web-app)");
    expect(AGENCY_HUB_PROJECT.description).toContain("](/otomasi-workflow-ai)");
  });

  it("merge menambahkan slug yang belum ada dan mengurutkan dari order", () => {
    const merged = mergeCodeProjects([dbProject("sentinel-soc", 1), dbProject("ctf-judge", 2)]);
    expect(merged.map((p) => p.slug)).toEqual(["agency-hub", "sentinel-soc", "aryamarket", "ctf-judge"]);
    expect(new Set(CODE_PROJECTS.map((p) => p.slug)).size).toBe(CODE_PROJECTS.length);
  });

  it("baris database dengan slug sama menang, tidak didobel", () => {
    const fromDb = dbProject("agency-hub", 5);
    const merged = mergeCodeProjects([fromDb, dbProject("sentinel-soc", 1)]);
    expect(merged.filter((p) => p.slug === "agency-hub")).toEqual([fromDb]);
    expect(merged).toHaveLength(3);
  });
});

describe("AryaMarket demo", () => { it("terbit dengan demo data contoh", () => { expect(ARYAMARKET_PROJECT.slug).toBe("aryamarket"); expect(ARYAMARKET_PROJECT.demoUrl).toBe("https://aryamarket.sigitadi.id/"); expect(ARYAMARKET_PROJECT.description).toContain("data contoh"); });
  it("demo sementara dipensiunkan: folder hilang dan redirect permanen ke domain resmi", () => { expect(existsSync("public/demo/aryamarket")).toBe(false); const config = readFileSync("next.config.ts", "utf8"); expect(config).toContain('source: "/demo/aryamarket/:path*"'); expect(config).toContain('destination: "https://aryamarket.sigitadi.id/"'); }); });
