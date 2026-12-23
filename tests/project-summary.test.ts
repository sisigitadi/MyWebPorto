import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PROJECT_SUMMARIES } from "@/lib/project-summary";
import { DUMMY_PROJECTS, type ProjectData } from "@/lib/dummy-data";
import { CODE_PROJECTS } from "@/lib/code-projects";
import { OLD_PROJECT_SLUGS, applyOldProjectFixes } from "@/lib/old-projects-fixed";

// 14 proyek katalog live (connector catalog --section proyek, 23 Des 2026):
// 7 proyek kode + 6 proyek lama DB + Glosarium (hanya di DB).
const CATALOG_SLUGS = [
  "agency-hub",
  "glosarium-ai-ml-data",
  "aryamarket",
  "promptmatrix-2-0",
  "training-wbk",
  "smartcv-web-builder",
  "sentinel-soc",
  "ctf-judge",
  "isp-management-portal",
  "dashboard-halaqah",
  "scops",
  "arya",
  "smartexpense-ml",
  "job-hunter-pro",
];

// Klaim metrik tak terbukti dari audit 23 Des 2026: blok template yang
// sama di 6 proyek lama + klaim spesifik per proyek. Tidak boleh muncul
// di kotak ringkasan maupun badan bersih 6 proyek lama.
const FORBIDDEN_CLAIMS =
  /40%|99[.,]9\s?%|98[.,]5\s?%|35\s?ms|0[.,]8\s?detik|First Contentful Paint|replikasi instance|20\s?detik saat|35%|60%|320\s?ms|150\s?ms|45%|65%|10[.,]000\s?log|99%\s?(machine\s?)?parse|akurasi parsing 99|75%\s?(perusahaan|of mid)|80%|200\s?ms|70%|50\s?(tes|tests|prompt) per (menit|minute)|GPT-6\.1|Claude Sonnet 5\.5|Gemini 3\.8|2 kali lebih cepat|Metrik Dampak dan Hasil Implementasi|Keandalan Skala Besar|onboarding pengguna baru hingga/i;

describe("kotak ringkasan proyek", () => {
  it("14 proyek katalog lengkap: Tentang/Tujuan/Peran 3 poin/Hasil ID+EN", () => {
    expect(Object.keys(PROJECT_SUMMARIES).sort()).toEqual([...CATALOG_SLUGS].sort());
    for (const slug of CATALOG_SLUGS) {
      const sum = PROJECT_SUMMARIES[slug];
      for (const v of [sum.aboutId, sum.aboutEn, sum.goalId, sum.goalEn, sum.resultId, sum.resultEn]) {
        expect(v.length, slug).toBeGreaterThan(40);
      }
      expect(sum.roleId, slug).toHaveLength(3);
      expect(sum.roleEn, slug).toHaveLength(3);
      for (const point of [...sum.roleId, ...sum.roleEn]) {
        expect(point.length, slug).toBeGreaterThan(30);
      }
      // Tanpa nomor WhatsApp dan tanpa klaim metrik tak terbukti.
      const all = JSON.stringify(sum);
      expect(all, slug).not.toContain("wa.me");
      expect(all, slug).not.toMatch(FORBIDDEN_CLAIMS);
    }
  });

  it("slug kotak = proyek kode + proyek lama + glosarium DB, tidak ada yang yatim", () => {
    const known = new Set([
      ...CODE_PROJECTS.map((p) => p.slug),
      ...DUMMY_PROJECTS.map((p) => p.slug),
      "glosarium-ai-ml-data",
    ]);
    expect(new Set(Object.keys(PROJECT_SUMMARIES))).toEqual(known);
  });

  it("hasil terbukti menyebut demo live apa adanya; Job Hunter Pro tanpa demo publik", () => {
    expect(PROJECT_SUMMARIES["agency-hub"].resultId).toContain("agency.sigitadi.id/?demo=1");
    expect(PROJECT_SUMMARIES["glosarium-ai-ml-data"].resultId).toContain("1.410 entri");
    expect(PROJECT_SUMMARIES.scops.resultId).toContain("socops.sigitadi.id/#/demo");
    expect(PROJECT_SUMMARIES["promptmatrix-2-0"].resultId).toContain("prompt.sigitadi.id");
    expect(PROJECT_SUMMARIES["promptmatrix-2-0"].resultId).toContain("belum saya ukur");
    expect(PROJECT_SUMMARIES["job-hunter-pro"].resultId).toContain("85/B+");
    expect(PROJECT_SUMMARIES["job-hunter-pro"].resultId).toContain("tidak ada demo publik");
  });

  it("Tools dirender dari techStack katalog, bukan daftar hardcode di data ringkasan", () => {
    const box = readFileSync("src/components/public/project-summary-box.tsx", "utf8");
    expect(box).toContain("techStack");
    expect(box).toContain("(techStack || []).map");
    for (const label of ["Tentang", "Tujuan", "Tools", "Peran saya", "Hasil terbukti", "About", "Goal", "My role", "Proven result"]) {
      expect(box).toContain(label);
    }
    const detail = readFileSync("src/components/public/project-detail-content.tsx", "utf8");
    expect(detail).toContain("<ProjectSummaryBox");
    expect(detail).toContain("techStack={project.techStack}");
  });
});

describe("badan bersih 6 proyek lama (override kode)", () => {
  it("seed dummy keenamnya bebas blok template dan klaim spesifik audit, ID+EN", () => {
    expect(DUMMY_PROJECTS.map((p) => p.slug).sort()).toEqual([...OLD_PROJECT_SLUGS].sort());
    for (const p of DUMMY_PROJECTS) {
      expect(p.description, p.slug).not.toMatch(FORBIDDEN_CLAIMS);
      expect(p.descriptionEn || "", p.slug).not.toMatch(FORBIDDEN_CLAIMS);
      // Seksi template duplikat tidak kembali, badan tetap utuh ber-FAQ.
      expect(p.description.match(/## /g)?.length, p.slug).toBeGreaterThanOrEqual(3);
      expect(p.description, p.slug).toContain("FAQ");
    }
  });

  it("override hanya mengganti badan; judul/summary/meta/demo/tech DB tetap", () => {
    const fromDb: ProjectData = {
      id: "db-promptmatrix",
      slug: "promptmatrix-2-0",
      title: "Judul DB",
      titleEn: "DB Title",
      summary: "Summary DB dengan klaim 50 tes per menit.",
      summaryEn: "DB summary at 50 tests per minute.",
      description: "Badan lama memori 40% uptime 99,9%.",
      descriptionEn: "Old body 40% memory 99.9% uptime.",
      thumbnailUrl: "/api/media/x",
      techStack: ["Next.js", "TypeScript"],
      demoUrl: "https://prompt.sigitadi.id/",
      featured: true,
      published: true,
      order: 4,
      createdAt: "2026-09-08",
    };
    const other: ProjectData = { ...fromDb, id: "db-lain", slug: "glosarium-ai-ml-data", description: "Badan glosarium DB." };
    const [fixed, untouched] = applyOldProjectFixes([fromDb, other]);
    expect(fixed.description).not.toMatch(FORBIDDEN_CLAIMS);
    expect(fixed.descriptionEn || "").not.toMatch(FORBIDDEN_CLAIMS);
    expect(fixed.title).toBe(fromDb.title);
    expect(fixed.summary).toBe(fromDb.summary);
    expect(fixed.summaryEn).toBe(fromDb.summaryEn);
    expect(fixed.demoUrl).toBe(fromDb.demoUrl);
    expect(fixed.techStack).toEqual(fromDb.techStack);
    expect(untouched).toBe(other);
  });

  it("jalur publik getProjects menerapkan override, admin tidak", () => {
    const actions = readFileSync("src/lib/actions.ts", "utf8");
    expect(actions).toContain("mergeCodeProjects(applyOldProjectFixes(list))");
    expect(actions).toContain("if (includeScheduled) return getProjectsInternal(true, false);");
  });
});
