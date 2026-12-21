import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CODE_PRODUCTS } from "@/lib/code-products";
import { priceLabelFor, splitPriceLabel } from "@/lib/price-label";

const read = (p: string) => readFileSync(p, "utf8");

/**
 * Laporan Sigit 20 Des 2026: di homepage #toko harga + "one-time
 * payment" digabung dalam badge truncate sehingga terpotong, sedangkan
 * di katalog /toko keterangan periodenya hilang sama sekali. Satu pola
 * di semua permukaan: angka harga utuh satu baris, periode baris kecil
 * terpisah di bawahnya, persis dari data produk.
 */
describe("splitPriceLabel", () => {
  it("memisahkan angka dan periode ID/EN persis dari label data", () => {
    expect(splitPriceLabel("Rp97.000 sekali bayar")).toEqual({
      amount: "Rp97.000",
      period: "sekali bayar",
    });
    expect(splitPriceLabel("Rp6,000,000 one-time payment")).toEqual({
      amount: "Rp6,000,000",
      period: "one-time payment",
    });
    expect(splitPriceLabel("Rp150.000/bulan")).toEqual({
      amount: "Rp150.000",
      period: "/bulan",
    });
  });

  it("label tanpa periode tidak dikarang periodenya", () => {
    expect(splitPriceLabel("Gratis / Diskusi")).toEqual({
      amount: "Gratis / Diskusi",
      period: null,
    });
    expect(splitPriceLabel("Rp75.000")).toEqual({
      amount: "Rp75.000",
      period: null,
    });
  });

  it("semua produk kode live punya periode terpisah di dua bahasa", () => {
    for (const p of CODE_PRODUCTS) {
      const id = splitPriceLabel(priceLabelFor(p, false, ""));
      const en = splitPriceLabel(priceLabelFor(p, true, ""));
      expect(id.amount, p.slug ?? p.id).toMatch(/^Rp[\d.]+$/);
      expect(["sekali bayar", "per tahun"], p.slug ?? p.id).toContain(id.period);
      expect(en.amount, p.slug ?? p.id).toMatch(/^Rp[\d,]+$/);
      expect(en.period, p.slug ?? p.id).toBe(
        id.period === "per tahun" ? "per year" : "one-time payment",
      );
    }
  });
});

describe("pola harga konsisten semua permukaan toko", () => {
  const surfaces: Array<[string, number]> = [
    // homepage #toko: list + badge grid
    ["src/components/public/products-section.tsx", 2],
    // katalog /toko: list + grid
    ["src/components/public/products-catalog-content.tsx", 2],
    // detail: badge harga + produk terkait + dock mobile
    ["src/components/public/product-detail-content.tsx", 3],
    // modal bagikan
    ["src/components/public/product-share-modal.tsx", 1],
  ];

  it("semua permukaan memakai PriceStack", () => {
    for (const [file, min] of surfaces) {
      const src = read(file);
      expect(src, file).toContain("price-stack");
      expect(src.split("<PriceStack").length - 1, file).toBeGreaterThanOrEqual(min);
    }
  });

  it("tidak ada harga/periode yang di-truncate atau digabung satu baris", () => {
    for (const [file] of surfaces) {
      const src = read(file);
      expect(src, file).not.toMatch(/truncate[^>]*>\{[^}]*price/i);
      expect(src, file).not.toMatch(/truncate[^>]*>\{displayPrice\}/);
      expect(src, file).not.toMatch(/truncate[^>]*>\{relPrice\}/);
    }
    const stack = read("src/components/public/price-stack.tsx");
    expect(stack).toContain("whitespace-nowrap");
    expect(stack).not.toContain("truncate");
  });

  it("katalog dan homepage tidak lagi menampilkan angka saja tanpa periode", () => {
    for (const file of [
      "src/components/public/products-section.tsx",
      "src/components/public/products-catalog-content.tsx",
    ]) {
      expect(read(file), file).not.toContain("formatIdr(product.priceAmount");
    }
  });
});
