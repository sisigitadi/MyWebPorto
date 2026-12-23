import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  parseStoredRedirects,
  resolveConnectorRedirect,
  validateRedirectInput,
} from "@/lib/connector-redirects";
import {
  buildGscAuthUrl,
  decryptGscRefreshToken,
  encryptGscRefreshToken,
  exchangeGscCode,
  getGscOAuthConfig,
  GSC_REDIRECT_URI,
  GSC_SCOPE,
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

describe("Search Console API connector (OAuth pemilik, read-only)", () => {
  const config = {
    clientId: "123-abc.apps.googleusercontent.com",
    clientSecret: "secret-tes-panjang",
  };

  it("tanpa env OAuth lengkap statusnya belum terhubung, bukan data karangan", () => {
    expect(getGscOAuthConfig({})).toBeNull();
    expect(getGscOAuthConfig({ GSC_OAUTH_CLIENT_ID: "bukan-client-id" })).toBeNull();
    expect(
      getGscOAuthConfig({
        GSC_OAUTH_CLIENT_ID: config.clientId,
        GSC_OAUTH_CLIENT_SECRET: config.clientSecret,
      })
    ).toEqual(config);
    const route = readFileSync("src/app/api/connector/v1/gsc/route.ts", "utf8");
    expect(route).toContain("connected: false");
    expect(route).toContain("GSC_SETUP_STEPS");
    expect(route).not.toContain("GSC_SERVICE_ACCOUNT_JSON");
  });

  it("URL persetujuan hanya meminta scope read-only + state anti-CSRF", () => {
    const url = new URL(buildGscAuthUrl(config, "state-tes"));
    expect(url.searchParams.get("scope")).toBe(GSC_SCOPE);
    expect(url.searchParams.get("scope")).toContain("readonly");
    expect(url.searchParams.get("redirect_uri")).toBe(GSC_REDIRECT_URI);
    expect(url.searchParams.get("access_type")).toBe("offline");
    expect(url.searchParams.get("state")).toBe("state-tes");
    const start = readFileSync("src/app/api/admin/gsc-oauth/start/route.ts", "utf8");
    expect(start).toContain("verifyAdmin");
    expect(start).toContain("httpOnly: true");
    const callback = readFileSync(
      "src/app/api/admin/gsc-oauth/callback/route.ts",
      "utf8"
    );
    expect(callback).toContain("verifyAdmin");
    expect(callback).toContain("timingSafeEqual");
  });

  it("tombol Hubungkan adalah tautan, bukan form (CSP form-action 'self' memblokir redirect form ke Google)", () => {
    const page = readFileSync("src/app/admin/analytics/page.tsx", "utf8");
    expect(page).not.toContain('action="/api/admin/gsc-oauth/start"');
    expect(page).toContain("GscConnectButton");
    const button = readFileSync(
      "src/components/admin/gsc-connect-button.tsx",
      "utf8"
    );
    expect(button).toContain('href="/api/admin/gsc-oauth/start"');
    expect(button).toContain("Membuka layar izin Google");
    expect(button).toContain('role="alert"');
    const start = readFileSync(
      "src/app/api/admin/gsc-oauth/start/route.ts",
      "utf8"
    );
    expect(start).toContain("/admin/analytics?gsc=gagal");
  });

  it("refresh token tersimpan terenkripsi dan hanya terbuka dengan secret yang sama", () => {
    const stored = encryptGscRefreshToken("refresh-token-rahasia", config.clientSecret);
    expect(JSON.stringify(stored)).not.toContain("refresh-token-rahasia");
    expect(decryptGscRefreshToken(stored, config.clientSecret)).toBe(
      "refresh-token-rahasia"
    );
    expect(decryptGscRefreshToken(stored, "secret-lain-panjang")).toBeNull();
    expect(decryptGscRefreshToken(null, config.clientSecret)).toBeNull();
  });

  it("tukar code menolak izin lebih luas dari read-only", async () => {
    const fetchImpl = async () =>
      new Response(
        JSON.stringify({
          refresh_token: "token",
          scope: "https://www.googleapis.com/auth/webmasters",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    await expect(
      exchangeGscCode(config, "code-tes", fetchImpl as typeof fetch)
    ).rejects.toThrow(/read-only/);
    const okFetch = async () =>
      new Response(
        JSON.stringify({ refresh_token: "token-ok", scope: GSC_SCOPE }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    await expect(
      exchangeGscCode(config, "code-tes", okFetch as typeof fetch)
    ).resolves.toBe("token-ok");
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
