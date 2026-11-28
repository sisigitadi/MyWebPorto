import { describe, expect, it, vi } from "vitest";
import {
  extractUrlsFromBrief,
  fetchSafeUrlContext,
  formatUrlContextsForPrompt,
  isDisallowedIp,
  parseHtmlContext,
} from "@/lib/url-context";

describe("extractUrlsFromBrief", () => {
  it("mengekstrak maksimal 2 URL unik dan membersihkan tanda baca akhir", () => {
    const urls = extractUrlsFromBrief(
      "Elaborasi https://glossary.sigitadi.id/, lalu bandingkan dengan https://sigitadi.id/proyek. Jangan duplikat https://glossary.sigitadi.id/ atau tambah https://example.com."
    );
    expect(urls).toEqual(["https://glossary.sigitadi.id/", "https://sigitadi.id/proyek"]);
  });
});

describe("isDisallowedIp (anti-SSRF)", () => {
  it("menolak IP privat, loopback, metadata, dan IPv6 lokal", () => {
    expect(isDisallowedIp("127.0.0.1")).toBe(true);
    expect(isDisallowedIp("10.0.0.5")).toBe(true);
    expect(isDisallowedIp("172.16.4.1")).toBe(true);
    expect(isDisallowedIp("192.168.1.10")).toBe(true);
    expect(isDisallowedIp("169.254.169.254")).toBe(true);
    expect(isDisallowedIp("::1")).toBe(true);
    expect(isDisallowedIp("fe80::1")).toBe(true);
    expect(isDisallowedIp("::ffff:127.0.0.1")).toBe(true);
  });

  it("mengizinkan IP publik yang sah", () => {
    expect(isDisallowedIp("8.8.8.8")).toBe(false);
    expect(isDisallowedIp("1.1.1.1")).toBe(false);
    expect(isDisallowedIp("2606:4700:4700::1111")).toBe(false);
  });
});

describe("parseHtmlContext & formatUrlContextsForPrompt", () => {
  it("membuang script/style dan mengambil title, meta, heading, dan isi teks", () => {
    const html = `<!doctype html><html><head>
      <title>Glosarium Catatan Lapangan</title>
      <meta name="description" content="1.410 istilah AI dan ML dalam satu berkas HTML.">
    </head><body>
      <script>var huge = "secret";</script>
      <style>body{color:red}</style>
      <h1>Glosarium AI</h1>
      <h2>Mode Buku 48</h2>
      <p>Berisi 62 kategori dan fitur Flashcard serta Kuis Cepat.</p>
    </body></html>`;

    const parsed = parseHtmlContext("https://glossary.sigitadi.id/", html);
    expect(parsed.title).toBe("Glosarium Catatan Lapangan");
    expect(parsed.description).toContain("1.410 istilah AI");
    expect(parsed.headings).toEqual(["Glosarium AI", "Mode Buku 48"]);
    expect(parsed.excerpt).toContain("62 kategori");
    expect(parsed.excerpt).not.toContain("huge");
    expect(parsed.excerpt).not.toContain("color:red");

    const promptBlock = formatUrlContextsForPrompt([parsed]);
    expect(promptBlock).toContain("REFERENSI URL TERVERIFIKASI");
    expect(promptBlock).toContain("Glosarium Catatan Lapangan");
  });
});

describe("fetchSafeUrlContext — blokir SSRF", () => {
  it("menolak localhost, IP privat, dan protokol non-HTTP tanpa melakukan fetch", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch");
    expect(await fetchSafeUrlContext("http://127.0.0.1:8080/admin")).toBeNull();
    expect(await fetchSafeUrlContext("http://localhost:3000/")).toBeNull();
    expect(await fetchSafeUrlContext("http://169.254.169.254/latest/meta-data")).toBeNull();
    expect(await fetchSafeUrlContext("ftp://example.com/file")).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
    fetchMock.mockRestore();
  });
});
