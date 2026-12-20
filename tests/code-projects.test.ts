import { describe, expect, it } from "vitest";
import { AGENCY_HUB_PROJECT, ARYAMARKET_PROJECT, TRAINING_WBK_PROJECT, SCOPS_PROJECT, ARYA_PROJECT, SMARTEXPENSEML_PROJECT, JOB_HUNTER_PRO_PROJECT, CODE_PROJECTS, mergeCodeProjects } from "../src/lib/code-projects";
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
    expect(merged.map((p) => p.slug)).toEqual(["agency-hub", "sentinel-soc", "aryamarket", "ctf-judge", "training-wbk", "scops", "arya", "smartexpense-ml", "job-hunter-pro"]);
    expect(new Set(CODE_PROJECTS.map((p) => p.slug)).size).toBe(CODE_PROJECTS.length);
  });

  it("baris database dengan slug sama menang, tidak didobel", () => {
    const fromDb = dbProject("agency-hub", 5);
    const merged = mergeCodeProjects([fromDb, dbProject("sentinel-soc", 1)]);
    expect(merged.filter((p) => p.slug === "agency-hub")).toEqual([fromDb]);
    expect(merged).toHaveLength(8);
  });
});

describe("AryaMarket demo", () => { it("terbit dengan demo data contoh", () => { expect(ARYAMARKET_PROJECT.slug).toBe("aryamarket"); expect(ARYAMARKET_PROJECT.demoUrl).toBe("https://aryamarket.sigitadi.id/"); expect(ARYAMARKET_PROJECT.description).toContain("data contoh"); }); });

describe("Training WBK", () => { it("terbit dengan demo portal pelatihan", () => { expect(TRAINING_WBK_PROJECT.slug).toBe("training-wbk"); expect(TRAINING_WBK_PROJECT.demoUrl).toBe("https://trainingwbk.sigitadi.id/"); expect(TRAINING_WBK_PROJECT.description).toContain("Sepuluh lab"); expect(TRAINING_WBK_PROJECT.description).toContain("](/narasumber)"); }); });

describe("empat proyek portofolio tambahan (SCOPS, A.R.Y.A., SmartExpenseML, Job Hunter Pro)", () => {
  const cases = [
    { p: SCOPS_PROJECT, slug: "scops", cover: "/proyek/scops.svg", demo: "https://socops.sigitadi.id/#/demo", order: 10, links: ["/konsultan-wazuh-siem", "/keamanan-siber-umkm"] },
    { p: ARYA_PROJECT, slug: "arya", cover: "/proyek/arya.svg", demo: "https://arya-soc.streamlit.app/", order: 11, links: ["/konsultan-wazuh-siem", "/audit-keamanan-website"] },
    { p: SMARTEXPENSEML_PROJECT, slug: "smartexpense-ml", cover: "/proyek/smartexpense-ml.svg", demo: "https://sisigitadi.github.io/smartexpenseML", order: 12, links: ["/integrasi-ai", "/pembuatan-web-app"] },
    { p: JOB_HUNTER_PRO_PROJECT, slug: "job-hunter-pro", cover: "/proyek/job-hunter-pro.svg", demo: undefined, order: 13, links: ["/otomasi-workflow-ai", "/pelatihan-prompt-engineering"] },
  ] as const;

  for (const c of cases) {
    it(`${c.slug} terbit, cover lokal, demo sesuai fakta, order ${c.order}, tidak featured`, () => {
      expect(c.p.slug).toBe(c.slug);
      expect(c.p.published).toBe(true);
      expect(c.p.featured).toBe(false);
      expect(c.p.order).toBe(c.order);
      expect(c.p.thumbnailUrl).toBe(c.cover);
      expect(c.p.demoUrl).toBe(c.demo);
      expect(c.p.titleEn).toBeTruthy();
      expect(c.p.summaryEn).toBeTruthy();
    });

    it(`${c.slug} dwibahasa POV orang pertama, FAQ ID/EN, 2 tautan internal, CTA email, tanpa nomor WA/harga`, () => {
      expect(c.p.description).toMatch(/\bsaya\b/i);
      expect(c.p.descriptionEn).toMatch(/\bI\b/);
      expect(c.p.description).toContain("## Pertanyaan Umum");
      expect(c.p.descriptionEn).toContain("## Frequently Asked Questions");
      const faqId = (c.p.description.match(/^### /gm) || []).length;
      const faqEn = ((c.p.descriptionEn || "").match(/^### /gm) || []).length;
      expect(faqId).toBeGreaterThanOrEqual(3);
      expect(faqId).toBeLessThanOrEqual(4);
      expect(faqEn).toBe(faqId);
      for (const link of c.links) {
        expect(c.p.description).toContain(`](${link})`);
        expect(c.p.descriptionEn).toContain(`](${link})`);
      }
      const all = `${c.p.summary} ${c.p.description} ${c.p.summaryEn} ${c.p.descriptionEn}`;
      expect(all).toContain("x@sigitadi.id");
      expect(all).not.toMatch(/wa\.me|whatsapp|\+62\s?8|08\d{8,}/i);
      expect(all).not.toMatch(/Rp\s?\d|IDR\s?\d|\$\s?\d|mulai dari|starting at/i);
    });
  }

  it("fakta kunci tidak dikarang: periode SCOPS, format A.R.Y.A., client-side SmartExpenseML, nilai+agen Job Hunter Pro", () => {
    expect(SCOPS_PROJECT.description).toContain("Mar–Okt 2025");
    expect(SCOPS_PROJECT.techStack).toEqual(["Wazuh SIEM", "Otomasi Triage Alert"]);
    // Demo terverifikasi 20 Des 2026 malam: tanpa login, data contoh, MITRE 0 terpetakan.
    expect(SCOPS_PROJECT.description).toContain("https://socops.sigitadi.id/#/demo");
    expect(SCOPS_PROJECT.description).toContain("data contoh");
    expect(SCOPS_PROJECT.description).toContain("0 alert terpetakan");
    expect(SCOPS_PROJECT.descriptionEn).toContain("https://socops.sigitadi.id/#/demo");
    expect(SCOPS_PROJECT.descriptionEn).toContain("0 mapped alerts");
    expect(`${SCOPS_PROJECT.description} ${SCOPS_PROJECT.descriptionEn}`).not.toContain("sisigitadi.github.io/scops");
    expect(ARYA_PROJECT.description).toContain("JSON, XML, dan CSV");
    // Demo terverifikasi 20 Des 2026 malam: unggah log maks 200MB, tanpa data contoh bawaan.
    expect(ARYA_PROJECT.description).toContain("https://arya-soc.streamlit.app/");
    expect(ARYA_PROJECT.description).toContain("200MB");
    expect(ARYA_PROJECT.description).toContain("tidak membawa data contoh");
    expect(ARYA_PROJECT.descriptionEn).toContain("no sample data");
    expect(SMARTEXPENSEML_PROJECT.description).toContain("100% di sisi klien");
    expect(SMARTEXPENSEML_PROJECT.description).toContain("Naive Bayes");
    expect(JOB_HUNTER_PRO_PROJECT.description).toContain("85 (B+)");
    expect(JOB_HUNTER_PRO_PROJECT.description).toContain("RemoteOK");
    expect(JOB_HUNTER_PRO_PROJECT.description).toContain("15 lowongan");
    expect(JOB_HUNTER_PRO_PROJECT.techStack).toEqual(["Python", "RemoteOK API", "AI Agents", "ATS Scoring"]);
  });

  it("keempatnya masuk CODE_PROJECTS sesudah tiga proyek lama", () => {
    expect(CODE_PROJECTS.map((p) => p.slug)).toEqual([
      "agency-hub", "aryamarket", "training-wbk", "scops", "arya", "smartexpense-ml", "job-hunter-pro",
    ]);
  });
});
