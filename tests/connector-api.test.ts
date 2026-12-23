import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { isValidConnectorKey } from "@/lib/connector-api";

const KEY = "kunci-contoh-yang-panjangnya-lebih-dari-32-karakter";

describe("connector API auth", () => {
  it("menerima kunci yang benar", () => {
    expect(isValidConnectorKey(KEY, KEY)).toBe(true);
  });
  it("menolak kunci salah, kosong, dan env belum diisi", () => {
    expect(isValidConnectorKey("salah", KEY)).toBe(false);
    expect(isValidConnectorKey(null, KEY)).toBe(false);
    expect(isValidConnectorKey(KEY, undefined)).toBe(false);
    expect(isValidConnectorKey("pendek", "pendek")).toBe(false);
  });
  it("draft selalu published=false", () => {
    const drafts = readFileSync("src/app/api/connector/v1/drafts/route.ts", "utf8");
    expect(drafts).toContain("published: false");
    expect(drafts).not.toContain("published: true");
  });
  it("aksi berdampak terkunci persetujuan dan hapus bersifat soft-delete", () => {
    const actions = readFileSync("src/app/api/connector/v1/actions/route.ts", "utf8");
    expect(actions).toContain("x-sigit-approval");
    expect(actions).toContain("approvalNote");
    expect(actions).toContain("soft_delete");
    expect(actions).not.toMatch(/db\.delete\(/);
    const messages = readFileSync("src/app/api/connector/v1/messages/route.ts", "utf8");
    expect(messages).toContain("x-sigit-approval");
  });
  it("kunci hanya dari env, tidak ada rahasia tertanam", () => {
    const lib = readFileSync("src/lib/connector-api.ts", "utf8");
    expect(lib).toContain("SIGITADI_CONNECTOR_API_KEY");
    expect(lib).toContain("timingSafeEqual");
  });
});
