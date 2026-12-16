import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { toMetaDescription } from "@/lib/meta-description";

describe("toMetaDescription", () => {
  it("mengembalikan teks pendek apa adanya (spasi dirapatkan)", () => {
    expect(toMetaDescription("  Halo   dunia \n ini  ")).toBe("Halo dunia ini");
    expect(toMetaDescription(null)).toBe("");
    expect(toMetaDescription(undefined)).toBe("");
  });

  it("memotong di batas kata, bukan di tengah kata, dan tidak melebihi max", () => {
    const text =
      "Akses premium Google Gemini Pro selama 18 bulan penuh untuk mendongkrak produktivitas riset, coding, dan penulisan Anda tanpa batasan. Solusi cerdas bertenaga model terbaru.";
    const out = toMetaDescription(text, 160);
    expect(out.length).toBeLessThanOrEqual(160);
    expect(out.endsWith("…")).toBe(true);
    const body = out.slice(0, -1);
    expect(text.startsWith(body)).toBe(true);
    expect(text[body.length]).toBe(" ");
  });

  it("membuang sintaks markdown", () => {
    const out = toMetaDescription("## Judul\n\n**Tebal** dan [tautan](https://x.id) ![img](a.png) `kode`");
    expect(out).toBe("Judul Tebal dan tautan kode");
  });

  it("tetap memotong teks tanpa spasi", () => {
    const out = toMetaDescription("a".repeat(300), 160);
    expect(out.length).toBe(160);
    expect(out.endsWith("…")).toBe(true);
  });
});

describe("streaming metadata dimatikan (gate Lighthouse SEO)", () => {
  it("next.config.ts memasang htmlLimitedBots /.*/ agar meta description ada di <head>", () => {
    // generateMetadata layout publik membaca DB; tanpa ini Next men-stream
    // metadata di <body> untuk user-agent di luar daftar bot bawaan, dan
    // audit meta-description Lighthouse gagal (SEO 92 di beranda & /toko).
    const config = readFileSync(path.join(process.cwd(), "next.config.ts"), "utf8");
    expect(config).toContain("htmlLimitedBots: /.*/,");
  });
});
