import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

// Regresi 17 Des 2026: label panjang ("Minta Penawaran Aplikasi Web",
// "Jasa Pembuatan Aplikasi Web") keluar dari kotak tombol karena
// pola Button bersama memakai whitespace-nowrap + tinggi tetap h-10.
describe("teks tombol tidak keluar kotak", () => {
  it("Button bersama membungkus teks dan tingginya menyesuaikan isi", () => {
    const src = read("src/components/ui/button.tsx");
    expect(src).not.toContain("whitespace-nowrap");
    expect(src).not.toMatch(/"h-(8|10|12) /);
    expect(src).toContain("min-h-10");
    expect(src).toContain("[overflow-wrap:anywhere]");
  });

  it("TabsTrigger membungkus teks, TabsList boleh wrap", () => {
    const src = read("src/components/ui/tabs.tsx");
    expect(src).not.toContain("whitespace-nowrap");
    expect(src).toContain("flex-wrap");
  });

  it("anak span vt-btn bisa menyusut, ikon tidak menyusut", () => {
    const css = read("src/app/globals.css");
    expect(css).toContain(".vt-btn > span");
    expect(css).toContain(".vt-btn > svg");
  });

  // Regresi lanjutan 17 Des 2026: kartu terkait memotong judul/deskripsi
  // dengan truncate/line-clamp sehingga tampil titik-titik. Judul dan
  // deskripsi harus membungkus utuh di dalam kartu.
  it("kartu proyek/artikel terkait tampil utuh, tidak dipotong titik-titik", () => {
    const src = read("src/components/public/project-detail-content.tsx");
    expect(src).not.toContain("truncate");
    expect(src).not.toContain("line-clamp");
    expect(src).toContain("[overflow-wrap:anywhere]");
  });

  // Regresi 20 Des 2026: label CTA hero "PORTOFOLIO" patah tengah kata
  // ke baris bawah di jendela profil sempit karena overflow-wrap:anywhere
  // global + flex-basis 45%. Label CTA pendek dikunci satu baris;
  // tombolnya yang membesar/pindah baris.
  it("label CTA hero satu baris, tidak patah tengah kata", () => {
    const hero = read("src/components/public/hero-section.tsx");
    for (const key of [
      "hero_cta_request_project",
      "hero_cta_portfolio",
      "hero_cta_contact",
    ]) {
      expect(hero).toContain(
        `<span className="vt-btn-label-single-line">{t.${key}}</span>`
      );
    }
    const css = read("src/app/globals.css");
    expect(css).toContain(".vt-btn > span.vt-btn-label-single-line");
    expect(css).toMatch(
      /\.vt-btn > span\.vt-btn-label-single-line \{[^}]*white-space: nowrap;[^}]*overflow-wrap: normal;/
    );
  });

  it("tombol sertifikat dan label ikon desktop tidak nowrap", () => {
    expect(read("src/components/public/certificates-section.tsx")).not.toContain(
      "whitespace-nowrap"
    );
    expect(
      read("src/components/public/os/os-desktop-manager.tsx")
    ).not.toContain("vt-icon-label font-mono text-[9px] xl:text-[10px] font-bold text-white tracking-normal whitespace-nowrap");
  });
});
