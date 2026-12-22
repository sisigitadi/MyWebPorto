import { describe, expect, it } from "vitest";
import {
  absoluteImageUrl,
  buildLlmsTxt,
  extractFaqFromContent,
  formatSeoTitle,
  localeAlternates,
} from "@/lib/seo";

describe("buildLlmsTxt", () => {
  it("menyusun markdown profil + katalog dengan link kanonis", () => {
    const out = buildLlmsTxt({
      baseUrl: "https://sigitadi.id",
      profile: { name: "Sigit Adi", headline: "AI Engineer", bio: "Membangun web.", skills: ["Next.js"] },
      services: ["Web Development"],
      projects: [{ title: "MyWebPorto", slug: "mywebporto", summary: "OS retro" }],
      articles: [{ title: "Intro AI", slug: "intro-ai", summary: null }],
    });
    expect(out).toContain("# Sigit Adi");
    expect(out).toContain("## Layanan");
    expect(out).toContain("[MyWebPorto](https://sigitadi.id/proyek/mywebporto)");
    expect(out).toContain("[Intro AI](https://sigitadi.id/artikel/intro-ai)");
    expect(out).toContain("https://sigitadi.id/#kontak");
  });

  it("membatasi proyek tetapi menampilkan semua artikel di llms.txt", () => {
    const many = Array.from({ length: 50 }, (_, i) => ({ title: `P${i}`, slug: `p${i}` }));
    const out = buildLlmsTxt({
      baseUrl: "https://sigitadi.id",
      profile: { name: "X", headline: "Y", bio: "Z", skills: [] },
      services: [],
      projects: many,
      articles: many,
    });
    expect(out.match(/\/proyek\/p\d+/g)?.length).toBeLessThanOrEqual(20);
    expect(out.match(/\/artikel\/p\d+/g)?.length).toBe(50);
  });

  it("memasukkan section toko bila ada produk publish", () => {
    const out = buildLlmsTxt({
      baseUrl: "https://sigitadi.id",
      profile: { name: "Sigit Adi", headline: "AI Engineer", bio: "Membangun web.", skills: [] },
      services: [],
      projects: [],
      articles: [],
      products: [
        {
          title: "Jasa Audit Web",
          slug: "audit-web",
          summary: "Audit keamanan.",
          price: "Rp97.000 sekali bayar",
        },
      ],
    });
    expect(out).toContain("## Toko");
    expect(out).toContain("[Toko](https://sigitadi.id/toko)");
    expect(out).toContain("[Jasa Audit Web](https://sigitadi.id/toko/audit-web)");
    expect(out).toContain("Rp97.000 sekali bayar. Audit keamanan.");
  });

  it("memuat semua produk toko di llms.txt tanpa batas 20", () => {
    const products = Array.from({ length: 25 }, (_, i) => ({
      title: `Produk ${i}`,
      slug: `produk-${i}`,
      summary: "Ringkasan.",
    }));
    const out = buildLlmsTxt({
      baseUrl: "https://sigitadi.id",
      profile: { name: "Sigit Adi", headline: "AI Engineer", bio: "Membangun web.", skills: [] },
      services: [],
      projects: [],
      articles: [],
      products,
    });
    expect(out.match(/\/toko\/produk-\d+/g)?.length).toBe(25);
    expect(out).toContain("[Produk 24](https://sigitadi.id/toko/produk-24)");
  });

  it("memotong ringkasan llms.txt di batas kata, bukan di tengah kata", () => {
    const longSummary = Array.from({ length: 80 }, () => "platform").join(" ");
    const out = buildLlmsTxt({
      baseUrl: "https://sigitadi.id",
      profile: { name: "Sigit Adi", headline: "AI Engineer", bio: "Membangun web.", skills: [] },
      services: [],
      projects: [],
      articles: [],
      products: [{ title: "Produk", slug: "produk", summary: longSummary, price: "Rp119.000 sekali bayar" }],
    });
    const line = out.split("\n").find((l) => l.includes("/toko/produk")) ?? "";
    expect(line).toContain("Rp119.000 sekali bayar.");
    expect(line.endsWith("platform…")).toBe(true);
  });

  it("tidak menampilkan section toko bila tidak ada produk", () => {
    const out = buildLlmsTxt({
      baseUrl: "https://sigitadi.id",
      profile: { name: "Sigit Adi", headline: "AI Engineer", bio: "Membangun web.", skills: [] },
      services: [],
      projects: [],
      articles: [],
    });
    expect(out).not.toContain("## Toko");
    expect(out).not.toContain("## Sertifikat & Kredensial");
  });

  it("memasukkan section sertifikat bila ada kredensial publish", () => {
    const out = buildLlmsTxt({
      baseUrl: "https://sigitadi.id",
      profile: { name: "Sigit Adi", headline: "AI Engineer", bio: "Membangun web.", skills: [] },
      services: [],
      projects: [],
      articles: [],
      certificates: [
        {
          title: "Workshop Keamanan Aplikasi Web",
          issuer: "Universitas Indonesia",
          category: "speaker",
          role: "Narasumber",
          issuedDate: "2025-10",
        },
      ],
    });
    expect(out).toContain("## Sertifikat & Kredensial");
    expect(out).toContain("[Workshop Keamanan Aplikasi Web [Narasumber]](https://sigitadi.id/sertifikat): Universitas Indonesia (2025-10)");
  });

  it("memasukkan section pengalaman & pendidikan bila datanya ada", () => {
    const out = buildLlmsTxt({
      baseUrl: "https://sigitadi.id",
      profile: { name: "Sigit Adi", headline: "AI Engineer", bio: "Membangun web.", skills: [] },
      services: [],
      projects: [],
      articles: [],
      experience: [
        {
          role: "SOC Analyst",
          company: "PT. Prospera",
          period: "Jan - Sep 2025",
          description: "Monitoring SIEM Wazuh.",
        },
      ],
      education: [
        {
          institution: "Universitas Budi Luhur",
          degree: "Sarjana Komputer (S.Kom)",
          period: "1996-2002",
          location: "Jakarta, Indonesia",
        },
      ],
    });
    expect(out).toContain("## Pengalaman");
    expect(out).toContain("- SOC Analyst — PT. Prospera (Jan - Sep 2025): Monitoring SIEM Wazuh.");
    expect(out).toContain("## Pendidikan");
    expect(out).toContain("Universitas Budi Luhur");
    expect(out).toContain("1996-2002");
  });

  it("tidak menampilkan section pengalaman & pendidikan bila datanya kosong", () => {
    const out = buildLlmsTxt({
      baseUrl: "https://sigitadi.id",
      profile: { name: "Sigit Adi", headline: "AI Engineer", bio: "Membangun web.", skills: [] },
      services: [],
      projects: [],
      articles: [],
    });
    expect(out).not.toContain("## Pengalaman");
    expect(out).not.toContain("## Pendidikan");
  });
});

describe("absoluteImageUrl (og:image halaman detail)", () => {
  const base = "https://sigitadi.id";

  it("fallback ke kartu /opengraph-image saat cover kosong/null", () => {
    expect(absoluteImageUrl(null, base)).toBe("https://sigitadi.id/opengraph-image");
    expect(absoluteImageUrl(undefined, base)).toBe("https://sigitadi.id/opengraph-image");
    expect(absoluteImageUrl("", base)).toBe("https://sigitadi.id/opengraph-image");
    expect(absoluteImageUrl("   ", base)).toBe("https://sigitadi.id/opengraph-image");
  });

  it("URL absolut CDN diteruskan apa adanya", () => {
    const cdn = "https://images.unsplash.com/photo-1550751827?w=800";
    expect(absoluteImageUrl(cdn, base)).toBe(cdn);
  });

  it("path relatif (upload DB maupun legacy) dipasangkan baseUrl tanpa ganda slash", () => {
    expect(absoluteImageUrl("/api/media/97d87474-b119-4f87-b2fe-ccbeaa2b5a35", base)).toBe(
      "https://sigitadi.id/api/media/97d87474-b119-4f87-b2fe-ccbeaa2b5a35"
    );
    expect(absoluteImageUrl("/uploads/avatar.png", base)).toBe(
      "https://sigitadi.id/uploads/avatar.png"
    );
    // Tanpa leading slash pun tetap valid.
    expect(absoluteImageUrl("uploads/avatar.png", base)).toBe(
      "https://sigitadi.id/uploads/avatar.png"
    );
  });

  it("baseUrl dengan trailing slash tidak menghasilkan // ganda", () => {
    expect(absoluteImageUrl("/uploads/a.png", "https://sigitadi.id/")).toBe(
      "https://sigitadi.id/uploads/a.png"
    );
  });

  it("mengabaikan whitespace di sekeliling referensi", () => {
    expect(absoluteImageUrl("  /uploads/a.png  ", base)).toBe(
      "https://sigitadi.id/uploads/a.png"
    );
  });
});

describe("formatSeoTitle (optimasi batas panjang title SEO)", () => {
  it("mempertahankan judul pendek dan menambahkan brand", () => {
    const title = formatSeoTitle("Proyek Keren", "Sigit Adi");
    expect(title).toBe("Proyek Keren | Sigit Adi");
    expect(title.length).toBeLessThanOrEqual(60);
  });

  it("memotong subjudul panjang setelah titik dua agar tetap <= 60 karakter", () => {
    const title = formatSeoTitle(
      "ISP Management Portal: Operasional dan Billing Provider",
      "Sigit Adi Irianto"
    );
    expect(title).toBe("ISP Management Portal | Sigit Adi Irianto");
    expect(title.length).toBeLessThanOrEqual(60);
  });

  it("memotong judul sangat panjang pada batas kata", () => {
    const title = formatSeoTitle(
      "Panduan Lengkap Arsitektur Next.js 15: App Router, Server Actions & Optimasi Performa",
      "Sigit Adi Irianto"
    );
    expect(title).toBe("Panduan Lengkap Arsitektur Next.js 15 | Sigit Adi Irianto");
    expect(title.length).toBeLessThanOrEqual(60);
  });

  it("memotong teks tanpa titik dua jika melebihi batas 60 karakter", () => {
    const title = formatSeoTitle(
      "Analisis Mendalam Mengenai Rekayasa Perangkat Lunak Skala Enterprise dan Sistem Keamanan Tingkat Lanjut",
      "Sigit Adi"
    );
    expect(title.length).toBeLessThanOrEqual(60);
    expect(title).toContain("| Sigit Adi");
  });
});

describe("localeAlternates (kebersihan kanonikal dari query dan fragment)", () => {
  // Regresi 22 Des 2026: alternates per-halaman menimpa milik layout
  // sepenuhnya, jadi helper ini wajib membawa RSS autodiscovery — kalau
  // hanya canonical, <link rel="alternate" type="application/rss+xml">
  // hilang dari head homepage, /artikel, detail artikel, dan layanan.
  const rss = { types: { "application/rss+xml": "https://sigitadi.id/feed.xml" } };

  it("membersihkan query parameter ?lang=id dan ?lang=en", () => {
    expect(localeAlternates("https://sigitadi.id/?lang=id")).toEqual({
      canonical: "https://sigitadi.id/",
      ...rss,
    });
    expect(localeAlternates("https://sigitadi.id/artikel/tips?lang=en")).toEqual({
      canonical: "https://sigitadi.id/artikel/tips",
      ...rss,
    });
  });

  it("membersihkan query parameter form kontak lama", () => {
    expect(
      localeAlternates(
        "https://sigitadi.id/?contactSubject=Project+Discussion&contactBody=Hello"
      )
    ).toEqual({
      canonical: "https://sigitadi.id/",
      ...rss,
    });
  });

  it("membersihkan anchor fragment", () => {
    expect(localeAlternates("https://sigitadi.id/#kontak")).toEqual({
      canonical: "https://sigitadi.id/",
      ...rss,
    });
  });

  it("selalu membawa RSS autodiscovery ke /feed.xml origin kanonik", () => {
    for (const url of [
      "https://sigitadi.id",
      "https://sigitadi.id/artikel",
      "https://sigitadi.id/artikel/kenapa-rag-tetap-salah-jawab-padahal-dokumen-ada",
      "https://sigitadi.id/ai-trainer",
    ]) {
      expect(localeAlternates(url).types).toEqual({
        "application/rss+xml": "https://sigitadi.id/feed.xml",
      });
    }
  });
});

describe("extractFaqFromContent", () => {
  it("berhenti sebelum heading H2 berikutnya (mis. ## Kesimpulan) agar tidak bocor ke jawaban FAQ terakhir", () => {
    const md = [
      "## Pertanyaan Umum (FAQ)",
      "",
      "### Apakah sistem ini aman?",
      "Ya, sistem menggunakan enkripsi berlapis dan validasi skema ketat di sisi server.",
      "",
      "### Berapa latensi rata-rata?",
      "Latensi rata-rata berada di bawah 50 milidetik untuk setiap permintaan transaksi.",
      "",
      "## Kesimpulan",
      "",
      "Paragraf kesimpulan ini tidak boleh masuk ke dalam jawaban FAQ terakhir.",
    ].join("\n");

    const faqs = extractFaqFromContent(md);
    expect(faqs).toHaveLength(2);
    expect(faqs[1].question).toBe("Berapa latensi rata-rata?");
    expect(faqs[1].answer).not.toContain("Kesimpulan");
    expect(faqs[1].answer).not.toContain("Paragraf kesimpulan");
  });
});


