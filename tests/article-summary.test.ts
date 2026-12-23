import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ARTICLE_SUMMARIES } from "@/lib/article-summary";
import { CODE_ARTICLES } from "@/lib/code-articles";
import { OLD_ARTICLES_FIXED } from "@/lib/old-articles-fixed";
import { serviceForArticle } from "@/lib/landing-pages";

// 34 artikel live (sitemap sigitadi.id, 23 Des 2026):
// 17 artikel terkurasi di kode + 17 artikel lama override.
const ALL_ARTICLES = [...CODE_ARTICLES, ...OLD_ARTICLES_FIXED];

describe("kotak Ringkasnya artikel", () => {
  it("34 artikel live semua terisi kotak lengkap, tidak ada slug yatim", () => {
    expect(ALL_ARTICLES).toHaveLength(34);
    expect(Object.keys(ARTICLE_SUMMARIES).sort()).toEqual(
      ALL_ARTICLES.map((a) => a.slug).sort()
    );
  });

  it("jawaban 1-2 kalimat, 3 poin kunci, buat siapa, ID+EN, tanpa duplikasi summary", () => {
    for (const article of ALL_ARTICLES) {
      const box = ARTICLE_SUMMARIES[article.slug];
      for (const answer of [box.answerId, box.answerEn]) {
        const sentences = answer.split(/(?<=[.!?])\s+/).filter(Boolean);
        expect(sentences.length, article.slug).toBeGreaterThanOrEqual(1);
        expect(sentences.length, article.slug).toBeLessThanOrEqual(2);
        expect(answer.length, article.slug).toBeGreaterThan(80);
      }
      expect(box.pointsId, article.slug).toHaveLength(3);
      expect(box.pointsEn, article.slug).toHaveLength(3);
      for (const point of [...box.pointsId, ...box.pointsEn]) {
        expect(point.length, article.slug).toBeGreaterThan(40);
      }
      expect(box.audienceId.length, article.slug).toBeGreaterThan(30);
      expect(box.audienceEn.length, article.slug).toBeGreaterThan(30);
      // Jawaban kotak tidak menyalin summary (summary tetap untuk meta/share).
      expect(box.answerId, article.slug).not.toBe(article.summary);
      expect(article.summary ?? "", article.slug).not.toContain(box.answerId);
      expect(box.answerEn, article.slug).not.toBe(article.summaryEn);
      // Tanpa nomor WhatsApp dan tanpa klaim angka prompt-respons.
      const all = JSON.stringify(box);
      expect(all, article.slug).not.toContain("wa.me");
      expect(all, article.slug).not.toMatch(/1[.,]000\s+(pasangan|prompt)/);
    }
  });

  it("kotak dirender menggantikan paragraf summary, label Ringkasnya/In short", () => {
    const box = readFileSync("src/components/public/article-summary-box.tsx", "utf8");
    for (const label of ["Ringkasnya", "In short", "Poin kunci", "Key points", "Buat siapa", "Who it's for"]) {
      expect(box).toContain(label);
    }
    const detail = readFileSync("src/components/public/article-detail-content.tsx", "utf8");
    expect(detail).toContain("<ArticleSummaryBox");
    expect(detail).toContain("ARTICLE_SUMMARIES[article.slug]");
  });

  it("definisi AI agent jadi kalimat pertama pembuka ID+EN", () => {
    const article = CODE_ARTICLES.find((a) => a.slug === "ai-agent-untuk-digital-entrepreneur");
    expect(article?.content.startsWith("AI agent adalah asisten digital")).toBe(true);
    expect(article?.contentEn?.startsWith("An AI agent is a digital assistant")).toBe(true);
  });

  it("klaim 1.000 pasangan prompt-respons hilang dari semua badan artikel ID+EN", () => {
    for (const article of ALL_ARTICLES) {
      expect(article.content, article.slug).not.toMatch(/1\.000\s+pasangan prompt/);
      expect(article.contentEn ?? "", article.slug).not.toMatch(/1,000\s+prompt/);
    }
  });

  it("klaim Sora bertanggal cocok sumber resmi OpenAI dan tertaut", () => {
    const article = OLD_ARTICLES_FIXED.find((a) => a.slug === "membuat-video-di-chatgpt");
    expect(article?.content).toContain("26 April 2026");
    expect(article?.content).toContain("24 September 2026");
    expect(article?.content).toContain("help.openai.com/en/articles/20001152");
    expect(article?.contentEn).toContain("help.openai.com/en/articles/20001152");
  });

  it("Tips Freelance tanpa CTA layanan, artikel lain tetap dapat CTA-nya", () => {
    expect(serviceForArticle("tips-freelance-developer-pemula", ["freelance", "developer"])).toBeNull();
    expect(serviceForArticle("artikel-freelance-lain", ["freelance"])).toBeNull();
    expect(serviceForArticle("kenapa-rag-tetap-salah-jawab-padahal-dokumen-ada")?.href).toBe("/integrasi-ai");
    expect(serviceForArticle("arsitektur-retro-os-nextjs-15")?.href).toBe("/pembuatan-web-app");
  });
});
