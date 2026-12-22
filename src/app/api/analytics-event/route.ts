import { NextRequest, NextResponse } from "next/server";
import { recordAnalyticsEvent } from "@/lib/analytics-events";
import { rateLimit, cleanupRateLimits } from "@/lib/rate-limit";
import { extractClientIp } from "@/lib/client-ip";

export const runtime = "nodejs";

/** Catat satu klik berarti (Beli/CTA/klik keluar/buka detail). Selalu 200. */
export async function POST(req: NextRequest) {
  try {
    const ip = extractClientIp(req.headers);
    const rl = rateLimit(`analytics-event:${ip}`, 30, 60_000);
    cleanupRateLimits();
    if (!rl.allowed) {
      return NextResponse.json(
        { ok: true, rateLimited: true },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }
    let payload = {};
    try {
      payload = await req.json();
    } catch {
      // payload kosong: tidak ada yang dicatat
    }
    const res = await recordAnalyticsEvent(req.headers, payload);
    return NextResponse.json(res, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { ok: false },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }
}
