import { z } from "zod";
import { isPlaceholderKey } from "@/lib/env";

const BREVO_EMAIL_API_URL = "https://api.brevo.com/v3/smtp/email";
const REQUEST_TIMEOUT_MS = 10_000;
const emailValidator = z.string().email();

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
  recipientEmails: string[];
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

/** Mem-parsing daftar email penerima dipisahkan koma/titik koma dan menduplikasinya secara aman. */
export function parseRecipientEmails(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const part of raw.split(/[,;]/)) {
    const clean = sanitizeHeaderText(part);
    if (!clean || !emailValidator.safeParse(clean).success) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
  }

  return result.length > 0 ? result : ["x@sigitadi.id"];
}

/** Membaca konfigurasi mailer Brevo dari environment (server-only untuk apiKey). */
export function resolveContactEmailConfig(
  env: Record<string, string | undefined> = process.env
): ContactEmailConfig {
  const apiKey = (env.BREVO_API_KEY || "").trim();
  const recipientEmails = parseRecipientEmails(
    env.CONTACT_RECIPIENT_EMAIL || env.NEXT_PUBLIC_CONTACT_RECIPIENT_EMAIL || "x@sigitadi.id"
  );
  const recipientEmail = recipientEmails[0];
  const senderEmail =
    sanitizeHeaderText(
      env.BREVO_SENDER_EMAIL || env.NEXT_PUBLIC_CONTACT_RECIPIENT_EMAIL || recipientEmail || "x@sigitadi.id"
    ) || "x@sigitadi.id";
  const senderName = sanitizeHeaderText(env.BREVO_SENDER_NAME || "SigitOS Mailer") || "SigitOS Mailer";

  return {
    apiKey,
    senderEmail,
    senderName,
    recipientEmail,
    recipientEmails,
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

  // Kirim plain-text saja (tanpa htmlContent) agar Brevo tidak menyisipkan
  // pixel pelacakan gambar/link tracking yang memicu skor SpamAssassin.
  const textContent = [
    "Pesan baru dari formulir kontak sigitadi.id",
    "----------------------------------------",
    `Nama   : ${cleanName}`,
    `Email  : ${cleanEmail}`,
    `Subjek : ${cleanSubject}`,
    "",
    cleanMessage,
  ].join("\n");

  const fetchFn = options.fetchImpl ?? fetch;
  // Hanya alamat utama (mis. x@sigitadi.id) yang ditaruh di `to`; penerima
  // tambahan (mis. Gmail cadangan) dikirim lewat `bcc` agar header `To:`
  // tetap menunjuk ke x@sigitadi.id sehingga fitur "Reply from the same
  // address" di Gmail otomatis membalas memakai x@sigitadi.id.
  const [primaryRecipient, ...bccRecipients] = config.recipientEmails;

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
        to: [{ email: primaryRecipient, name: "Sigit Adi" }],
        ...(bccRecipients.length > 0
          ? { bcc: bccRecipients.map((email) => ({ email })) }
          : {}),
        replyTo: { email: cleanEmail, name: cleanName },
        subject: `[sigitadi.id] ${cleanSubject}`,
        textContent,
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
