import { describe, expect, it } from "vitest";
import {
  LANDING_CONTACT_EMAIL,
  LANDING_PAGES,
  SERVICE_LINKS,
  getLandingPage,
} from "@/lib/landing-pages";
import { buildLandingMetadata, buildLandingSchemas } from "@/lib/landing-page-seo";
import { buildLlmsTxt } from "@/lib/seo";

describe("halaman layanan keyword", () => {
  it("memuat empat bidang dengan konten bilingual lengkap", () => {
    expect(LANDING_PAGES.map((p) => p.path)).toEqual([
      "/audit-keamanan-website",
      "/ai-trainer",
      "/integrasi-ai",
      "/pembuatan-web-app",
    ]);
    for (const page of LANDING_PAGES) {
      expect(page.topics.length).toBeGreaterThanOrEqual(4);
      expect(page.proof.length).toBeGreaterThanOrEqual(3);
      expect(page.faq.length).toBeGreaterThanOrEqual(4);
      expect(page.h1Id.length).toBeGreaterThan(10);
      expect(page.h1En.length).toBeGreaterThan(10);
      expect(getLandingPage(page.slug)).toBe(page);
    }
  });

  it("kontak hanya email, tanpa nomor WhatsApp/telepon", () => {
    expect(LANDING_CONTACT_EMAIL).toBe("x@sigitadi.id");
    const all = JSON.stringify(LANDING_PAGES);
    expect(all).not.toContain("6285117616631");
    expect(all).not.toContain("wa.me");
    for (const page of LANDING_PAGES) {
      const { serviceSchema } = buildLandingSchemas(page);
      expect(serviceSchema.provider.email).toBe("x@sigitadi.id");
      expect(JSON.stringify(serviceSchema)).not.toContain("telephone");
      expect(JSON.stringify(serviceSchema)).not.toContain("servicePhone");
    }
  });

  it("metadata, schema FAQ, tautan silang, dan llms.txt lengkap", () => {
    for (const page of LANDING_PAGES) {
      const meta = buildLandingMetadata(page);
      expect(meta.title).toBe(page.metaTitle);
      expect(meta.alternates?.canonical).toContain(page.path);
      const { faqSchema } = buildLandingSchemas(page);
      expect(faqSchema?.["@type"]).toBe("FAQPage");
    }
    expect(SERVICE_LINKS.map((l) => l.href)).toContain("/narasumber");
    expect(SERVICE_LINKS).toHaveLength(5);
    const out = buildLlmsTxt({
      baseUrl: "https://sigitadi.id",
      profile: { name: "Sigit Adi Irianto", headline: "AI | Cybersecurity", bio: "Bio.", skills: [] },
      services: [],
      projects: [],
      articles: [],
    });
    for (const page of LANDING_PAGES) {
      expect(out).toContain(`(https://sigitadi.id${page.path})`);
    }
  });
});
