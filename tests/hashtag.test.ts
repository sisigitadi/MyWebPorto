import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { formatHashtag } from "@/lib/hashtag";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

// Regresi 18 Des 2026: chip tag artikel n8n tampil "#API key" dan
// "#keamanan kredensial" — hashtag tidak boleh mengandung spasi.
describe("formatHashtag", () => {
  it("menggabungkan frasa menjadi CamelCase", () => {
    expect(formatHashtag("API key")).toBe("#APIKey");
    expect(formatHashtag("keamanan kredensial")).toBe("#KeamananKredensial");
    expect(formatHashtag("prompt engineering")).toBe("#PromptEngineering");
    expect(formatHashtag("audit keamanan website")).toBe("#AuditKeamananWebsite");
  });

  it("mempertahankan akronim dan kapitalisasi khas", () => {
    expect(formatHashtag("evaluasi LLM")).toBe("#EvaluasiLLM");
    expect(formatHashtag("AI untuk UMKM")).toBe("#AIUntukUMKM");
    expect(formatHashtag("chatbot WhatsApp")).toBe("#ChatbotWhatsApp");
    expect(formatHashtag("Tailwind CSS")).toBe("#TailwindCSS");
  });

  it("tag satu kata dipertahankan apa adanya", () => {
    expect(formatHashtag("n8n")).toBe("#n8n");
    expect(formatHashtag("Wazuh")).toBe("#Wazuh");
    expect(formatHashtag("cybersecurity")).toBe("#cybersecurity");
  });

  it("tanda baca pemisah ikut digabungkan", () => {
    expect(formatHashtag("self-host")).toBe("#SelfHost");
    expect(formatHashtag("Next.js")).toBe("#NextJs");
    expect(formatHashtag("#API key")).toBe("#APIKey");
  });

  it("tidak pernah menghasilkan spasi", () => {
    for (const tag of ["API key", "keamanan siber UMKM", "retrieval augmented generation"]) {
      expect(formatHashtag(tag)).not.toContain(" ");
    }
  });

  it("semua chip tag artikel memakai formatter, bukan #{tag} mentah", () => {
    for (const file of [
      "src/components/public/article-detail-content.tsx",
      "src/components/public/articles-catalog-content.tsx",
      "src/components/public/articles-section.tsx",
      "src/app/admin/articles/page.tsx",
    ]) {
      const src = read(file);
      expect(src).toContain("formatHashtag(");
      expect(src).not.toMatch(/#\{(tag|tg)\}/);
    }
  });
});
