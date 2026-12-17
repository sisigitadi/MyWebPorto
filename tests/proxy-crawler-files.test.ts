import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

// Regresi 16-17 Des 2026: live test Google Search Console berulang kali
// melaporkan "robots.txt unreachable" padahal robots.txt sehat dari luar.
// Penyebab: matcher proxy (clerkMiddleware) tidak mengecualikan .txt/.xml,
// sehingga robots.txt/sitemap.xml/llms.txt melewati cold start + handshake
// Clerk dan bisa timeout di fetcher Google.
describe("file crawler tidak melewati middleware Clerk", () => {
  it("matcher proxy mengecualikan txt dan xml", () => {
    const src = read("src/proxy.ts");
    expect(src).toContain("webmanifest|txt|xml");
  });

  it("matcher API dan proteksi admin tetap ada", () => {
    const src = read("src/proxy.ts");
    expect(src).toContain('"/(api|trpc)(.*)"');
    expect(src).toContain('"/__clerk/:path*"');
    expect(src).toContain("auth.protect()");
  });
});
