import { createHash, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { db, isDbConnected } from "@/db";
import * as schema from "@/db/schema";
import { extractClientIp } from "@/lib/client-ip";
import { cleanupRateLimits, rateLimit } from "@/lib/rate-limit";

/**
 * Connector API sigitadi.id — jalur resmi agent membaca data & membuat draft.
 *
 * Batas keras: TIDAK ada publish, hapus, atau ubah harga lewat jalur ini.
 * Draft selalu published=false; menayangkan tetap lewat admin + persetujuan
 * pemilik. Kunci hanya dari env SIGITADI_CONNECTOR_API_KEY (Vercel), tidak
 * pernah ditulis di repo/log. Tanpa kunci valid: fail-closed.
 */

export const CONNECTOR_ENV_KEY = "SIGITADI_CONNECTOR_API_KEY";
const MIN_KEY_LENGTH = 32;

function sha256(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

/** Perbandingan kunci constant-time (hash dulu agar panjang tak bocor). */
export function isValidConnectorKey(
  presented: string | null,
  expected: string | undefined
): boolean {
  if (!presented || !expected || expected.length < MIN_KEY_LENGTH) return false;
  return timingSafeEqual(sha256(presented), sha256(expected));
}

export function bearerToken(req: NextRequest): string | null {
  const header = req.headers.get("authorization") || "";
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match ? match[1].trim() : null;
}

export function connectorJson(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

/** Audit best-effort: aksi + slug saja, tanpa IP/kunci/data pribadi. */
export async function auditConnector(
  action: string,
  entity: string,
  entityId?: string
): Promise<void> {
  // Baca biasa tidak diaudit: monitor/dashboard membaca connector tiap
  // jam dan tiap baris audit = satu tulis DB + CPU function. Aksi yang
  // mengubah data dan pembacaan pesan pengunjung tetap diaudit penuh.
  if (action === "connector.read" && entity !== "messages") return;
  if (!isDbConnected) return;
  try {
    await db.insert(schema.auditLogs).values({
      action: action.slice(0, 60),
      entity: entity.slice(0, 40),
      entityId: entityId?.slice(0, 120) ?? null,
      actor: "connector",
      detail: "via connector API",
    });
  } catch {
    // Audit tidak boleh menggagalkan permintaan utama.
  }
}

/**
 * Gerbang semua endpoint connector: rate limit per IP lalu kunci bearer.
 * Mengembalikan NextResponse penolakan, atau null bila boleh lanjut.
 */
export function guardConnector(
  req: NextRequest,
  limitPerMinute: number
): NextResponse | null {
  const ip = extractClientIp(req.headers);
  const rl = rateLimit(`connector:${ip}`, limitPerMinute, 60_000);
  cleanupRateLimits();
  if (!rl.allowed) {
    return connectorJson(
      { ok: false, error: "Terlalu banyak permintaan, coba lagi sebentar." },
      429
    );
  }
  const expected = process.env[CONNECTOR_ENV_KEY];
  if (!expected || expected.length < MIN_KEY_LENGTH) {
    return connectorJson(
      { ok: false, error: "Connector belum diaktifkan pemilik situs." },
      503
    );
  }
  if (!isValidConnectorKey(bearerToken(req), expected)) {
    return connectorJson({ ok: false, error: "Kunci tidak valid." }, 401);
  }
  return null;
}
