import { describe, expect, it } from "vitest";
import { pickRelated, relatedScore } from "@/lib/related-content";
import { CODE_ARTICLES } from "@/lib/code-articles";
import { OLD_ARTICLES_FIXED } from "@/lib/old-articles-fixed";
import { CODE_PRODUCTS } from "@/lib/code-products";
import { mergeCodeProjects } from "@/lib/code-projects";
import { DUMMY_PROJECTS } from "@/lib/dummy-data";

const articles = [...CODE_ARTICLES, ...OLD_ARTICLES_FIXED];
const projects = mergeCodeProjects(DUMMY_PROJECTS);
const article = (slug: string) => articles.find((a) => a.slug === slug)!;
const project = (slug: string) => projects.find((p) => p.slug === slug)!;

describe("pemilihan konten terkait berbasis relevansi", () => {
  it("artikel AI agent terkait ke otomasi workflow dan chatbot WhatsApp, bukan hack judol", () => {
    const related = pickRelated(
      article("ai-agent-untuk-digital-entrepreneur"),
      articles,
      2
    ).map((a) => a.slug);
    expect(related).toContain("otomasi-workflow-ai-contoh-untuk-bisnis-kecil");
    expect(related).toContain(
      "chatbot-whatsapp-ai-untuk-umkm-cara-kerja-batasan"
    );
    expect(related).not.toContain("website-kena-hack-judol-cara-membersihkan");
  });

  it("artikel n8n terkait ke otomasi dan keamanan kredensial", () => {
    const related = pickRelated(
      article("n8n-self-host-aman-kredensial-api-key"),
      articles,
      3
    ).map((a) => a.slug);
    expect(related).toContain("otomasi-workflow-ai-contoh-untuk-bisnis-kecil");
    expect(
      related.some((slug) =>
        [
          "checklist-audit-keamanan-website",
          "panduan-ssh-untuk-mengamankan-akses-server",
          "linux-server-hardening-untuk-developer",
          "ai-agent-untuk-digital-entrepreneur",
        ].includes(slug)
      )
    ).toBe(true);
  });

  it("Training WBK terkait ke narasumber/security awareness, bukan halaqah/kasir", () => {
    const relatedArticles = pickRelated(project("training-wbk"), articles, 2).map(
      (a) => a.slug
    );
    expect(relatedArticles[0]).toBe(
      "memilih-narasumber-ai-cybersecurity-seminar"
    );
    expect(relatedArticles).not.toContain(
      "membangun-dashboard-halaqah-digitalisasi-presensi-santri-dan-evaluasi-kurikulum-taklim"
    );
    expect(relatedArticles).not.toContain(
      "studi-kasus-sistem-kasir-umkm-offline-first"
    );

    const relatedProjects = pickRelated(project("training-wbk"), projects, 3).map(
      (p) => p.slug
    );
    expect(relatedProjects).toContain("sentinel-soc");
    expect(relatedProjects).not.toContain("dashboard-halaqah");
  });

  it("produk VPS 2 GB terkait pertama ke VPS 4 GB", () => {
    const vps2 = CODE_PRODUCTS.find(
      (p) => p.slug === "vps-nextgen-2gb-singapura-onenesia"
    )!;
    const related = pickRelated(
      { ...vps2, slug: vps2.slug! },
      CODE_PRODUCTS.map((p) => ({ ...p, slug: p.slug! })),
      3
    ).map((p) => p.slug);
    expect(related[0]).toBe("vps-nextgen-4gb-singapura-onenesia");
  });

  it("tidak menampilkan diri sendiri, yang belum terbit, atau yang tak relevan", () => {
    const current = {
      slug: "artikel-baru-otomasi",
      title: "Otomasi Workflow untuk UMKM",
      tags: ["otomasi workflow", "AI untuk UMKM"],
      published: true,
    };
    const pool = [
      current,
      {
        slug: "draf-otomasi",
        title: "Otomasi Workflow Draf",
        tags: ["otomasi workflow"],
        published: false,
      },
      {
        slug: "resep-masakan",
        title: "Resep Rendang Rumahan",
        tags: ["kuliner"],
        published: true,
      },
      {
        slug: "chatbot-umkm",
        title: "Chatbot WhatsApp untuk UMKM",
        tags: ["chatbot WhatsApp", "AI untuk UMKM"],
        published: true,
      },
    ];
    expect(pickRelated(current, pool, 3).map((a) => a.slug)).toEqual([
      "chatbot-umkm",
    ]);
    expect(relatedScore(current, current)).toBe(0);
  });

  it("deterministik: urutan pool tidak mengubah hasil", () => {
    const current = article("ai-agent-untuk-digital-entrepreneur");
    const forward = pickRelated(current, articles, 3).map((a) => a.slug);
    const reversed = pickRelated(current, [...articles].reverse(), 3).map(
      (a) => a.slug
    );
    expect(reversed).toEqual(forward);
  });
});
