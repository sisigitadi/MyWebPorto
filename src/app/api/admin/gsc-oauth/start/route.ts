import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/admin-auth";
import {
  buildGscAuthUrl,
  getGscOAuthConfig,
  newGscOAuthState,
} from "@/lib/connector-gsc";
import { GSC_STATE_COOKIE } from "@/lib/gsc-oauth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";


/**
 * Mulai persetujuan OAuth Search Console (read-only). Hanya sesi admin
 * pemilik (proxy /api/admin + verifyAdmin). State anti-CSRF disimpan di
 * cookie httpOnly 10 menit dan dicocokkan di callback.
 */
export async function GET(req: NextRequest) {
  try {
    await verifyAdmin();
  } catch {
    // Navigasi tautan dari admin: kegagalan tampil sebagai pesan di
    // halaman Analitik, bukan JSON mentah atau diam.
    return NextResponse.redirect(
      new URL("/admin/analytics?gsc=gagal", req.nextUrl.origin)
    );
  }
  const config = getGscOAuthConfig();
  if (!config) {
    return NextResponse.redirect(
      new URL("/admin/analytics?gsc=env-belum", req.nextUrl.origin)
    );
  }
  const state = newGscOAuthState();
  const res = NextResponse.redirect(buildGscAuthUrl(config, state));
  res.cookies.set(GSC_STATE_COOKIE, state, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/api/admin/gsc-oauth",
    maxAge: 600,
  });
  return res;
}
