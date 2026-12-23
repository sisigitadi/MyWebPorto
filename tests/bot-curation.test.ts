import { describe, expect, it } from "vitest";
import {
  classifyBotQa,
  curatedAnswerNeedsApproval,
  curatedAnswerText,
  isLeadQuestion,
  isSafeInternalPath,
  matchCuratedKnowledge,
  redactBotText,
  type CuratedKnowledge,
} from "@/lib/bot-curation";

describe("monitor & kurasi bot", () => {
  it("meredaksi data pribadi sebelum log disimpan", () => {
    const out = redactBotText(
      "email saya budi@example.com, WA 081234567890, invoice INV-202612-001, kartu 1234 5678 9012"
    );
    expect(out).not.toContain("budi@example.com");
    expect(out).not.toContain("081234567890");
    expect(out).not.toContain("INV-202612-001");
    expect(out).toContain("[email]");
  });

  it("mengenali lead calon klien tanpa menjanjikan apa pun", () => {
    expect(isLeadQuestion("Saya mau buat website untuk perusahaan kami, budget berapa?")).toBe(true);
    expect(isLeadQuestion("Butuh konsultasi keamanan untuk kantor kami")).toBe(true);
    expect(isLeadQuestion("Artikel tentang RAG apa saja?")).toBe(false);
  });

  it("mengklasifikasi mentok, luar topik, typo, dan tanpa link", () => {
    expect(
      classifyBotQa({ question: "x", answer: "y", intent: "unknown", confidence: 0.2 }).status
    ).toBe("stuck");
    expect(
      classifyBotQa({
        question: "resep rendang",
        answer: "Lihat https://sigitadi.id/artikel",
        intent: "out_of_scope",
        confidence: 1,
      }).status
    ).toBe("out_of_scope");
    const typo = classifyBotQa({
      question: "infori",
      answer: "Maksudnya Infory? https://sigitadi.id/toko/infory",
      intent: "fuzzy_catalog",
      confidence: 0.9,
    });
    expect(typo.status).toBe("answered");
    expect(typo.reasons).toContain("typo_dikenali");
    expect(
      classifyBotQa({ question: "x", answer: "tanpa tautan", intent: "faq", confidence: 0.9 })
        .reasons
    ).toContain("tanpa_link");
  });

  it("pengetahuan kurasi cocok semua kata kunci dan selalu berlink internal", () => {
    const rows: CuratedKnowledge[] = [
      {
        id: "1",
        keywords: ["glosarium", "ai"],
        answerId: "Glosarium AI adalah proyek referensi istilah AI/ML.",
        answerEn: "The AI Glossary is an AI/ML reference project.",
        linkPath: "/proyek/glosarium-ai-ml-data",
        sourcePath: "/proyek/glosarium-ai-ml-data",
      },
    ];
    const hit = matchCuratedKnowledge("Glosarium AI itu apa?", rows);
    expect(hit?.id).toBe("1");
    expect(matchCuratedKnowledge("glosarium saja", rows)).toBeNull();
    expect(curatedAnswerText(rows[0], "id")).toContain(
      "https://sigitadi.id/proyek/glosarium-ai-ml-data"
    );
  });

  it("jawaban harga/janji butuh persetujuan, faktual tidak", () => {
    expect(curatedAnswerNeedsApproval("Harganya Rp97.000, dijamin laris")).toBe(true);
    expect(curatedAnswerNeedsApproval("Proyek ini adalah referensi istilah AI.")).toBe(false);
  });

  it("hanya path internal yang aman untuk sumber kurasi", () => {
    expect(isSafeInternalPath("/artikel/rag")).toBe(true);
    expect(isSafeInternalPath("https://jahat.example/x")).toBe(false);
    expect(isSafeInternalPath("//jahat.example")).toBe(false);
    expect(isSafeInternalPath("/../admin")).toBe(false);
  });
});
