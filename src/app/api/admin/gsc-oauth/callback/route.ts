import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/admin-auth";
import { exchangeGscCode, getGscOAuthConfig } from "@/lib/connector-gsc";
import { GSC_STATE_COOKIE, saveGscRefreshToken } from "@/lib/gsc-oauth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function back(req: NextRequest, status: string): NextResponse {
  const res = NextResponse.redirect(
    new URL(`/admin/analytics?gsc=${status}`, req.nextUrl.origin)
  );
  res.cookies.set(GSC_STATE_COOKIE, "", {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/api/admin/gsc-oauth",
    maxAge: 0,
  });
  return res;
}

function stateMatches(expected: string | undefined, actual: string | null): boolean {
  if (!expected || !actual) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(actual);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Callback persetujuan Google. Wajib sesi admin yang sama + state cocok.
 * Refresh token disimpan terenkripsi dan tidak pernah ditampilkan;
 * hasil akhir hanya status di halaman Analitik admin.
 */
export async function GET(req: NextRequest) {
  try {
    await verifyAdmin();
  } catch {
    return NextResponse.json({ ok: false, error: "Akses ditolak." }, { status: 403 });
  }
  const params = req.nextUrl.searchParams;
  if (params.get("error")) return back(req, "ditolak");
  if (!stateMatches(req.cookies.get(GSC_STATE_COOKIE)?.value, params.get("state"))) {
    return back(req, "gagal");
  }
  const code = params.get("code");
  const config = getGscOAuthConfig();
  if (!code || !config) return back(req, "gagal");
  try {
    const refreshToken = await exchangeGscCode(config, code);
    await saveGscRefreshToken(refreshToken);
    return back(req, "terhubung");
  } catch {
    // Detail kegagalan tidak dibocorkan ke URL/log bersama token.
    return back(req, "gagal");
  }
}
