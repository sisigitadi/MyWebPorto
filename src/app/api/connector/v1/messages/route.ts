import { NextRequest } from "next/server";
import { auditConnector, connectorJson, guardConnector } from "@/lib/connector-api";
import {
  findReceipt,
  replyMailConfigured,
  replyPayloadSchema,
  replyReceiptHash,
  sendReplyViaBrevo,
  upsertReceipt,
  type ReplyReceipt,
} from "@/lib/connector-reply";
import { getSetting, setSetting } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Pesan pengunjung TIDAK disimpan di database situs — form kontak terkirim
 * ke email pemilik (Brevo/Formspree). GET jujur soal itu. POST adalah
 * jalur balasnya: mode "preview" menampilkan penerima/subjek/isi dan
 * status kesiapan tanpa mengirim; mode "send" mengirim lewat Brevo dan
 * hanya berjalan dengan persetujuan eksplisit Sigit per kirim (header
 * x-sigit-approval + approvalNote), anti-dobel via idempotencyKey.
 */

const RECEIPTS_KEY = "connector_reply_receipts";

export async function GET(req: NextRequest) {
  const denied = guardConnector(req, 10);
  if (denied) return denied;
  if (req.headers.get("x-sigit-approval") !== "yes") {
    return connectorJson(
      { ok: false, error: "Pesan pengunjung butuh persetujuan eksplisit Sigit." },
      403
    );
  }
  await auditConnector("connector.read", "messages", "tidak tersimpan di situs");
  return connectorJson({
    ok: true,
    storedOnSite: false,
    replyPath: "POST /api/connector/v1/messages mode preview lalu send (persetujuan per kirim)",
    mailConfigured: replyMailConfigured(),
    note: "Pesan form kontak masuk ke email pemilik, bukan database situs. Baca lewat email dengan persetujuan Sigit, balas lewat POST di endpoint ini.",
    messages: [],
  });
}

export async function POST(req: NextRequest) {
  const denied = guardConnector(req, 10);
  if (denied) return denied;

  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return connectorJson({ ok: false, error: "Body bukan JSON valid." }, 400);
  }
  const mode = body.mode === "send" ? "send" : "preview";
  const parsed = replyPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return connectorJson(
      { ok: false, error: parsed.error.issues[0]?.message || "Data balasan tidak valid." },
      400
    );
  }
  const payload = parsed.data;
  const hash = replyReceiptHash(payload);
  const receipts = await getSetting(RECEIPTS_KEY).catch(() => null);
  const existing = findReceipt(receipts, hash);

  if (mode === "preview") {
    return connectorJson({
      ok: true,
      mode,
      sent: false,
      mailConfigured: replyMailConfigured(),
      alreadySent: existing?.status === "sent",
      preview: {
        to: payload.to,
        toName: payload.toName || undefined,
        subject: payload.subject,
        body: payload.body,
        idempotencyKey: payload.idempotencyKey,
      },
      note: "Pratinjau saja, belum terkirim. Kirim butuh persetujuan eksplisit Sigit untuk penerima, subjek, dan isi persis ini.",
    });
  }

  const approvalNote =
    typeof body.approvalNote === "string" ? body.approvalNote.trim().slice(0, 300) : "";
  if (req.headers.get("x-sigit-approval") !== "yes" || !approvalNote) {
    return connectorJson(
      { ok: false, error: "Mengirim balasan butuh persetujuan eksplisit Sigit per kirim." },
      403
    );
  }
  if (existing?.status === "sent") {
    return connectorJson({
      ok: true,
      mode,
      sent: true,
      duplicate: true,
      messageId: existing.messageId,
      note: "Kunci idempotensi ini sudah pernah terkirim; tidak dikirim ulang.",
    });
  }
  if (
    existing?.status === "pending" &&
    Date.now() - new Date(existing.at).getTime() < 5 * 60_000
  ) {
    return connectorJson(
      { ok: false, error: "Pengiriman dengan kunci ini sedang berjalan; cek lagi sebentar, jangan kirim ulang." },
      409
    );
  }

  const pending: ReplyReceipt = { hash, status: "pending", at: new Date().toISOString() };
  await setSetting(RECEIPTS_KEY, upsertReceipt(receipts, pending));

  const result = await sendReplyViaBrevo(payload);
  const final: ReplyReceipt = result.ok
    ? { hash, status: "sent", at: new Date().toISOString(), messageId: result.messageId }
    : { hash, status: "failed", at: new Date().toISOString() };
  const latest = await getSetting(RECEIPTS_KEY).catch(() => receipts);
  await setSetting(RECEIPTS_KEY, upsertReceipt(latest, final));
  await auditConnector(
    result.ok ? "connector.reply_sent" : "connector.reply_failed",
    "messages",
    hash.slice(0, 16)
  );

  if (!result.ok) {
    return connectorJson({ ok: false, sent: false, error: result.error }, result.status);
  }
  return connectorJson({
    ok: true,
    mode,
    sent: true,
    duplicate: false,
    messageId: result.messageId,
    to: payload.to,
    subject: payload.subject,
  });
}
