/**
 * Balas pesan pengunjung lewat connector — server-only.
 *
 * Pesan masuk form kontak tidak disimpan di database situs (masuk email
 * pemilik), jadi balasan dirancang dari data yang agent baca di email
 * dengan persetujuan pemilik: penerima, subjek, isi. Jalur kirim memakai
 * Brevo yang sama dengan form kontak. Anti-dobel: kunci idempotensi
 * dicatat sebagai tanda terima (hash saja, tanpa alamat/isi) sebelum
 * kirim; kunci yang sudah terkirim tidak pernah dikirim ulang.
 */
import { createHash } from "node:crypto";
import { z } from "zod";
import {
  resolveContactEmailConfig,
  sanitizeHeaderText,
} from "@/lib/contact-brevo";

const BREVO_EMAIL_API_URL = "https://api.brevo.com/v3/smtp/email";

export const replyPayloadSchema = z.object({
  to: z.string().trim().email("Alamat penerima tidak valid.").max(254),
  toName: z.string().trim().max(120).optional().default(""),
  subject: z.string().trim().min(1).max(200),
  body: z.string().trim().min(1).max(5000),
  idempotencyKey: z
    .string()
    .trim()
    .min(8)
    .max(120)
    .regex(/^[A-Za-z0-9._-]+$/, "idempotencyKey hanya huruf, angka, titik, strip, garis bawah."),
});

export type ReplyPayload = z.infer<typeof replyPayloadSchema>;

/** Hash tanda terima: mengikat kunci ke isi persisnya, tanpa menyimpan PII. */
export function replyReceiptHash(payload: ReplyPayload): string {
  return createHash("sha256")
    .update(
      [payload.idempotencyKey, payload.to.toLowerCase(), payload.subject, payload.body].join("\n"),
      "utf8"
    )
    .digest("hex");
}

export interface ReplyReceipt {
  hash: string;
  status: "pending" | "sent" | "failed";
  at: string;
  messageId?: string;
}

export function findReceipt(
  receipts: unknown,
  hash: string
): ReplyReceipt | null {
  if (!Array.isArray(receipts)) return null;
  const found = receipts.find(
    (r) => r && typeof r === "object" && (r as ReplyReceipt).hash === hash
  );
  return (found as ReplyReceipt) ?? null;
}

export function upsertReceipt(
  receipts: unknown,
  receipt: ReplyReceipt
): ReplyReceipt[] {
  const list = (Array.isArray(receipts) ? receipts : []).filter(
    (r) => r && typeof r === "object" && (r as ReplyReceipt).hash !== receipt.hash
  ) as ReplyReceipt[];
  // Simpan 200 tanda terima terakhir saja; cukup untuk anti-dobel praktis.
  return [...list, receipt].slice(-200);
}

export type SendReplyResult =
  | { ok: true; messageId?: string }
  | { ok: false; status: 502 | 503; error: string };

export function replyMailConfigured(
  env: Record<string, string | undefined> = process.env
): boolean {
  return resolveContactEmailConfig(env).configured;
}

/** Kirim satu balasan teks polos dari alamat situs, reply-to ke pemilik. */
export async function sendReplyViaBrevo(
  payload: ReplyPayload,
  options: {
    env?: Record<string, string | undefined>;
    fetchImpl?: typeof fetch;
  } = {}
): Promise<SendReplyResult> {
  const config = resolveContactEmailConfig(options.env);
  if (!config.configured) {
    return { ok: false, status: 503, error: "Layanan email (Brevo) belum dikonfigurasi di server." };
  }
  const fetchFn = options.fetchImpl ?? fetch;
  try {
    const res = await fetchFn(BREVO_EMAIL_API_URL, {
      method: "POST",
      headers: {
        "api-key": config.apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        sender: { name: "Sigit Adi Irianto", email: config.senderEmail },
        to: [
          {
            email: sanitizeHeaderText(payload.to),
            ...(payload.toName ? { name: sanitizeHeaderText(payload.toName) } : {}),
          },
        ],
        replyTo: { email: config.recipientEmail, name: "Sigit Adi Irianto" },
        subject: sanitizeHeaderText(payload.subject),
        textContent: payload.body.trim(),
        tags: ["connector-reply"],
      }),
    });
    if (!res.ok) {
      console.error(`[connector-reply] Brevo API returned HTTP ${res.status}`);
      return { ok: false, status: 502, error: "Gagal mengirim balasan melalui gateway email." };
    }
    const data = (await res.json().catch(() => ({}))) as { messageId?: string };
    return {
      ok: true,
      ...(typeof data.messageId === "string" ? { messageId: data.messageId } : {}),
    };
  } catch (err) {
    console.error(
      `[connector-reply] Brevo request failed: ${err instanceof Error ? err.name : "UnknownError"}`
    );
    return { ok: false, status: 502, error: "Gagal mengirim balasan melalui gateway email." };
  }
}
