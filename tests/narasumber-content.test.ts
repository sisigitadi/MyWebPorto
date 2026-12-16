import { describe, expect, it } from "vitest";
import {
  NARASUMBER_FAQ,
  NARASUMBER_PATH,
  NARASUMBER_PROOF,
  NARASUMBER_TOPICS,
  NARASUMBER_EMAIL,
} from "@/lib/narasumber-content";
import { buildFaqPageSchema, buildLlmsTxt } from "@/lib/seo";

describe("konten narasumber", () => {
  it("memuat topik, bukti sertifikat, dan FAQ bilingual lengkap", () => {
    expect(NARASUMBER_PATH).toBe("/narasumber");
    expect(NARASUMBER_TOPICS.length).toBeGreaterThanOrEqual(4);
    expect(NARASUMBER_PROOF).toHaveLength(2);
    for (const item of [...NARASUMBER_TOPICS]) {
      expect(item.titleId.length).toBeGreaterThan(0);
      expect(item.titleEn.length).toBeGreaterThan(0);
    }
    for (const faq of NARASUMBER_FAQ) {
      expect(faq.questionId).toContain("?");
      expect(faq.answerId.length).toBeGreaterThan(20);
      expect(faq.questionEn).toContain("?");
      expect(faq.answerEn.length).toBeGreaterThan(20);
    }
  });

  it("FAQ bisa dibangun jadi schema FAQPage dan kontaknya benar", () => {
    const schema = buildFaqPageSchema(
      NARASUMBER_FAQ.map((f) => ({ question: f.questionId, answer: f.answerId }))
    );
    expect(schema?.["@type"]).toBe("FAQPage");
    expect(schema?.mainEntity).toHaveLength(NARASUMBER_FAQ.length);
    expect(NARASUMBER_EMAIL).toBe("x@sigitadi.id");
    expect(JSON.stringify(NARASUMBER_FAQ)).not.toContain("6285117616631");
  });

  it("llms.txt menautkan halaman narasumber", () => {
    const out = buildLlmsTxt({
      baseUrl: "https://sigitadi.id",
      profile: { name: "Sigit Adi Irianto", headline: "AI | Cybersecurity", bio: "Bio.", skills: [] },
      services: [],
      projects: [],
      articles: [],
    });
    expect(out).toContain("[Narasumber AI & Cybersecurity](https://sigitadi.id/narasumber)");
  });
});

describe("SEO/GEO narasumber", () => {
  it("jawaban langsung dan FAQ diperluas", async () => {
    const m = await import("@/lib/narasumber-content");
    expect(m.NARASUMBER_ANSWER_ID).not.toMatch(/Bukti resmi saya:/);
    expect(m.NARASUMBER_ANSWER_EN).not.toMatch(/^I am\b/);
    expect(m.NARASUMBER_ANSWER_ID).not.toContain("Sigit Adi Irianto");
    expect(m.NARASUMBER_FAQ.length).toBeGreaterThanOrEqual(7);
    expect(m.NARASUMBER_RELATED.length).toBeGreaterThanOrEqual(3);
  });
});
