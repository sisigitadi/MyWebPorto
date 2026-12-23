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
  it("memuat sebelas bidang dengan konten bilingual lengkap", () => {
    expect(LANDING_PAGES.map((p) => p.path)).toEqual([
      "/audit-keamanan-website",
      "/ai-trainer",
      "/integrasi-ai",
      "/pembuatan-web-app",
      "/pembuatan-website",
      "/konsultan-wazuh-siem",
      "/pelatihan-prompt-engineering",
      "/chatbot-whatsapp-ai",
      "/keamanan-siber-umkm",
      "/otomasi-workflow-ai",
      "/jasa-evaluasi-llm",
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
    expect(SERVICE_LINKS).toHaveLength(12);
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

describe("SEO/GEO halaman layanan", () => {
  it("intro gabungan anti-templat, proses, tautan terkait, FAQ diperluas", async () => {
    const { serviceForArticle } = await import("@/lib/landing-pages");
    for (const page of LANDING_PAGES) {
      // Satu paragraf pembuka gabungan (anti-templat): tanpa blok jawaban dobel.
      expect(page.introId).not.toContain("Sigit Adi Irianto");
      expect(page.introEn).not.toContain("Sigit Adi Irianto");
      expect(page.introId).not.toMatch(/Bukti (pengalaman|kemampuan|resmi) saya:/);
      expect(page.introEn).not.toMatch(/^(I am|I provide)\b/);
      // Intro dipangkas (kotak ringkasan memuat sisanya): tetap substansial,
      // tidak lagi mengulang bukti/proses yang ada di kotak.
      expect(page.introId.length).toBeGreaterThan(200);
      expect(page.introEn.length).toBeGreaterThan(200);
      expect(page.introId.length).toBeLessThan(420);
      expect(page.introEn.length).toBeLessThan(460);
      expect(page.process?.length).toBe(3);
      expect(page.related?.length).toBeGreaterThanOrEqual(3);
      expect(page.faq.length).toBeGreaterThanOrEqual(6);
      for (const rel of page.related ?? []) expect(rel.href.startsWith("/")).toBe(true);
    }
    expect(serviceForArticle("linux-server-hardening-untuk-developer")?.href).toBe("/audit-keamanan-website");
    expect(serviceForArticle("membuat-gambar-di-gemini-panduan-teknis-integrasi-api")?.href).toBe("/integrasi-ai");
    expect(serviceForArticle("arsitektur-retro-os-nextjs-15")?.href).toBe("/pembuatan-web-app");
    expect(serviceForArticle("monitoring-wazuh-siem-untuk-server")?.href).toBe("/konsultan-wazuh-siem");
    expect(serviceForArticle("pelatihan-prompt-engineering-karyawan")?.href).toBe("/pelatihan-prompt-engineering");
    expect(serviceForArticle("chatbot-whatsapp-untuk-umkm")?.href).toBe("/chatbot-whatsapp-ai");
    expect(serviceForArticle("keamanan-siber-untuk-umkm")?.href).toBe("/keamanan-siber-umkm");
    expect(serviceForArticle("otomasi-workflow-ai-untuk-tim")?.href).toBe("/otomasi-workflow-ai");
    expect(serviceForArticle("evaluasi-llm-dan-rlhf-bahasa-indonesia")?.href).toBe("/jasa-evaluasi-llm");
    expect(serviceForArticle("topik-lain")).toBeNull();
    const { agencyUrlForService, inviteLabelForService, servicesForProject } = await import("@/lib/landing-pages");
    expect(agencyUrlForService("narasumber")).toBe("https://agency.sigitadi.id/?layanan=narasumber");
    expect(inviteLabelForService("narasumber", false)).toBe("Undang sebagai Narasumber");
    expect(servicesForProject("promptmatrix-2-0")[0].href).toBe("/pelatihan-prompt-engineering");
    expect(servicesForProject("sentinel-soc")[0].href).toBe("/konsultan-wazuh-siem");
    expect(servicesForProject("glosarium-ai-ml-data")[0].href).toBe("/jasa-evaluasi-llm");
    expect(servicesForProject("ctf-judge")[0].href).toBe("/audit-keamanan-website");
    expect(servicesForProject("aryamarket")[0].href).toBe("/pembuatan-web-app");
    expect(servicesForProject("aryamarket")[1].href).toBe("/pembuatan-website");
    // AryaMarket juga masuk halaman layanan sebagai contoh terkait.
    for (const slug of ["pembuatan-web-app", "pembuatan-website"]) {
      expect((getLandingPage(slug).related ?? []).map((r) => r.href)).toContain("/proyek/aryamarket");
    }
    expect(servicesForProject("a-r-y-a")[0].href).toBe("/konsultan-wazuh-siem");
    expect(servicesForProject("proyek-baru")[0].href).toBe("/pembuatan-web-app");
  });
});

describe("navigasi kembali halaman layanan", () => {
  it("semua detail memakai DetailBackNav dua tombol (Desktop OS + Semua X)", async () => {
    const { readFileSync, existsSync } = await import("node:fs");
    const read = (p: string) => readFileSync(p, "utf8");
    // Satu komponen navigasi kembali; salinan lama tidak boleh hidup lagi.
    const nav = read("src/components/public/detail-back-nav.tsx");
    expect(nav).toContain('href="/"');
    expect(nav).toContain("Kembali ke Desktop OS");
    expect(nav).toContain("Back to Desktop OS");
    expect(nav).toContain("sticky top-0 z-20");
    expect(nav).toContain("min-h-[44px] md:min-h-[36px]");
    expect(existsSync("src/components/public/back-to-desktop.tsx")).toBe(false);
    // Layanan + narasumber: tombol kedua ke semua layanan (anchor, tanpa hub).
    for (const f of [
      "src/components/public/landing-page-content.tsx",
      "src/components/public/narasumber-content.tsx",
    ]) {
      const src = read(f);
      expect(src, f).toContain("<DetailBackNav");
      expect(src, f).toContain('backHref="/#layanan"');
      expect(src, f).toContain("Kembali ke Semua Layanan");
      expect(src, f).toContain("Back to All Services");
    }
    // Detail lain: target katalog, bukan anchor beranda.
    expect(read("src/components/public/project-detail-content.tsx")).toContain('backHref="/proyek"');
    expect(read("src/components/public/article-detail-content.tsx")).toContain('backHref="/artikel"');
    expect(read("src/components/public/product-detail-content.tsx")).toContain('backHref="/toko"');
    expect(read("src/app/(public)/order/[invoice]/page.tsx")).toContain('backHref="/toko"');
    // Label menyimpang dilarang (docs/UI_UX_RULES.md §1).
    const translations = read("src/lib/translations.ts");
    expect(translations).toContain('article_detail_back_articles: "Kembali ke Semua Artikel"');
    expect(translations).not.toContain("Daftar Artikel");
    expect(read("src/components/public/projects-catalog-content.tsx")).not.toContain("Kembali ke Menu Desktop");
    expect(read("src/components/public/products-catalog-content.tsx")).not.toContain('"Kembali ke Desktop"');
    // Aturan tegas + laporan audit ada di repo dan dirujuk DESIGN/AGENTS.
    expect(read("docs/UI_UX_RULES.md")).toContain("DetailBackNav");
    expect(read("DESIGN.md")).toContain("docs/UI_UX_RULES.md");
    expect(read("AGENTS.md")).toContain("docs/UI_UX_RULES.md");
    // Halaman sistem 404/error bergaya OS dengan jalan pulang 44px.
    expect(read("src/app/not-found.tsx")).toContain("Kembali ke Desktop OS");
    expect(read("src/app/error.tsx")).toContain("Kembali ke Desktop OS");
    // Detail sertifikat (dialog) memakai nav yang sama, menutup dialog.
    const certSection = read("src/components/public/certificates-section.tsx");
    expect(certSection).toContain('variant="dialog"');
    expect(certSection).toContain("certs_detail_back_all");
    expect(certSection).toContain("setSelectedCert(null)");
    // Layout sertifikat = pola kartu proyek: media 16/10, grid 2/3 kolom,
    // dialog ringkas dengan header nav di luar area scroll (bukan sticky
    // melayang yang menutupi teks di bawahnya).
    expect(certSection).toContain("aspect-[16/10]");
    expect(certSection).toContain("grid-cols-1 sm:grid-cols-2 lg:grid-cols-3");
    expect(certSection).toContain("max-w-xl sm:max-w-xl max-h-[90dvh]");
    expect(certSection).toContain("max-h-[36dvh] sm:max-h-[40dvh]");
    expect(certSection).not.toContain("max-w-2xl sm:max-w-2xl");
    expect(certSection).not.toContain("92dvh");
    expect(certSection).toContain("min-h-0 overflow-y-auto");
    expect(certSection).not.toContain("sticky top-0");
    expect(certSection).not.toContain("aspect-[4/3]");
    expect(certSection).not.toContain("max-w-3xl");
    // Konsistensi lintas bagian: ritme section beranda, judul katalog,
    // target sentuh address bar/nav detail, wrapper detail seragam.
    for (const f of [
      "src/components/public/featured-projects-section.tsx",
      "src/components/public/services-section.tsx",
      "src/components/public/articles-section.tsx",
      "src/components/public/testimonials-section.tsx",
      "src/components/public/products-section.tsx",
      "src/components/public/contact-section.tsx",
      "src/components/public/certificates-section.tsx",
    ]) {
      expect(read(f), f).toContain('"py-8 md:py-14"');
    }
    for (const f of [
      "src/components/public/projects-catalog-content.tsx",
      "src/components/public/articles-catalog-content.tsx",
      "src/components/public/products-catalog-content.tsx",
    ]) {
      const src = read(f);
      expect(src, f).toContain("text-2xl sm:text-3xl md:text-4xl font-extrabold font-display");
      expect(src, f).toContain("min-h-[44px] sm:min-h-[32px]");
    }
    expect(read("src/components/public/product-detail-content.tsx")).not.toContain("vt-btn-chrome h-8");
    expect(read("src/components/public/project-detail-content.tsx")).toContain("py-4 sm:py-8 md:py-14");
    expect(read("src/components/public/article-detail-content.tsx")).toContain("py-4 sm:py-8 md:py-14");
    // Sisa bagian/komponen: tombol Bagikan 44px di HP (semua header section
    // + nav detail), header kontak/layanan/testimoni seragam, kartu artikel/
    // toko/sertifikat sejajar pola kartu lain, chip/filter/toggle 44px.
    const share = read("src/components/public/share-button.tsx");
    expect(share).toContain("min-h-[44px] sm:min-h-[32px]");
    expect(share).toContain("min-h-[44px] min-w-[44px] sm:min-h-[36px]");
    expect(read("src/components/public/services-section.tsx")).toContain('compact ? "mb-3 sm:mb-4" : "mb-8"');
    const contact = read("src/components/public/contact-section.tsx");
    expect(contact).toContain('compact ? "mb-3 sm:mb-4" : "mb-8"');
    expect(contact).toContain("h-11 sm:h-9");
    expect(read("src/components/public/testimonials-section.tsx")).toContain("text-base sm:text-lg font-bold");
    expect(read("src/components/public/articles-section.tsx")).toContain("p-3 sm:p-4 flex-1");
    expect(read("src/components/public/products-section.tsx")).toContain("space-y-4 p-3 sm:p-4");
    expect(read("src/components/public/certificates-section.tsx")).toContain("text-base sm:text-lg font-bold font-heading");
    expect(read("src/components/public/hero-section.tsx")).toContain("text-xl xs:text-2xl sm:text-4xl");
    expect(read("src/app/offline/page.tsx")).toContain("min-h-[44px]");
    // Audit chrome/modal/admin: h1 katalog sertifikat, judul layanan,
    // menubar/taskbar/modal 44px, judul dialog font-heading, admin satu h1.
    expect(read("src/components/public/certificates-section.tsx")).toContain("standalone ? (");
    expect(read("src/components/public/landing-page-content.tsx")).toContain("font-extrabold font-display tracking-tight");
    expect(read("src/components/public/os/os-menubar.tsx")).toContain("h-11 sm:h-12 md:h-14");
    expect(read("src/components/public/product-share-modal.tsx")).toContain("font-heading font-bold text-sm sm:text-base");
    expect(read("src/components/admin/admin-header.tsx")).not.toContain("<h1");
    expect(read("src/app/(public)/order/[invoice]/page.tsx")).toContain("py-4 sm:py-8 md:py-14");
    // Header ringkas: tanpa nama+gelar (sudah ada di hero), status ONLINE
    // teks di desktop dan ikon titik saja di HP; taskbar bawah sama.
    const menubar = read("src/components/public/os/os-menubar.tsx");
    expect(menubar).not.toContain("profile.name");
    expect(menubar).toContain("hidden sm:inline");
    expect(menubar).toContain('aria-label="Online"');
    expect(read("src/components/public/os/os-desktop-manager.tsx")).not.toContain("hidden xs:inline text-[#065f46]");
  });
});

describe("CTA Agency & Profil aksesibel", () => {
  it("target sentuh >=44px, fokus terlihat, Agency pink menonjol", async () => {
    const { readFileSync } = await import("node:fs");
    const read = (p: string) => readFileSync(p, "utf8");
    const css = read("src/app/globals.css");
    expect(css).toContain(".vt-btn:focus-visible");
    expect(css).toContain("outline: 3px solid var(--vt-ink)");
    for (const f of [
      "src/components/public/landing-page-content.tsx",
      "src/components/public/narasumber-content.tsx",
      "src/components/public/project-detail-content.tsx",
      "src/components/public/article-detail-content.tsx",
      "src/components/public/detail-back-nav.tsx",
    ]) {
      const src = read(f);
      if (!f.endsWith("detail-back-nav.tsx")) expect(src, f).toContain("vt-btn-pink");
      expect(src, f).toContain("min-h-[44px]");
      expect(src, f).not.toMatch(/vt-btn[^"]*\bh-[89]\b/);
      expect(src, f).not.toMatch(/vt-btn[^"]*\bh-10\b/);
    }
    expect(read("src/components/public/landing-page-content.tsx")).toContain("Kembali ke Profil");
    expect(read("src/components/public/narasumber-content.tsx")).toContain("Undang sebagai Narasumber");
    expect(read("src/components/public/article-detail-content.tsx")).toContain("Kembali ke Profil");
  });
});

describe("CTA 17 artikel lama", () => {
  it("slug eksplisit menang atas tag; Tips Freelance sengaja tanpa CTA layanan", async () => {
    const { serviceForArticle } = await import("@/lib/landing-pages");
    const expected: Record<string, string | null> = {
      "panduan-ssh-untuk-mengamankan-akses-server": "/audit-keamanan-website",
      "anatomi-malware-worm-replikasi-dan-mitigasi": "/audit-keamanan-website",
      "arsitektur-retro-os-nextjs-15": "/pembuatan-web-app",
      "membuat-video-di-chatgpt": "/integrasi-ai",
      "membuat-gambar-di-gemini-panduan-teknis-integrasi-api": "/integrasi-ai",
      "anatomi-serangan-siber-web-dan-mitigasi": "/audit-keamanan-website",
      "optimasi-server-actions-drizzle-orm": "/pembuatan-web-app",
      "tips-freelance-developer-pemula": null,
      "membangun-dashboard-halaqah-digitalisasi-presensi-santri-dan-evaluasi-kurikulum-taklim": "/otomasi-workflow-ai",
      "studi-kasus-pojok-baca-digital-nextjs-postgresql": "/pembuatan-web-app",
      "studi-kasus-mading-online-sekolah-cms-editorial": "/pembuatan-web-app",
      "studi-kasus-sistem-kasir-umkm-offline-first": "/pembuatan-web-app",
      "integrasi-ai-generatif-aman-untuk-aplikasi-bisnis": "/integrasi-ai",
      "dasar-cybersecurity-untuk-aplikasi-web-modern": "/audit-keamanan-website",
      "linux-server-hardening-untuk-developer": "/audit-keamanan-website",
      "windows-security-hardening-untuk-workstation-dan-server": "/audit-keamanan-website",
      "macos-security-privacy-untuk-developer": "/audit-keamanan-website",
    };
    expect(Object.keys(expected)).toHaveLength(17);
    for (const [slug, href] of Object.entries(expected)) {
      // Tag keamanan generik tidak boleh membajak CTA artikel non-audit.
      expect(serviceForArticle(slug, ["Cybersecurity", "keamanan"])?.href ?? null, slug).toBe(href);
    }
    // Aturan generik terurut: integrasi/web-app sebelum keamanan generik.
    expect(serviceForArticle("integrasi-gemini-aman", ["security"])?.href).toBe("/integrasi-ai");
    expect(serviceForArticle("mading-sekolah", ["keamanan"])?.href).toBe("/pembuatan-web-app");
    expect(serviceForArticle("dashboard-presensi", ["prompt"])?.href).toBe("/pembuatan-web-app");
  });
});

describe("kotak ringkasan layanan", () => {
  it("12 halaman punya lima baris ID+EN, tautan kontekstual, tanpa klaim angka di badan", async () => {
    const { SERVICE_SUMMARIES } = await import("@/lib/service-summary");
    const { readFileSync } = await import("node:fs");
    const read = (f: string) => readFileSync(f, "utf8");
    expect(Object.keys(SERVICE_SUMMARIES)).toHaveLength(12);
    for (const page of LANDING_PAGES) {
      const sum = page.summary;
      expect(sum, page.slug).toBeDefined();
      for (const v of Object.values(sum!)) {
        expect(v.length, page.slug).toBeGreaterThan(30);
        expect(v).not.toContain("6285117616631");
        expect(v).not.toContain("wa.me");
      }
      // Proses singkat di kotak = tiga langkah proses halaman (anti-duplikasi data).
      expect(sum!.processId.split("→")).toHaveLength(3);
      // Semua landing kini punya tautan kontekstual badan internal.
      expect(page.contextualLink?.href.startsWith("/"), page.slug).toBe(true);
      expect(page.contextualLink?.anchorId.length).toBeGreaterThan(10);
      expect(page.contextualLink?.anchorEn.length).toBeGreaterThan(10);
      // Klaim angka pasangan prompt-respons dilembutkan di semua permukaan:
      // badan/intro/bukti dan meta/og/llms (keputusan pemilik 23 Des 2026).
      expect(page.introId).not.toMatch(/1\.000\+/);
      expect(page.introEn).not.toMatch(/1,000\+/);
      expect(JSON.stringify(page.proof)).not.toMatch(/1[.,]000\+/);
      expect(JSON.stringify(sum)).not.toMatch(/1[.,]000\+/);
      expect(page.metaDescription).not.toMatch(/1[.,]000\+/);
      expect(page.ogSubtitle).not.toMatch(/1[.,]000\+/);
      expect(page.llmsLine).not.toMatch(/1[.,]000\+/);
    }
    expect(getLandingPage("chatbot-whatsapp-ai").contextualLink?.href).toBe(
      "/artikel/chatbot-whatsapp-ai-untuk-umkm-cara-kerja-batasan"
    );
    // Pembeda AI Trainer (profil orangnya) vs Jasa Evaluasi LLM (pengerjaan).
    expect(getLandingPage("ai-trainer").summary?.deliverableId).toContain("profil");
    expect(getLandingPage("ai-trainer").summary?.deliverableId).toContain("Jasa Evaluasi LLM");
    expect(getLandingPage("jasa-evaluasi-llm").summary?.deliverableId).toContain("pengerjaannya");
    expect(getLandingPage("jasa-evaluasi-llm").summary?.deliverableId).toContain("AI Trainer");
    // Narasumber memakai kotak yang sama; komponen bersama, label lima baris.
    expect(SERVICE_SUMMARIES.narasumber.limitsId).toContain("Jakarta/Tangerang");
    const box = read("src/components/public/service-summary-box.tsx");
    for (const label of ["Masalah", "Yang Anda terima", "Proses singkat", "Bukti", "Batasan", "Problem", "What you receive", "Short process", "Proof", "Limits"]) {
      expect(box).toContain(label);
    }
    expect(read("src/components/public/landing-page-content.tsx")).toContain("<ServiceSummaryBox");
    expect(read("src/components/public/narasumber-content.tsx")).toContain("<ServiceSummaryBox");
    // Badan narasumber juga tanpa klaim angka.
    expect(read("src/lib/narasumber-content.ts")).not.toMatch(/1[.,]000\+/);
    // llms.txt dan kartu pengalaman beranda juga bersih dari klaim angka itu.
    expect(read("src/lib/seo.ts")).not.toMatch(/1[.,]000\+ pasangan/);
    expect(read("src/lib/profile-cards-meta.ts")).not.toMatch(/1\.000\+ pasangan prompt-respons: faktualitas/);
    // Nilai lama dari DB/admin ikut dilembutkan saat dinormalisasi.
    const { sanitizeProfileCards } = await import("@/lib/profile-cards-meta");
    const cleaned = sanitizeProfileCards({ careerTimeline: [{ id: "x", period: "Jun 2024", role: "AI Trainer", company: "Freelance", description: "Evaluasi 1.000+ pasangan prompt-respons: faktualitas.", descriptionEn: "Evaluated 1,000+ prompt-response pairs for factuality.", badges: [] }] });
    expect(cleaned.careerTimeline[0].description).toBe("Evaluasi pasangan prompt-respons sejak Juni 2024: faktualitas.");
    expect(cleaned.careerTimeline[0].descriptionEn).toBe("Evaluating prompt-response pairs since June 2024 for factuality.");
    const { buildLlmsTxt } = await import("@/lib/seo");
    const llms = buildLlmsTxt({ baseUrl: "https://sigitadi.id", profile: { name: "Sigit", headline: "AI", bio: "Bio", skills: [] }, services: [], projects: [], articles: [], experience: [{ role: "AI Trainer", company: "Freelance", period: "Jun 2024", description: "Evaluasi 1.000+ pasangan prompt-respons: faktualitas." }] });
    expect(llms).not.toMatch(/1\.000\+/);
    expect(llms).toContain("Evaluasi pasangan prompt-respons sejak Juni 2024");
  });
});
