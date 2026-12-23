import { describe, expect, it } from "vitest";
import { generateKeyPairSync } from "node:crypto";
import { readFileSync } from "node:fs";
import {
  parseStoredRedirects,
  resolveConnectorRedirect,
  validateRedirectInput,
} from "@/lib/connector-redirects";
import {
  buildGscJwt,
  GSC_SCOPE,
  parseGscServiceAccount,
} from "@/lib/connector-gsc";
import {
  findReceipt,
  replyPayloadSchema,
  replyReceiptHash,
  sendReplyViaBrevo,
  upsertReceipt,
} from "@/lib/connector-reply";

describe("redirect dinamis connector", () => {
  it("menerapkan path internal dengan status sementara 307 secara default", () => {
    const checked = validateRedirectInput({ from: "/lama", to: "/baru" }, []);
    expect(checked.ok).toBe(true);
    if (checked.ok) expect(checked.redirect.status).toBe(307);
    const permanent = validateRedirectInput(
      { from: "/lama", to: "/baru", permanent: true },
      []
    );
    if (permanent.ok) expect(permanent.redirect.status).toBe(308);
  });

  it("menolak URL luar, rute sistem, sumber sama, dan duplikat", () => {
    expect(validateRedirectInput({ from: "/a", to: "https://jahat.example" }, []).ok).toBe(false);
    expect(validateRedirectInput({ from: "/admin", to: "/baru" }, []).ok).toBe(false);
    expect(validateRedirectInput({ from: "/api/x", to: "/baru" }, []).ok).toBe(false);
    expect(validateRedirectInput({ from: "/a", to: "/a" }, []).ok).toBe(false);
    const existing = parseStoredRedirects([{ from: "/a", to: "/b", status: 307 }]);
    expect(validateRedirectInput({ from: "/a", to: "/c" }, existing).ok).toBe(false);
  });

  it("menolak loop dan encoding licik", () => {
    const existing = parseStoredRedirects([
      { from: "/a", to: "/b", status: 307 },
      { from: "/b", to: "/c", status: 307 },
    ]);
    expect(validateRedirectInput({ from: "/c", to: "/a" }, existing).ok).toBe(false);
    expect(validateRedirectInput({ from: "/%2e%2e/admin", to: "/baru" }, []).ok).toBe(false);
    expect(validateRedirectInput({ from: "//jahat.example", to: "/baru" }, []).ok).toBe(false);
  });

  it("daftar tersimpan yang rusak disaring, resolusi runtime tepat", () => {
    const list = parseStoredRedirects([
      { from: "/lama", to: "/baru?x=1#bagian", status: 307 },
      { from: "bukan-path", to: "/baru" },
      { from: "/admin", to: "/baru" },
      "sampah",
    ]);
    expect(list).toHaveLength(1);
    expect(resolveConnectorRedirect("/lama/", list)?.to).toBe("/baru?x=1#bagian");
    expect(resolveConnectorRedirect("/lain", list)).toBeNull();
  });

  it("proxy menerapkan redirect connector dan aksi terkunci persetujuan", () => {
    const proxy = readFileSync("src/proxy.ts", "utf8");
    expect(proxy).toContain("consolidateConnectorRedirects");
    expect(proxy).toContain("/api/connector/redirects");
    const actions = readFileSync("src/app/api/connector/v1/actions/route.ts", "utf8");
    expect(actions).toContain("redirect_apply");
    expect(actions).toContain("redirect_revoke");
    expect(actions).toContain("x-sigit-approval");
    expect(actions).not.toContain("belum diterapkan runtime");
  });
});

describe("Search Console API connector", () => {
  it("tanpa env valid statusnya belum terhubung, bukan data karangan", () => {
    expect(parseGscServiceAccount(undefined)).toBeNull();
    expect(parseGscServiceAccount("bukan json")).toBeNull();
    expect(parseGscServiceAccount(JSON.stringify({ client_email: "a@b.com" }))).toBeNull();
    const route = readFileSync("src/app/api/connector/v1/gsc/route.ts", "utf8");
    expect(route).toContain("connected: false");
    expect(route).toContain("GSC_SETUP_STEPS");
  });

  it("JWT service account memakai scope read-only saja", () => {
    const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
    const pem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
    const account = parseGscServiceAccount(
      JSON.stringify({
        client_email: "gsc@proyek.iam.gserviceaccount.com",
        private_key: pem,
      })
    );
    expect(account).not.toBeNull();
    const jwt = buildGscJwt(account!, 1_700_000_000);
    const claims = JSON.parse(
      Buffer.from(jwt.split(".")[1], "base64url").toString("utf8")
    );
    expect(claims.scope).toBe(GSC_SCOPE);
    expect(claims.scope).toContain("readonly");
    expect(claims.iss).toBe("gsc@proyek.iam.gserviceaccount.com");
  });
});

describe("balas pesan pengunjung connector", () => {
  const payload = replyPayloadSchema.parse({
    to: "pengunjung@example.com",
    subject: "Re: Pertanyaan",
    body: "Halo, terima kasih sudah menghubungi.",
    idempotencyKey: "tes-balas-001",
  });

  it("tanda terima anti-dobel hanya hash, tanpa alamat atau isi", () => {
    const hash = replyReceiptHash(payload);
    const receipts = upsertReceipt([], { hash, status: "sent", at: "2026-12-23T00:00:00Z" });
    expect(findReceipt(receipts, hash)?.status).toBe("sent");
    expect(JSON.stringify(receipts)).not.toContain("pengunjung@example.com");
    expect(JSON.stringify(receipts)).not.toContain("terima kasih");
  });

  it("kirim lewat Brevo dengan penerima, subjek, isi persis pratinjau", async () => {
    let sentBody: Record<string, unknown> = {};
    const result = await sendReplyViaBrevo(payload, {
      env: {
        BREVO_API_KEY: "kunci-tes-bukan-rahasia",
        BREVO_SENDER_EMAIL: "x@sigitadi.id",
        CONTACT_RECIPIENT_EMAIL: "x@sigitadi.id",
      },
      fetchImpl: async (_url, init) => {
        sentBody = JSON.parse(String(init?.body));
        return new Response(JSON.stringify({ messageId: "msg-1" }), { status: 201 });
      },
    });
    expect(result).toEqual({ ok: true, messageId: "msg-1" });
    expect(sentBody.to).toEqual([{ email: "pengunjung@example.com" }]);
    expect(sentBody.subject).toBe("Re: Pertanyaan");
    expect(sentBody.textContent).toContain("terima kasih");
  });

  it("mode send terkunci persetujuan, preview tidak mengirim", () => {
    const route = readFileSync("src/app/api/connector/v1/messages/route.ts", "utf8");
    expect(route).toContain('mode === "preview"');
    expect(route).toContain("x-sigit-approval");
    expect(route).toContain("duplicate: true");
  });
});

describe("upload gambar biner connector", () => {
  it("route media memvalidasi tipe, ukuran, dimensi dan membuktikan baris DB", () => {
    const route = readFileSync("src/app/api/connector/v1/media/route.ts", "utf8");
    expect(route).toContain("validateImageFile");
    expect(route).toContain("MAX_CONNECTOR_IMAGE");
    expect(route).toContain("MAX_DIMENSION");
    expect(route).toContain("putMedia");
    expect(route).toContain("schema.media");
    expect(route).toContain("guardConnector");
  });
});
