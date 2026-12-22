import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CODE_PRODUCTS, mergeCodeProducts } from "@/lib/code-products";
import { buildProductSchema } from "@/lib/product-schema";

const DISCLOSURE =
  "Link afiliasi — belum saya uji sendiri; saya bisa menerima komisi tanpa biaya tambahan untuk Anda.";

describe("code products affiliate", () => {
  it("semua produk affiliate mengikuti template toko yang sama", () => {
    expect(CODE_PRODUCTS.length).toBeGreaterThanOrEqual(2);
    expect(new Set(CODE_PRODUCTS.map((p) => p.slug)).size).toBe(CODE_PRODUCTS.length);
    expect(new Set(CODE_PRODUCTS.map((p) => p.id)).size).toBe(CODE_PRODUCTS.length);

    for (const p of CODE_PRODUCTS) {
      // Identitas + slug deskriptif (brand, atau brand-deskriptor untuk produk baru).
      expect(p.purchaseType).toBe("affiliate");
      expect(p.published).toBe(true);
      expect(p.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(p.slug!.length).toBeGreaterThanOrEqual(3);
      expect(p.title.trim().length).toBeGreaterThanOrEqual(3);
      expect(p.titleEn?.trim().length).toBeGreaterThanOrEqual(3);
      expect(p.category?.trim().length).toBeGreaterThanOrEqual(3);
      expect(p.category?.trim().split(/\s+/).length).toBeLessThanOrEqual(2);
      // Thumbnail wajib lokal: gambar resmi partner disimpan di repo
      // (public/images/products/<slug>.svg, 1200x630) karena URL remote
      // partner pernah 404; jangan kembali ke host affiliateaja/tautinaja/dll.
      expect(p.thumbnailUrl).toBe(
        `https://sigitadi.id/images/products/${p.slug}.svg`,
      );
      expect(existsSync(`public/images/products/${p.slug}.svg`)).toBe(true);
      expect(p.priceAmount).toBeGreaterThan(0);
      expect(p.priceFormatted).toMatch(/^Rp[\d.]+/);

      // Deskripsi kaya orisinal, disclosure ringkas, tanpa klaim terlarang.
      expect(p.description).toContain(DISCLOSURE);
      expect(p.description.split("\n\n").length).toBeGreaterThanOrEqual(3);
      expect(p.description.length).toBeGreaterThan(450);
      expect(p.descriptionEn?.length).toBeGreaterThan(300);
      expect(p.description).not.toContain("Harga dicek");
      expect(p.description.toLowerCase()).not.toContain("akses seumur hidup");
      expect(p.description.toLowerCase()).not.toContain("passive income");
      expect(p.badge).toBe("Rekomendasi afiliasi — belum saya uji sendiri");
      expect(p.customButtonLabel).toBe("Beli");
      expect(p.ctaUrl).toMatch(
        /^https:\/\/member\.(affiliateaja\.com\/aff\/70741|onenesia\.com\/aff\/2321)\//,
      );
      expect(JSON.stringify(p).toLowerCase()).not.toContain("lifetime");
      expect(JSON.stringify(p).toLowerCase()).not.toContain("seumur hidup");

      // Konten SEO/GEO/AI-search wajib lengkap ID + EN.
      const seo = p.seoContent;
      expect(seo, `${p.slug} wajib punya seoContent`).toBeDefined();
      expect(seo!.headline).toContain(p.title);
      expect(seo!.headline.length).toBeGreaterThan(p.title.length + 15);
      expect(seo!.headlineEn).toContain(p.titleEn!);
      expect(seo!.metaTitle).toContain(p.title);
      expect(seo!.metaTitle.length).toBeGreaterThanOrEqual(25);
      expect(seo!.metaDescription.length).toBeGreaterThanOrEqual(90);
      expect(seo!.metaDescription.length).toBeLessThanOrEqual(180);
      expect(seo!.imageAlt).toContain(p.title);
      expect(seo!.imageAlt.length).toBeGreaterThanOrEqual(35);
      expect(seo!.imageAltEn).toContain(p.titleEn!);
      expect(seo!.intro.length).toBeGreaterThanOrEqual(2);
      expect(seo!.intro.join(" ").length).toBeGreaterThan(350);
      expect(seo!.introEn.length).toBeGreaterThanOrEqual(2);
      expect(seo!.introEn.join(" ").length).toBeGreaterThan(250);
      expect(seo!.useCases.length).toBeGreaterThanOrEqual(4);
      expect(seo!.useCasesEn.length).toBeGreaterThanOrEqual(4);
      expect(seo!.features.length).toBeGreaterThanOrEqual(5);
      expect(seo!.featuresEn.length).toBeGreaterThanOrEqual(5);
      expect(seo!.limitations.length).toBeGreaterThanOrEqual(4);
      expect(seo!.limitationsEn.length).toBeGreaterThanOrEqual(4);
      expect(seo!.limitations.join(" ")).toContain("belum menguji");
      expect(seo!.faqs.length).toBeGreaterThanOrEqual(3);
      expect(seo!.faqsEn.length).toBeGreaterThanOrEqual(3);
      for (const faq of [...seo!.faqs, ...seo!.faqsEn]) {
        expect(faq.q.trim().endsWith("?")).toBe(true);
        expect(faq.a.trim().length).toBeGreaterThanOrEqual(40);
      }
      expect(seo!.internalLinks.length).toBe(2);
      expect(new Set(seo!.internalLinks.map((l) => l.href)).size).toBe(2);
      for (const link of seo!.internalLinks) {
        expect(link.href).toMatch(/^\/(artikel|otomasi-workflow-ai|pembuatan-|chatbot-|integrasi-ai|ai-trainer|jasa-|pelatihan-|konsultan-|audit-|keamanan-|narasumber)/);
        expect(link.label.trim().length).toBeGreaterThanOrEqual(12);
        expect(link.labelEn.trim().length).toBeGreaterThanOrEqual(12);
      }

      // Schema Product akurat, tanpa rating karangan.
      const schema = buildProductSchema({
        product: p,
        baseUrl: "https://sigitadi.id",
        pageUrl: `https://sigitadi.id/toko/${p.slug}`,
        brandName: "Sigit",
      });
      expect(schema.aggregateRating).toBeUndefined();
      expect(JSON.stringify(schema)).toContain(
        p.ctaUrl.includes("onenesia.com") ? "Onenesia" : "AffiliateAja.com",
      );
      expect(JSON.stringify(schema)).toContain("InStock");
      expect(schema.description).toBe(seo!.metaDescription);
      expect(String(schema.description)).not.toContain("Link afiliasi");
    }

    // Template render terkunci: H1/alt/FAQ/internal link + sponsored nofollow.
    const detail = readFileSync("src/components/public/product-detail-content.tsx", "utf8");
    const page = readFileSync("src/app/(public)/toko/[slug]/page.tsx", "utf8");
    expect(detail).toContain("seo.headline");
    expect(detail).toContain("seo.imageAlt");
    expect(detail).toContain("seo.useCases");
    expect(detail).toContain("seo.features");
    expect(detail).toContain("seo.limitations");
    expect(detail).toContain("seo.faqs");
    expect(detail).toContain("seo.internalLinks");
    expect(detail.match(/rel="noopener noreferrer nofollow sponsored"/g)?.length).toBeGreaterThanOrEqual(2);
    expect(page).toContain("seoContent.metaTitle");
    expect(page).toContain("seoContent?.metaDescription");
    expect(page).toContain('"FAQPage"');
    // Detail affiliate: tanpa tombol/modal keranjang, heading terkait kontras,
    // label Beli/Detail pendek dan tidak membungkus dua baris.
    expect(detail).toContain("const enableStoreCart = enableStoreCartFlag && !isAffiliateLike");
    expect(detail).toContain("if (isAffiliateLike) setIsOpen(false)");
    expect(detail).toContain('bg-[var(--vt-card)] border border-border px-3 py-2');
    const catalog = readFileSync("src/components/public/products-catalog-content.tsx", "utf8");
    expect(catalog).toContain('<span className="whitespace-nowrap">{isEn ? "Buy" : "Beli"}</span>');
    expect(catalog).toContain('Detail');
    expect(catalog).not.toContain("Beli Langsung");
    expect(detail).toContain('? isEn ? "BUY" : "BELI"');
    expect(detail).toContain('Detail');
    expect(detail).not.toContain("BELI LANGSUNG");
    const section = readFileSync("src/components/public/products-section.tsx", "utf8");
    expect(section).toContain('{language === "en" ? "Buy" : "Beli"}');
    expect(section).toContain('Detail');
    const template = readFileSync("docs/TOKO_AFFILIATE_TEMPLATE.md", "utf8");
    expect(template).toContain("Tombol beli: `Beli`");
    expect(template).toContain("Tombol deskripsi: `Detail`");
  });

  it("baris DB slug sama menang", () => {
    const first = CODE_PRODUCTS[0];
    const out = mergeCodeProducts([{ ...first, title: "DB" }]);
    expect(out.filter((p) => p.slug === first.slug)).toHaveLength(1);
    expect(out.find((p) => p.slug === first.slug)?.title).toBe("DB");
    const stale = mergeCodeProducts([
      {
        ...first,
        category: "VPS dan Infrastruktur Server",
        customButtonLabel: "Beli Langsung",
        thumbnailUrl: "https://affiliateaja.com/wp-content/uploads/lama.png",
      },
    ]);
    // Baris DB lama ber-URL remote tidak boleh menghidupkan thumbnail remote.
    expect(stale[0].thumbnailUrl).toBe(first.thumbnailUrl);
    expect(stale[0].category).toBe("Server");
    expect(stale[0].customButtonLabel).toBe("Beli");
    expect(CODE_PRODUCTS.filter((p) => p.category?.includes("VPS")).every((p) => p.category === "Server")).toBe(true);
  });
});
