import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { classifyClick, sectionItemOfPath } from "@/lib/analytics-events";

describe("Pencatatan klik per bagian", () => {
  it("tombol Beli berlabel mencatat produk persis dari katalog/homepage", () => {
    expect(
      classifyClick({
        sourcePath: "/toko",
        href: "https://member.affiliateaja.com/aff/70741/552/",
        dataEvent: "buy_click",
        dataSection: "toko",
        dataItem: "bioqu-biolink-toko-online",
      })
    ).toMatchObject({
      eventType: "buy_click",
      section: "toko",
      itemSlug: "bioqu-biolink-toko-online",
    });
  });

  it("CTA email dan Agency dari halaman layanan tercatat per layanan", () => {
    expect(
      classifyClick({ sourcePath: "/ai-trainer", href: "mailto:x@sigitadi.id" })
    ).toMatchObject({ eventType: "cta_click", section: "layanan", itemSlug: "ai-trainer", target: "email" });
    expect(
      classifyClick({
        sourcePath: "/konsultan-wazuh-siem",
        href: "https://agency.sigitadi.id/?layanan=konsultan-wazuh-siem",
      })
    ).toMatchObject({ section: "layanan", itemSlug: "konsultan-wazuh-siem", target: "agency" });
  });

  it("klik keluar artikel ke layanan dan toko tercatat per artikel", () => {
    expect(
      classifyClick({ sourcePath: "/artikel/ai-agent", href: "/integrasi-ai" })
    ).toMatchObject({ eventType: "outbound_click", section: "artikel", itemSlug: "ai-agent" });
    expect(
      classifyClick({ sourcePath: "/artikel/ai-agent", href: "/toko/infory" })
    ).toMatchObject({ eventType: "outbound_click", section: "artikel", target: "/toko/infory" });
  });

  it("membuka proyek dan sertifikat tercatat, navigasi biasa tidak", () => {
    expect(classifyClick({ sourcePath: "/", href: "/proyek/agency-hub" })).toMatchObject({
      section: "proyek",
      itemSlug: "agency-hub",
    });
    expect(classifyClick({ sourcePath: "/", href: "/sertifikat/soc-analyst" })).toMatchObject({
      section: "sertifikat",
      itemSlug: "soc-analyst",
    });
    expect(classifyClick({ sourcePath: "/", href: "/artikel" })).toBeNull();
    expect(classifyClick({ sourcePath: "/toko/infory", href: "#deskripsi-produk" })).toBeNull();
  });

  it("path tayangan dipetakan ke bagian dan item yang sama", () => {
    expect(sectionItemOfPath("/toko/bioqu-biolink-toko-online")).toEqual({
      section: "toko",
      itemSlug: "bioqu-biolink-toko-online",
    });
    expect(sectionItemOfPath("/narasumber")).toEqual({ section: "layanan", itemSlug: "narasumber" });
    expect(sectionItemOfPath("/artikel/ai-agent")).toEqual({ section: "artikel", itemSlug: "ai-agent" });
    expect(sectionItemOfPath("/")).toEqual({ section: "lainnya", itemSlug: null });
  });

  it("tombol Beli semua permukaan toko berlabel dan admin menampilkan ringkasannya", () => {
    for (const file of [
      "src/components/public/product-detail-content.tsx",
      "src/components/public/products-catalog-content.tsx",
      "src/components/public/products-section.tsx",
    ]) {
      const content = readFileSync(path.resolve(process.cwd(), file), "utf8");
      expect(content).toContain('data-analytics-event="buy_click"');
      expect(content).toContain("data-analytics-item={product.slug || undefined}");
    }
    const admin = readFileSync(
      path.resolve(process.cwd(), "src/app/admin/analytics/page.tsx"),
      "utf8"
    );
    expect(admin).toContain("Klik &amp; Minat per Bagian");
    expect(admin).toContain("Klik bukan penjualan");
  });
});
