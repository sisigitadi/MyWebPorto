import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import {
  contactPayloadSchema,
  escapeHtml,
  parseRecipientEmails,
  resolveContactEmailConfig,
  sanitizeHeaderText,
  sendContactViaBrevo,
} from "@/lib/contact-brevo";
import { GET, POST } from "@/app/api/contact/route";

const ORIGINAL_BREVO_API_KEY = process.env.BREVO_API_KEY;
const ORIGINAL_RECIPIENT = process.env.CONTACT_RECIPIENT_EMAIL;

afterEach(() => {
  if (ORIGINAL_BREVO_API_KEY === undefined) delete process.env.BREVO_API_KEY;
  else process.env.BREVO_API_KEY = ORIGINAL_BREVO_API_KEY;

  if (ORIGINAL_RECIPIENT === undefined) delete process.env.CONTACT_RECIPIENT_EMAIL;
  else process.env.CONTACT_RECIPIENT_EMAIL = ORIGINAL_RECIPIENT;

  vi.restoreAllMocks();
});

describe("contactPayloadSchema & sanitizers", () => {
  it("menerima payload valid dan memangkas spasi", () => {
    const parsed = contactPayloadSchema.safeParse({
      name: "  Budi Santoso  ",
      email: "  budi@example.com ",
      subject: " Kerja Sama ",
      message: "Halo, ingin diskusi proyek.",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.name).toBe("Budi Santoso");
      expect(parsed.data.email).toBe("budi@example.com");
      expect(parsed.data.website).toBe("");
    }
  });

  it("menolak email tidak valid, field kosong, dan pesan >5000 karakter", () => {
    expect(
      contactPayloadSchema.safeParse({
        name: "",
        email: "budi@example.com",
        subject: "Tes",
        message: "Halo",
      }).success
    ).toBe(false);

    expect(
      contactPayloadSchema.safeParse({
        name: "Budi",
        email: "bukan-email",
        subject: "Tes",
        message: "Halo",
      }).success
    ).toBe(false);

    expect(
      contactPayloadSchema.safeParse({
        name: "Budi",
        email: "budi@example.com",
        subject: "Tes",
        message: "a".repeat(5001),
      }).success
    ).toBe(false);
  });

  it("membersihkan CR/LF pada header dan meng-escape HTML pada body", () => {
    expect(sanitizeHeaderText("Subjek\r\nBcc: evil@attacker.com")).toBe(
      "Subjek Bcc: evil@attacker.com"
    );
    expect(escapeHtml(`<script>alert("xss")</script> & 'ok'`)).toBe(
      "&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &#39;ok&#39;"
    );
  });
});

describe("sendContactViaBrevo", () => {
  it("mengembalikan 503 bila BREVO_API_KEY belum diisi atau placeholder", async () => {
    const resMissing = await sendContactViaBrevo(
      { name: "Budi", email: "budi@example.com", subject: "Hai", message: "Pesan" },
      { env: {} }
    );
    expect(resMissing).toEqual({
      ok: false,
      status: 503,
      error: "Layanan email kontak belum dikonfigurasi.",
    });

    const cfgPlaceholder = resolveContactEmailConfig({ BREVO_API_KEY: "xkeysib-xxxx" });
    expect(cfgPlaceholder.configured).toBe(false);
  });

  it("mengirim payload Brevo API v3 yang valid dengan replyTo pengirim", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ messageId: "<msg-123@brevo>" }), { status: 201 })
    );

    const res = await sendContactViaBrevo(
      {
        name: "Budi\r\nSantoso",
        email: "budi@example.com",
        subject: "Audit Keamanan",
        message: "Baris 1\n<script>alert(1)</script>",
      },
      {
        env: {
          BREVO_API_KEY: "xkeysib-real-secret-token",
          CONTACT_RECIPIENT_EMAIL: "x@sigitadi.id",
        },
        fetchImpl: fetchMock as unknown as typeof fetch,
      }
    );

    expect(res).toEqual({ ok: true, messageId: "<msg-123@brevo>" });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.brevo.com/v3/smtp/email");
    expect((init.headers as Record<string, string>)["api-key"]).toBe("xkeysib-real-secret-token");

    const sent = JSON.parse(String(init.body));
    expect(sent.sender).toEqual({ name: "SigitOS Mailer", email: "x@sigitadi.id" });
    expect(sent.to).toEqual([{ email: "x@sigitadi.id", name: "Sigit Adi" }]);
    expect(sent.bcc).toBeUndefined();
    expect(sent.replyTo).toEqual({ email: "budi@example.com", name: "Budi Santoso" });
    expect(sent.subject).toBe("[sigitadi.id] Audit Keamanan");
    expect(sent.textContent).toContain("Nama   : Budi Santoso");
    expect(sent.textContent).toContain("Email  : budi@example.com");
    expect(sent.textContent).toContain("Subjek : Audit Keamanan");
    expect(sent.textContent).toContain("Baris 1\n<script>alert(1)</script>");
    expect(sent.htmlContent).toBeUndefined();
  });

  it("mendukung multi-penerima CONTACT_RECIPIENT_EMAIL dan menduplikasi alamat dengan aman", async () => {
    expect(
      parseRecipientEmails(" x@sigitadi.id, si.sigitadi@gmail.com ; X@SIGITADI.ID, invalid ")
    ).toEqual(["x@sigitadi.id", "si.sigitadi@gmail.com"]);

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ messageId: "<msg-multi@brevo>" }), { status: 201 })
    );

    const res = await sendContactViaBrevo(
      { name: "Budi", email: "budi@example.com", subject: "Multi", message: "Halo" },
      {
        env: {
          BREVO_API_KEY: "xkeysib-real-secret-token",
          CONTACT_RECIPIENT_EMAIL: "x@sigitadi.id, si.sigitadi@gmail.com",
        },
        fetchImpl: fetchMock as unknown as typeof fetch,
      }
    );

    expect(res).toEqual({ ok: true, messageId: "<msg-multi@brevo>" });
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const sent = JSON.parse(String(init.body));
    expect(sent.sender).toEqual({ name: "SigitOS Mailer", email: "x@sigitadi.id" });
    expect(sent.to).toEqual([{ email: "x@sigitadi.id", name: "Sigit Adi" }]);
    expect(sent.bcc).toEqual([{ email: "si.sigitadi@gmail.com" }]);
  });

  it("mengembalikan 502 bila Brevo error dan tidak membocorkan API key", async () => {
    const secret = "xkeysib-super-secret-value";
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: "Unauthorized" }), { status: 401 })
    );

    const res = await sendContactViaBrevo(
      { name: "Budi", email: "budi@example.com", subject: "Hai", message: "Pesan" },
      {
        env: { BREVO_API_KEY: secret },
        fetchImpl: fetchMock as unknown as typeof fetch,
      }
    );

    expect(res).toEqual({
      ok: false,
      status: 502,
      error: "Gagal mengirim pesan melalui gateway email.",
    });
    expect(errSpy.mock.calls.flat().join(" ")).not.toContain(secret);
  });
});

describe("/api/contact route handler", () => {
  it("menolak GET dengan 405 Allow: POST", async () => {
    const res = await GET();
    expect(res.status).toBe(405);
    expect(res.headers.get("allow")).toBe("POST");
  });

  it("honeypot terisi membalas 200 diam-diam tanpa memanggil Brevo", async () => {
    process.env.BREVO_API_KEY = "xkeysib-real-key";
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    const req = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "203.0.113.10" },
      body: JSON.stringify({
        name: "Spam Bot",
        email: "bot@example.com",
        subject: "Buy links",
        message: "Spam payload",
        website: "https://spam.example.com",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("menerapkan rate limit 429 setelah 5 request dari IP yang sama", async () => {
    process.env.BREVO_API_KEY = "xkeysib-real-key";
    vi.spyOn(globalThis, "fetch").mockImplementation(
      async () => new Response(JSON.stringify({ messageId: "<id@brevo>" }), { status: 201 })
    );

    const ip = "203.0.113.99";
    for (let i = 0; i < 5; i++) {
      const req = new NextRequest("http://localhost:3000/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": ip },
        body: JSON.stringify({
          name: "Pengirim",
          email: "user@example.com",
          subject: `Subjek ${i}`,
          message: "Pesan valid",
        }),
      });
      const res = await POST(req);
      expect(res.status).toBe(200);
    }

    const blockedReq = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": ip },
      body: JSON.stringify({
        name: "Pengirim",
        email: "user@example.com",
        subject: "Subjek 6",
        message: "Pesan ke-6",
      }),
    });
    const blockedRes = await POST(blockedReq);
    expect(blockedRes.status).toBe(429);
    expect(blockedRes.headers.get("retry-after")).toBeTruthy();
  });
});
