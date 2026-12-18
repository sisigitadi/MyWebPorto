import { NextRequest, NextResponse } from "next/server";
import { recordVisitorHit, VISITOR_ANALYTICS_ENABLED } from "@/lib/visitor-analytics";
import { rateLimit, cleanupRateLimits } from "@/lib/rate-limit";
import { extractClientIp } from "@/lib/client-ip";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  if (!VISITOR_ANALYTICS_ENABLED) {
    return NextResponse.json(
      { ok: true, disabled: true },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const ip = extractClientIp(req.headers);
    const rl = rateLimit(`visitor-hit:${ip}`, 15, 60_000);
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
      // payload kosong tetap diperbolehkan
    }

    const res = await recordVisitorHit(req.headers, payload);
    return NextResponse.json(res, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { ok: false },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
    },
  });
}
