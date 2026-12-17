import { describe, expect, it } from "vitest";
import { alignHomepageServices } from "@/lib/service-taxonomy";
import { DUMMY_SERVICES, type ServiceData } from "@/lib/dummy-data";
import {
  alignCollaborationTypes,
  DEFAULT_PROFILE_CARDS,
  sanitizeProfileCards,
} from "@/lib/profile-cards-meta";

const svc = (id: string, order: number, title: string): ServiceData => ({
  id,
  order,
  title,
  description: "deskripsi",
  published: true,
});

// Daftar persis yang terlihat di beranda sebelum penyelarasan (data DB/admin).
const LIVE_OLD: ServiceData[] = [
  svc("a", 1, "Pembuatan Website Profesional"),
  svc("b", 2, "Pengembangan SaaS Kustom"),
  svc("c", 3, "AI Integration"),
  svc("d", 4, "Cybersecurity Audit"),
  svc("e", 5, "Optimasi Kinerja & SEO"),
  svc("f", 6, "UI/UX Design"),
];

describe("alignHomepageServices", () => {
  it("memecah entri gabungan jadi Website dan Aplikasi Web terpisah", () => {
    const out = alignHomepageServices(LIVE_OLD);
    expect(out.map((s) => s.title)).toEqual([
      "Pembuatan Website",
      "Pembuatan Aplikasi Web",
      "AI Integration",
      "Cybersecurity Audit",
      "Optimasi Kinerja & SEO",
      "UI/UX Design",
    ]);
    expect(out[0].href).toBe("/pembuatan-website");
    expect(out[0].description).toMatch(/company profile.*landing page.*portofolio.*toko online/i);
    expect(out[1].href).toBe("/pembuatan-web-app");
    expect(out[1].description).toMatch(/login[\s\S]*data[\s\S]*dashboard/i);
    // SaaS dilipat ke Aplikasi Web, bukan entri terpisah.
    expect(out[1].description).toMatch(/SaaS kustom/i);
    expect(out.some((s) => /saas kustom$/i.test(s.title))).toBe(false);
    expect(out.map((s) => s.order)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("idempoten pada daftar yang sudah selaras", () => {
    const once = alignHomepageServices(LIVE_OLD);
    const twice = alignHomepageServices(once);
    expect(twice.map((s) => s.title)).toEqual(once.map((s) => s.title));
    expect(twice.map((s) => s.href)).toEqual(once.map((s) => s.href));
  });

  it("default DUMMY_SERVICES sudah terpisah website vs aplikasi", () => {
    const titles = DUMMY_SERVICES.map((s) => s.title);
    expect(titles).toContain("Pembuatan Website");
    expect(titles).toContain("Pembuatan Aplikasi Web");
    expect(titles.join(" ")).not.toMatch(/Website Profesional/);
  });
});

describe("alignCollaborationTypes (Bidang Kerja Sama)", () => {
  it("memecah Development Web, Apps & SaaS jadi dua bidang terpisah", () => {
    const out = alignCollaborationTypes([
      { title: "Development Web, Apps & SaaS" },
      { title: "Integrasi AI, Bot Otomasi & Sistem WhatsApp" },
      { title: "Audit & Konsultasi Keamanan Siber" },
      { title: "Perbaikan Performa, SEO & Aksesibilitas" },
    ]);
    expect(out.map((c) => c.title)).toEqual([
      "Pembuatan Website Profil, Landing Page & Toko Online",
      "Pembuatan Aplikasi Web, Paket MVP s.d. Lengkap",
      "Integrasi AI, Bot Otomasi & Sistem WhatsApp",
      "Audit Keamanan Web, Hardening & Konsultasi SIEM",
      "Perbaikan Performa, SEO & Aksesibilitas Web",
    ]);
  });

  it("sanitize data DB lama menghasilkan bidang yang selaras", () => {
    const stored = JSON.parse(JSON.stringify(DEFAULT_PROFILE_CARDS));
    stored.workPreferences.collaborationTypes = [
      { title: "Development Web, Apps & SaaS", titleEn: "Web, Apps & SaaS Development" },
      { title: "Integrasi AI, Bot Otomasi & Sistem WhatsApp" },
    ];
    const out = sanitizeProfileCards(stored);
    const titles = out.workPreferences.collaborationTypes.map((c) => c.title);
    expect(titles[0]).toMatch(/^Pembuatan Website/);
    expect(titles[1]).toMatch(/^Pembuatan Aplikasi Web/);
    expect(titles.join(" ")).not.toMatch(/Development Web, Apps/);
    // Koreksi Sigit 17 Des 2026 — nama layanan tidak mengunci teknologi:
    // judul lama ber-Next.js dari
    // DB/admin dinormalkan ke label generik.
    const legacy = alignCollaborationTypes([
      { title: "Pembuatan Aplikasi Web (Next.js & TypeScript), Paket MVP s.d. Lengkap" },
    ]);
    expect(legacy[0].title).toBe("Pembuatan Aplikasi Web, Paket MVP s.d. Lengkap");
    expect(legacy[0].title).not.toMatch(/Next\.js/);
  });
});
