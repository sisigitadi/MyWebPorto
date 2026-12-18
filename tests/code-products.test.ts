import { describe, expect, it } from "vitest";
import { CODE_PRODUCTS, mergeCodeProducts } from "@/lib/code-products";

describe("code products affiliate", () => {
  it("memuat Infory dan VisualAds dengan disclosure", () => {
    expect(CODE_PRODUCTS.map((p) => p.slug)).toEqual(["infory", "visualads-ai"]);
    for (const p of CODE_PRODUCTS) {
      expect(p.purchaseType).toBe("affiliate");
      expect(p.description).toContain("belum saya uji sendiri");
      expect(p.ctaUrl).toContain("member.affiliateaja.com/aff/70741/");
    }
  });
  it("baris DB slug sama menang", () => {
    const out = mergeCodeProducts([{ ...CODE_PRODUCTS[0], title: "DB" }]);
    expect(out.filter((p) => p.slug === "infory")).toHaveLength(1);
    expect(out.find((p) => p.slug === "infory")?.title).toBe("DB");
  });
});
