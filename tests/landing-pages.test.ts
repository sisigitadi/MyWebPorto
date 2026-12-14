import { describe, it, expect } from "vitest";
import { LANDING_PAGES, SERVICE_LINKS, getLandingPage, serviceForArticle } from "@/lib/landing-pages";

describe("landing pages layanan keyword", () => {
  it("memuat halaman topik baru dengan bukti terverifikasi", () => {
    for (const slug of ["konsultan-wazuh-siem", "pelatihan-prompt-engineering", "chatbot-whatsapp-ai"]) {
      const page = getLandingPage(slug);
      expect(page.path).toBe(`/${slug}`);
      expect(page.answerId).toContain("Sigit Adi Irianto");
      expect(page.process).toHaveLength(3);
      expect(page.faq.length).toBeGreaterThanOrEqual(6);
      expect(page.related?.length).toBeGreaterThanOrEqual(3);
      expect(page.proof.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("semua halaman: slug unik, kontak email saja, tanpa nomor WhatsApp", () => {
    const slugs = LANDING_PAGES.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    const all = JSON.stringify(LANDING_PAGES);
    expect(all).not.toMatch(/wa\.me|6285117616631/);
    expect(all).toContain("x@sigitadi.id");
  });

  it("tautan silang layanan mencakup semua halaman", () => {
    const hrefs = SERVICE_LINKS.map((l) => l.href);
    for (const page of LANDING_PAGES) expect(hrefs).toContain(page.path);
    expect(hrefs).toContain("/narasumber");
  });

  it("artikel diarahkan ke layanan topik yang tepat", () => {
    expect(serviceForArticle("monitoring-wazuh-siem-untuk-server")?.href).toBe("/konsultan-wazuh-siem");
    expect(serviceForArticle("pelatihan-prompt-engineering-karyawan")?.href).toBe("/pelatihan-prompt-engineering");
    expect(serviceForArticle("chatbot-whatsapp-untuk-umkm")?.href).toBe("/chatbot-whatsapp-ai");
    expect(serviceForArticle("panduan-ssh-untuk-mengamankan-akses-server")?.href).toBe("/audit-keamanan-website");
  });
});
