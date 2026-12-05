import { z } from "zod";
import { isPlaceholderKey } from "@/lib/env";

const BREVO_EMAIL_API_URL = "https://api.brevo.com/v3/smtp/email";
const REQUEST_TIMEOUT_MS = 10_000;

export const contactPayloadSchema = z.object({
  name: z.string().trim().min(1, "Nama wajib diisi.").max(120, "Nama maksimal 120 karakter."),
  email: z.string().trim().email("Alamat email tidak valid.").max(254, "Email terlalu panjang."),
  subject: z.string().trim().min(1, "Subjek wajib diisi.").max(200, "Subjek maksimal 200 karakter."),
  message: z.string().trim().min(1, "Pesan wajib diisi.").max(5000, "Pesan maksimal 5000 karakter."),
  website: z.string().max(200).optional().default(""),
});

export type ContactPayload = z.infer<typeof contactPayloadSchema>;

export interface ContactEmailConfig {
  apiKey: string;
  senderEmail: string;
  senderName: string;
  recipientEmail: string;
  configured: boolean;
}

export type SendContactResult =
  | { ok: true; messageId?: string }
  | { ok: false; status: 502 | 503; error: string };

/** Menghapus CR/LF agar header email (subjek, nama, replyTo) aman dari header injection. */
export function sanitizeHeaderText(value: string): string {
  return value.replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim();
}

/** Escape karakter HTML dasar untuk mencegah injeksi markup pada body email HTML. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Membaca konfigurasi mailer Brevo dari environment (server-only untuk apiKey). */
export function resolveContactEmailConfig(
  env: Record<string, string | undefined> = process.env
): ContactEmailConfig {
  const apiKey = (env.BREVO_API_KEY || "").trim();
  const recipientEmail = (
    env.CONTACT_RECIPIENT_EMAIL ||
    env.NEXT_PUBLIC_CONTACT_RECIPIENT_EMAIL ||
    "x@sigitadi.id"
  ).trim();
  const senderEmail = (env.BREVO_SENDER_EMAIL || recipientEmail || "x@sigitadi.id").trim();
  const senderName = sanitizeHeaderText(env.BREVO_SENDER_NAME || "SigitOS Mailer") || "SigitOS Mailer";

  return {
    apiKey,
    senderEmail,
    senderName,
    recipientEmail,
    configured: Boolean(apiKey) && !isPlaceholderKey(apiKey),
  };
}

/** Mengirim pesan formulir kontak ke inbox pemilik melalui Brevo Transactional Email API v3. */
export async function sendContactViaBrevo(
  payload: Pick<ContactPayload, "name" | "email" | "subject" | "message">,
  options: {
    env?: Record<string, string | undefined>;
    fetchImpl?: typeof fetch;
  } = {}
): Promise<SendContactResult> {
  const config = resolveContactEmailConfig(options.env);
  if (!config.configured) {
    return {
      ok: false,
      status: 503,
      error: "Layanan email kontak belum dikonfigurasi.",
    };
  }

  const cleanName = sanitizeHeaderText(payload.name);
  const cleanEmail = sanitizeHeaderText(payload.email);
  const cleanSubject = sanitizeHeaderText(payload.subject);
  const cleanMessage = payload.message.trim();

  const textContent = [
    "Pesan baru dari formulir kontak sigitadi.id",
    "----------------------------------------",
    `Nama   : ${cleanName}`,
    `Email  : ${cleanEmail}`,
    `Subjek : ${cleanSubject}`,
    "",
    cleanMessage,
  ].join("\n");

  const htmlMessage = escapeHtml(cleanMessage).replace(/\r?\n/g, "<br />");
  const htmlContent = `
    <div style="font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; color: #111827; line-height: 1.6;">
      <h2 style="margin: 0 0 12px; font-size: 16px;">Pesan Baru — SigitOS Mailer (sigitadi.id)</h2>
      <table style="border-collapse: collapse; margin-bottom: 16px; font-size: 13px;">
        <tr><td style="padding: 4px 12px 4px 0; font-weight: bold;">Nama</td><td>${escapeHtml(cleanName)}</td></tr>
        <tr><td style="padding: 4px 12px 4px 0; font-weight: bold;">Email</td><td>${escapeHtml(cleanEmail)}</td></tr>
        <tr><td style="padding: 4px 12px 4px 0; font-weight: bold;">Subjek</td><td>${escapeHtml(cleanSubject)}</td></tr>
      </table>
      <div style="padding: 12px 14px; border: 1px solid #d1d5db; background: #f9fafb; font-size: 13px;">
        ${htmlMessage}
      </div>
    </div>
  `.trim();

  const fetchFn = options.fetchImpl ?? fetch;

  try {
    const res = await fetchFn(BREVO_EMAIL_API_URL, {
      method: "POST",
      headers: {
        "api-key": config.apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      body: JSON.stringify({
        sender: { name: config.senderName, email: config.senderEmail },
        to: [{ email: config.recipientEmail, name: "Sigit Adi" }],
        replyTo: { email: cleanEmail, name: cleanName },
        subject: `[sigitadi.id] ${cleanSubject}`,
        textContent,
        htmlContent,
      }),
    });

    if (!res.ok) {
      console.error(`[contact] Brevo API returned HTTP ${res.status}`);
      return {
        ok: false,
        status: 502,
        error: "Gagal mengirim pesan melalui gateway email.",
      };
    }

    const data = (await res.json().catch(() => ({}))) as { messageId?: string };
    return {
      ok: true,
      ...(typeof data.messageId === "string" ? { messageId: data.messageId } : {}),
    };
  } catch (err) {
    const reason = err instanceof Error ? err.name : "UnknownError";
    console.error(`[contact] Brevo request failed: ${reason}`);
    return {
      ok: false,
      status: 502,
      error: "Gagal mengirim pesan melalui gateway email.",
    };
  }
}
