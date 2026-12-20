import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(p, "utf8");

/** Rasio kontras WCAG antara dua warna hex. */
function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const rgb = [0, 2, 4].map((i) => parseInt(hex.slice(1 + i, 3 + i), 16) / 255);
    const lin = rgb.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// Latar tema terang retro90s (globals.css) dan kertas tema gelap.
const PAPER = "#f3f2ee";
const CHROME = "#cfcdc8";
const DARK_PAPER = "#16161d";

/**
 * Kontras teks aksen terang 20 Des 2026: badge "KUMPULAN ARTIKEL" /
 * "ARTICLE LOG" di homepage memakai kuning --vt-amber #ffd400 di atas
 * kertas terang (1,28:1, tidak terbaca), sedangkan katalog /artikel
 * sudah amber tua #7a5f00 (5,41:1). Pola yang dikunci: aksen gelap di
 * tema terang, aksen terang hanya lewat dark: di latar gelap.
 */
describe("kontras teks aksen di latar terang", () => {
  it("badge artikel homepage sama dengan katalog: amber tua, kuning hanya dark:", () => {
    for (const file of [
      "src/components/public/articles-section.tsx",
      "src/components/public/articles-catalog-content.tsx",
    ]) {
      const src = read(file);
      expect(src, file).toContain(
        "font-pixel text-xs text-[#7a5f00] dark:text-[var(--vt-amber)]"
      );
      expect(src, file).not.toContain("font-pixel text-xs text-[var(--vt-amber)]");
    }
    expect(contrast("#7a5f00", PAPER)).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#ffd400", DARK_PAPER)).toBeGreaterThanOrEqual(4.5);
  });

  it("glyph + tombol muat-lagi terbaca di atas chrome terang", () => {
    const articles = read("src/components/public/articles-section.tsx");
    expect(articles).toContain("text-[#665200] dark:text-[var(--vt-amber)] font-extrabold");
    expect(contrast("#665200", CHROME)).toBeGreaterThanOrEqual(4.5);

    const products = read("src/components/public/products-section.tsx");
    expect(products).toContain("text-[#a4135c] dark:text-[var(--vt-pink)] font-extrabold");
    expect(contrast("#a4135c", CHROME)).toBeGreaterThanOrEqual(4.5);
  });

  it("tautan cyan kecil keranjang memakai cyan tua di tema terang", () => {
    const cart = read("src/components/public/cart-dialog.tsx");
    expect(cart).toContain("text-[#155e75] dark:text-[var(--vt-cyan)]");
    expect(cart).toContain("hover:text-[#155e75] dark:hover:text-[var(--vt-cyan)]");
    expect(cart).not.toContain("font-bold text-[var(--vt-cyan)]");
    expect(contrast("#155e75", PAPER)).toBeGreaterThanOrEqual(4.5);
  });

  it("bintang rating testimoni amber tua di kartu terang, kuning di gelap", () => {
    const testi = read("src/components/public/testimonials-section.tsx");
    expect(testi).toContain("text-[#b45309] dark:text-[#ffd400]");
    expect(testi).toContain("fill-[#b45309] dark:fill-[#ffd400]");
    // Grafis bermakna (rating): minimal 3:1 terhadap kertas.
    expect(contrast("#b45309", PAPER)).toBeGreaterThanOrEqual(3);
  });

  it("subteks stempel lunas invoice emerald-700, bukan 600", () => {
    const invoice = read("src/components/public/printable-invoice.tsx");
    expect(invoice).toContain("text-emerald-700 font-sans font-bold text-[9px]");
    expect(invoice).not.toContain("text-emerald-600 font-sans");
    expect(contrast("#047857", "#ffffff")).toBeGreaterThanOrEqual(4.5);
  });
});
