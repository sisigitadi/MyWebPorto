import { describe, expect, it } from "vitest";
import { CODE_PRODUCTS, mergeCodeProducts } from "@/lib/code-products";
import { buildProductSchema } from "@/lib/product-schema";

describe("code products affiliate", () => {
  it("memuat Infory dan VisualAds dengan disclosure", () => {
    expect(CODE_PRODUCTS.map((p) => p.slug)).toEqual(["infory", "visualads-ai"]);
    for (const p of CODE_PRODUCTS) {
      expect(p.purchaseType).toBe("affiliate");
      expect(p.description).toContain("Link afiliasi — belum saya uji sendiri; saya bisa menerima komisi tanpa biaya tambahan untuk Anda.");
      expect(p.description).not.toContain("Harga dicek");
      expect(p.description).not.toContain("akses seumur hidup");
      expect(p.description.length).toBeGreaterThan(450);
      expect(p.ctaUrl).toContain("member.affiliateaja.com/aff/70741/");
      expect(p.badge).toContain("belum saya uji sendiri");
      const schema = buildProductSchema({ product: p, baseUrl: "https://sigitadi.id", pageUrl: `https://sigitadi.id/toko/${p.slug}`, brandName: "Sigit" });
      expect(schema.aggregateRating).toBeUndefined();
      expect(JSON.stringify(schema)).toContain("AffiliateAja.com");
      expect(JSON.stringify(schema)).toContain("InStock");
      expect(String(schema.description)).not.toContain("Link afiliasi");
      expect(p.seoContent?.headline).toContain(p.title);
      expect(p.seoContent?.intro.join(" ").length).toBeGreaterThan(350);
      expect(p.seoContent?.useCases.length).toBeGreaterThanOrEqual(4);
      expect(p.seoContent?.features.length).toBeGreaterThanOrEqual(5);
      expect(p.seoContent?.limitations.join(" ")).toContain("belum menguji");
      expect(p.seoContent?.faqs.length).toBeGreaterThanOrEqual(3);
      expect(p.seoContent?.internalLinks.length).toBe(2);
      expect(p.seoContent?.imageAlt).toContain(p.title);
    }
  });
  it("baris DB slug sama menang", () => {
    const out = mergeCodeProducts([{ ...CODE_PRODUCTS[0], title: "DB" }]);
    expect(out.filter((p) => p.slug === "infory")).toHaveLength(1);
    expect(out.find((p) => p.slug === "infory")?.title).toBe("DB");
  });
});
