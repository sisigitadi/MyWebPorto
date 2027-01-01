import { describe, expect, it } from "vitest";
import { CODE_ARTICLES } from "@/lib/code-articles";
import { OLD_ARTICLES_FIXED } from "@/lib/old-articles-fixed";
import { CODE_PRODUCTS } from "@/lib/code-products";
import { LANDING_PAGES } from "@/lib/landing-pages";
import { NARASUMBER_CONTEXTUAL_LINK } from "@/lib/narasumber-content";

const articles = [...CODE_ARTICLES, ...OLD_ARTICLES_FIXED];
const article = (slug: string) => articles.find((a) => a.slug === slug)!;

/**
 * Tautan kontekstual hasil audit internal link 20 Des 2026: lima URL
 * yang sudah di-crawl Google tetapi belum terindeks harus punya tautan
 * di dalam isi halaman yang nyambung topiknya, ID dan EN.
 */
describe("tautan kontekstual ke lima URL crawled-not-indexed", () => {
  const cases: Array<[string, string, string]> = [
    // [slug sumber, anchor ID, href target]
    [
      "checklist-audit-keamanan-website",
      "mengelola API key dan secret di n8n",
      "/artikel/n8n-self-host-aman-kredensial-api-key",
    ],
    [
      "chatbot-whatsapp-ai-untuk-umkm-cara-kerja-batasan",
      "peran AI agent untuk digital entrepreneur",
      "/artikel/ai-agent-untuk-digital-entrepreneur",
    ],
    [
      "linux-server-hardening-untuk-developer",
      "VPS 2 GB Singapura untuk website dan bot ringan",
      "/toko/vps-nextgen-2gb-singapura-onenesia",
    ],
    [
      "panduan-ssh-untuk-mengamankan-akses-server",
      "VPS NextGen 2 GB via Onenesia",
      "/toko/vps-nextgen-2gb-singapura-onenesia",
    ],
    [
      "memilih-narasumber-ai-cybersecurity-seminar",
      "contoh portal simulasi training WBK",
      "/proyek/training-wbk",
    ],
    [
      "studi-kasus-sistem-kasir-umkm-offline-first",
      "demo e-commerce fashion AryaMarket",
      "/proyek/aryamarket",
    ],
    [
      "tips-freelance-developer-pemula",
      "demo toko online untuk portofolio",
      "/proyek/aryamarket",
    ],
  ];

  for (const [slug, anchor, href] of cases) {
    it(`${slug} menaut kontekstual ke ${href}`, () => {
      const source = article(slug);
      expect(source.content).toContain(`[${anchor}](${href})`);
      // Versi Inggris juga punya tautan ke target yang sama.
      expect(source.contentEn ?? "").toContain(`](${href})`);
    });
  }

  it("tautan ke produk afiliasi membawa label afiliasi di dekatnya", () => {
    for (const slug of [
      "linux-server-hardening-untuk-developer",
      "panduan-ssh-untuk-mengamankan-akses-server",
    ]) {
      const source = article(slug);
      expect(source.content).toContain("(tautan afiliasi)");
      expect(source.contentEn ?? "").toContain("(affiliate link)");
    }
  });

  it("halaman layanan otomasi dan integrasi AI punya tautan kontekstual", () => {
    const otomasi = LANDING_PAGES.find((p) => p.slug === "otomasi-workflow-ai")!;
    expect(otomasi.contextualLink?.href).toBe(
      "/artikel/n8n-self-host-aman-kredensial-api-key"
    );
    expect(otomasi.contextualLink?.anchorId).toBe(
      "menjaga kredensial n8n self-host"
    );
    expect(otomasi.contextualLink?.anchorEn.length).toBeGreaterThan(0);

    const integrasi = LANDING_PAGES.find((p) => p.slug === "integrasi-ai")!;
    expect(integrasi.contextualLink?.href).toBe(
      "/artikel/ai-agent-untuk-digital-entrepreneur"
    );
    expect(integrasi.contextualLink?.anchorId).toBe(
      "AI agent untuk membantu penjualan digital entrepreneur"
    );
    expect(integrasi.contextualLink?.anchorEn.length).toBeGreaterThan(0);
  });

  it("halaman narasumber menaut ke Training WBK dari bagian bukti", () => {
    expect(NARASUMBER_CONTEXTUAL_LINK.href).toBe("/proyek/training-wbk");
    expect(NARASUMBER_CONTEXTUAL_LINK.anchorId).toBe(
      "portal simulasi IT security awareness yang saya gunakan saat training"
    );
    expect(NARASUMBER_CONTEXTUAL_LINK.anchorEn.length).toBeGreaterThan(0);
  });

  it("halaman VPS 2 GB menaut ke artikel n8n, tetap tepat 2 tautan internal", () => {
    const vps = CODE_PRODUCTS.find(
      (p) => p.slug === "vps-nextgen-2gb-singapura-onenesia"
    )!;
    const links = vps.seoContent!.internalLinks;
    expect(links).toHaveLength(2);
    expect(links).toContainEqual(
      expect.objectContaining({
        href: "/artikel/n8n-self-host-aman-kredensial-api-key",
        label: "panduan keamanan kredensial n8n self-host",
      })
    );
  });
});

describe("tautan dua arah artikel RAG salah jawab (22 Des 2026)", () => {
  const target = "/artikel/kenapa-rag-tetap-salah-jawab-padahal-dokumen-ada";
  it("artikel baru menaut ke RAG lama, glosarium, integrasi, dan evaluasi", () => {
    const source = article("kenapa-rag-tetap-salah-jawab-padahal-dokumen-ada");
    for (const href of [
      "/artikel/integrasi-ai-rag-ke-aplikasi-bisnis",
      "/proyek/glosarium-ai-ml-data",
      "/integrasi-ai",
      "/jasa-evaluasi-llm",
      "https://agency.sigitadi.id/?layanan=integrasi-ai",
    ]) {
      expect(source.content).toContain(`](${href})`);
      expect(source.contentEn ?? "").toContain(`](${href})`);
    }
    expect(source.content).toContain("x@sigitadi.id");
    expect(source.content).not.toMatch(/wa\.me|whatsapp\.com\/send/i);
  });
  it("artikel RAG lama dan evaluasi LLM menaut balik, ID dan EN", () => {
    for (const slug of [
      "integrasi-ai-rag-ke-aplikasi-bisnis",
      "evaluasi-llm-bahasa-indonesia-cara-menilai-jawaban-ai",
    ]) {
      const source = article(slug);
      expect(source.content).toContain(`](${target})`);
      expect(source.contentEn ?? "").toContain(`](${target})`);
    }
  });
});

describe("tautan dua arah artikel LLM-as-a-judge (29 Des 2026)", () => {
  const target = "/artikel/llm-as-a-judge-itu-apa-kapan-penilai-ai-menyesatkan";
  it("artikel baru menaut ke evaluasi, RAG, glosarium, dan jasa evaluasi, ID dan EN", () => {
    const source = article("llm-as-a-judge-itu-apa-kapan-penilai-ai-menyesatkan");
    for (const href of [
      "/artikel/evaluasi-llm-bahasa-indonesia-cara-menilai-jawaban-ai",
      "/artikel/kenapa-rag-tetap-salah-jawab-padahal-dokumen-ada",
      "/proyek/glosarium-ai-ml-data",
      "/jasa-evaluasi-llm",
      "https://agency.sigitadi.id/?layanan=jasa-evaluasi-llm",
    ]) {
      expect(source.content).toContain(`](${href})`);
      expect(source.contentEn ?? "").toContain(`](${href})`);
    }
    expect(source.content).toContain("x@sigitadi.id");
    expect(source.content).not.toMatch(/wa\.me|whatsapp\.com\/send/i);
  });
  it("artikel evaluasi, RAG, dan layanan jasa evaluasi menaut balik", () => {
    for (const slug of [
      "evaluasi-llm-bahasa-indonesia-cara-menilai-jawaban-ai",
      "kenapa-rag-tetap-salah-jawab-padahal-dokumen-ada",
    ]) {
      const source = article(slug);
      expect(source.content).toContain(`](${target})`);
      expect(source.contentEn ?? "").toContain(`](${target})`);
    }
    const jasa = LANDING_PAGES.find((p) => p.slug === "jasa-evaluasi-llm")!;
    expect(jasa.contextualLinks?.map((l) => l.href)).toContain(target);
  });
});

describe("tautan kontekstual klaster penemuan (22 Des 2026)", () => {
  it("artikel evaluasi LLM dan prompt kantor menaut Glosarium AI, ID dan EN", () => {
    const evaluasi = article(
      "evaluasi-llm-bahasa-indonesia-cara-menilai-jawaban-ai"
    );
    expect(evaluasi.content).toContain(
      "[Glosarium AI yang saya susun](/proyek/glosarium-ai-ml-data)"
    );
    expect(evaluasi.contentEn ?? "").toContain(
      "[my AI glossary](/proyek/glosarium-ai-ml-data)"
    );

    const prompt = article("prompt-engineering-untuk-kerja-kantor");
    expect(prompt.content).toContain(
      "[Glosarium AI dengan 1.410 entri](/proyek/glosarium-ai-ml-data)"
    );
    expect(prompt.contentEn ?? "").toContain(
      "[a 1,410-entry AI glossary](/proyek/glosarium-ai-ml-data)"
    );
  });

  it("layanan pembuatan web app menaut bukti Agency Hub", () => {
    const webApp = LANDING_PAGES.find((p) => p.slug === "pembuatan-web-app")!;
    expect(webApp.contextualLink?.href).toBe("/proyek/agency-hub");
    expect(webApp.contextualLink?.anchorId).toBe(
      "Agency Hub, portal klien yang saya pakai sendiri"
    );
    expect(webApp.contextualLink?.anchorEn.length).toBeGreaterThan(0);
  });

  it("layanan konsultan Wazuh menaut artikel Wazuh vs Splunk", () => {
    const wazuh = LANDING_PAGES.find((p) => p.slug === "konsultan-wazuh-siem")!;
    expect(wazuh.contextualLink?.href).toBe(
      "/artikel/wazuh-vs-splunk-soc-kecil-indonesia"
    );
    expect(wazuh.contextualLink?.anchorId).toBe(
      "perbandingan Wazuh dan Splunk untuk SOC kecil di Indonesia"
    );
    expect(wazuh.contextualLink?.anchorEn.length).toBeGreaterThan(0);
  });
});

/**
 * Sprint penemuan 22 Des 2026 malam: produk toko yang baru ditemukan
 * Google lewat sitemap (StoryFrame, TautinAja, BioQu) mendapat tautan
 * kontekstual dari artikel klaster jualan, dan halaman konsultan Wazuh
 * menjawab query peluang "contoh dashboard monitoring" secara konkret.
 */
describe("tautan klaster toko + contoh dashboard monitoring", () => {
  it("artikel AI agent menaut tiga produk toko ID dan EN", () => {
    const agent = article("ai-agent-untuk-digital-entrepreneur");
    for (const href of [
      "/toko/storyframe-ai-video-narasi",
      "/toko/tautinaja-platform-toko-online",
      "/toko/bioqu-biolink-toko-online",
    ]) {
      expect(agent.content).toContain(`](${href})`);
      expect(agent.contentEn ?? "").toContain(`](${href})`);
    }
  });

  it("halaman konsultan Wazuh memuat contoh dashboard monitoring", () => {
    const wazuh = LANDING_PAGES.find((p) => p.slug === "konsultan-wazuh-siem")!;
    expect(wazuh.metaDescription).toContain("contoh dashboard monitoring");
    expect(
      wazuh.topics.some((t) => t.descId.includes("Contoh dashboard monitoring"))
    ).toBe(true);
    expect(
      wazuh.faq.some((f) =>
        f.questionId.startsWith("Contoh dashboard monitoring Wazuh")
      )
    ).toBe(true);
  });
});

/**
 * Regresi 23 Des 2026: verifikasi klik live menemukan tautan BioQu dari
 * artikel AI agent mendarat 404 karena slug tujuan tidak ada di katalog.
 * Slug salah itu tidak pernah ada di repo (isi live bisa berasal dari DB
 * admin), jadi penjaganya dibuat umum: setiap tautan /toko/<slug> di isi
 * artikel kode (ID+EN) dan halaman layanan harus menunjuk slug produk
 * yang benar-benar ada di katalog kode.
 */
describe("tautan toko di isi konten menunjuk slug katalog yang ada", () => {
  it("semua /toko/<slug> di artikel dan landing page ada di CODE_PRODUCTS", () => {
    const catalog = new Set(CODE_PRODUCTS.map((p) => p.slug));
    const sources: Array<[string, string]> = [
      ...articles.flatMap((a): Array<[string, string]> => [
        [`artikel ${a.slug} (ID)`, a.content],
        [`artikel ${a.slug} (EN)`, a.contentEn ?? ""],
      ]),
      ...LANDING_PAGES.map(
        (p): [string, string] => [`landing ${p.slug}`, JSON.stringify(p)]
      ),
    ];
    const broken: string[] = [];
    for (const [label, text] of sources) {
      for (const match of text.matchAll(/\]\(\/toko\/([a-z0-9-]+)\)/g)) {
        if (!catalog.has(match[1])) broken.push(`${label} -> /toko/${match[1]}`);
      }
    }
    expect(broken).toEqual([]);
  });
});

describe("tautan halaman prioritas audit 28 Des 2026", () => {
  it("artikel data AI ditaut dari artikel prompt kantor dan dua halaman layanan", () => {
    const target = "/artikel/data-yang-tidak-boleh-dimasukkan-ke-chatgpt-gemini";
    const prompt = article("prompt-engineering-untuk-kerja-kantor");
    expect(prompt.content).toContain(`](${target})`);
    expect(prompt.contentEn ?? "").toContain(`](${target})`);
    for (const slug of ["pelatihan-prompt-engineering", "keamanan-siber-umkm"]) {
      const page = LANDING_PAGES.find((p) => p.slug === slug)!;
      const link = page.contextualLinks?.find((l) => l.href === target);
      expect(link?.anchorId.length).toBeGreaterThan(0);
      expect(link?.anchorEn.length).toBeGreaterThan(0);
    }
  });

  it("artikel RAG ditaut dari layanan integrasi AI dan chatbot WhatsApp", () => {
    const target = "/artikel/kenapa-rag-tetap-salah-jawab-padahal-dokumen-ada";
    for (const slug of ["integrasi-ai", "chatbot-whatsapp-ai"]) {
      const page = LANDING_PAGES.find((p) => p.slug === slug)!;
      expect(page.contextualLinks?.some((l) => l.href === target)).toBe(true);
    }
  });

  it("produk video/suara/foto ditaut kontekstual dari artikel klasternya", () => {
    const video = article("membuat-video-di-chatgpt");
    expect(video.content).toContain("](/toko/storyframe-ai-video-narasi)");
    expect(video.content).toContain("](/toko/voicelab-voice-over-ai)");
    expect(video.contentEn ?? "").toContain("](/toko/storyframe-ai-video-narasi)");
    expect(video.contentEn ?? "").toContain("](/toko/voicelab-voice-over-ai)");
    const gambar = article("membuat-gambar-di-gemini-panduan-teknis-integrasi-api");
    expect(gambar.content).toContain("](/toko/photolab-ai-foto-produk)");
    expect(gambar.contentEn ?? "").toContain("](/toko/photolab-ai-foto-produk)");
  });
});

describe("tautan dua arah artikel MFA backup hak akses (1 Jan 2027)", () => {
  const target = "/artikel/mfa-backup-hak-akses-urutan-keamanan-akun-bisnis";
  it("artikel baru menaut ke artikel UMKM lama, layanan UMKM, audit, dan CTA agency, ID dan EN", () => {
    const source = article("mfa-backup-hak-akses-urutan-keamanan-akun-bisnis");
    for (const href of [
      "/artikel/keamanan-siber-umkm-langkah-pertama",
      "/keamanan-siber-umkm",
      "/audit-keamanan-website",
      "https://agency.sigitadi.id/?layanan=keamanan-siber-umkm",
    ]) {
      expect(source.content).toContain(`](${href})`);
      expect(source.contentEn ?? "").toContain(`](${href})`);
    }
    expect(source.content).toContain("x@sigitadi.id");
    expect(source.content).not.toMatch(/wa\.me|whatsapp\.com\/send/i);
  });
  it("artikel UMKM lama dan layanan keamanan UMKM menaut balik", () => {
    const lama = article("keamanan-siber-umkm-langkah-pertama");
    expect(lama.content).toContain(`](${target})`);
    expect(lama.contentEn ?? "").toContain(`](${target})`);
    const layanan = LANDING_PAGES.find((p) => p.slug === "keamanan-siber-umkm")!;
    expect(layanan.contextualLinks?.map((l) => l.href)).toContain(target);
  });
});
