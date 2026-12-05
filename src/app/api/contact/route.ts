import { NextRequest, NextResponse } from "next/server";
import { contactPayloadSchema, sendContactViaBrevo } from "@/lib/contact-brevo";
import { cleanupRateLimits, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const POST_LIMIT = 5;
const POST_WINDOW_MS = 10 * 60_000;
const MAX_BODY_BYTES = 16_000;

function clientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

/** Menolak metode GET secara eksplisit agar kontrak endpoint jelas. */
export async function GET() {
  return NextResponse.json(
    { error: "Method Not Allowed" },
    { status: 405, headers: { Allow: "POST" } }
  );
}

/** Menerima pengiriman form kontak publik dan meneruskannya ke Brevo API v3. */
export async function POST(req: NextRequest) {
  const ip = clientIp(req);
  const rl = rateLimit(`contact:${ip}`, POST_LIMIT, POST_WINDOW_MS);
  cleanupRateLimits();

  if (!rl.allowed) {
    const retryAfterSec = Math.max(1, Math.ceil(rl.resetInMs / 1000));
    return NextResponse.json(
      { error: "Terlalu banyak percobaan pengiriman. Silakan coba beberapa menit lagi." },
      { status: 429, headers: { "Retry-After": String(retryAfterSec) } }
    );
  }

  const contentLengthHeader = req.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredSize = Number(contentLengthHeader);
    if (Number.isFinite(declaredSize) && declaredSize > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "Payload terlalu besar." }, { status: 413 });
    }
  }

  let rawText = "";
  try {
    rawText = await req.text();
  } catch {
    return NextResponse.json({ error: "Gagal membaca isi permintaan." }, { status: 400 });
  }

  if (Buffer.byteLength(rawText, "utf8") > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Payload terlalu besar." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(rawText);
  } catch {
    return NextResponse.json({ error: "Format JSON tidak valid." }, { status: 400 });
  }

  const parsed = contactPayloadSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || "Data formulir tidak valid.";
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  // Honeypot terisi oleh bot → balas 200 diam-diam tanpa memanggil Brevo.
  if (parsed.data.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const result = await sendContactViaBrevo(parsed.data);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({ ok: true, messageId: result.messageId });
}
