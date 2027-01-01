import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  feedArticleDate,
  feedLastBuildDate,
  selectFeedArticles,
  type FeedArticleLike,
} from "@/lib/feed-articles";
import { CODE_ARTICLES } from "@/lib/code-articles";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const NOW = new Date("2026-12-22T12:00:00.000Z");

const article = (
  slug: string,
  createdAt: string,
  extra: Partial<FeedArticleLike> = {}
): FeedArticleLike & { slug: string } => ({
  slug,
  published: true,
  createdAt,
  ...extra,
});

// Regresi 22 Des 2026: feed.xml menampilkan 20 artikel lama (terbaru Oct
// 2026) karena route memotong slice(0, 20) dari urutan katalog getArticles()
// tanpa mengurutkan tanggal terbit lebih dulu.
describe("selectFeedArticles (RSS terbaru dulu)", () => {
  it("mengurutkan menurun publishAt || createdAt sebelum slice", () => {
    const katalog = [
      article("lama-okt", "2026-10-05"),
      article("rag-22-des", "2026-12-22"),
      article("ai-agent-19-des", "2026-12-19"),
      article("evaluasi-15-des", "2026-12-15"),
    ];
    expect(selectFeedArticles(katalog, 20, NOW).map((a) => a.slug)).toEqual([
      "rag-22-des",
      "ai-agent-19-des",
      "evaluasi-15-des",
      "lama-okt",
    ]);
    // Slice sesudah sort: yang terpotong artikel terlama, bukan terbaru.
    expect(selectFeedArticles(katalog, 2, NOW).map((a) => a.slug)).toEqual([
      "rag-22-des",
      "ai-agent-19-des",
    ]);
  });

  it("publishAt menang atas createdAt untuk urutan dan pubDate", () => {
    const terjadwalLama = article("dibuat-lama-terbit-baru", "2026-09-01", {
      publishAt: "2026-12-21T03:00:00.000Z",
    });
    const biasa = article("biasa", "2026-12-20");
    expect(
      selectFeedArticles([biasa, terjadwalLama], 20, NOW).map((a) => a.slug)
    ).toEqual(["dibuat-lama-terbit-baru", "biasa"]);
    expect(feedArticleDate(terjadwalLama)?.toISOString()).toBe(
      "2026-12-21T03:00:00.000Z"
    );
    expect(feedArticleDate(biasa)?.toISOString()).toBe(
      "2026-12-20T00:00:00.000Z"
    );
  });

  it("membuang draft dan artikel terjadwal masa depan", () => {
    const list = [
      article("terbit", "2026-12-20"),
      article("draft", "2026-12-22", { published: false }),
      article("jadwal-besok", "2026-12-01", {
        publishAt: "2026-12-23T00:00:00.000Z",
      }),
    ];
    expect(selectFeedArticles(list, 20, NOW).map((a) => a.slug)).toEqual([
      "terbit",
    ]);
  });

  it("artikel kode terbaru (MFA backup hak akses 1 Jan) jadi item pertama feed", () => {
    const feed = selectFeedArticles(CODE_ARTICLES, 20, NOW);
    expect(feed[0].slug).toBe("mfa-backup-hak-akses-urutan-keamanan-akun-bisnis");
    expect(feed.map((a) => a.slug)).toContain("ai-agent-untuk-digital-entrepreneur");
    const dates = feed.map((a) => feedArticleDate(a)?.getTime() ?? 0);
    expect(dates).toEqual([...dates].sort((x, y) => y - x));
  });

  it("lastBuildDate dari updatedAt/publish terbaru", () => {
    const list = [
      article("a", "2026-12-15", { updatedAt: "2026-12-22" }),
      article("b", "2026-12-19", { updatedAt: "2026-12-19" }),
    ];
    expect(feedLastBuildDate(list).toISOString()).toBe(
      "2026-12-22T00:00:00.000Z"
    );
    expect(feedLastBuildDate([]).toISOString()).toBe(
      "2026-01-01T00:00:00.000Z"
    );
  });

  it("route feed memakai helper ini dan autodiscovery tetap terpasang", () => {
    const route = read("src/app/feed.xml/route.ts");
    expect(route).toContain("selectFeedArticles(await getArticles(), 20)");
    expect(route).toContain("feedArticleDate(a)");
    expect(route).not.toContain(".slice(0, 20)");
    const layout = read("src/app/layout.tsx");
    expect(layout).toContain('"application/rss+xml": `${appUrl}/feed.xml`');
  });

  it("tidak ada halaman publik yang menimpa alternates tanpa RSS autodiscovery", () => {
    // Regresi 22 Des 2026: alternates halaman menimpa milik layout
    // sepenuhnya (tanpa merge). Homepage menulis alternates manual dan
    // localeAlternates() hanya membawa canonical, sehingga link RSS hilang
    // dari HTML live walau layout memasangnya. Setiap alternates di
    // halaman publik harus lewat localeAlternates() (yang membawa types
    // rss) atau menyebut application/rss+xml sendiri.
    const publicDir = join(process.cwd(), "src/app/(public)");
    const files = readdirSync(publicDir, { recursive: true })
      .map(String)
      .filter((f) => f.endsWith("page.tsx"));
    expect(files.length).toBeGreaterThan(10);
    for (const file of files) {
      const src = readFileSync(join(publicDir, file), "utf8");
      for (const match of src.matchAll(/alternates:\s*([^\n]+)/g)) {
        const rhs = match[1];
        expect(
          rhs.includes("localeAlternates(") ||
            rhs.includes("application/rss+xml"),
          `${file}: alternates tanpa RSS autodiscovery: ${rhs}`
        ).toBe(true);
      }
    }
    // Layanan memakai buildLandingMetadata → localeAlternates.
    expect(read("src/lib/landing-page-seo.ts")).toContain(
      "alternates: localeAlternates(pageUrl)"
    );
    // Helper pusatnya sendiri wajib membawa types rss.
    expect(read("src/lib/seo.ts")).toContain(
      'types: { "application/rss+xml": `${origin}/feed.xml` }'
    );
  });
});
