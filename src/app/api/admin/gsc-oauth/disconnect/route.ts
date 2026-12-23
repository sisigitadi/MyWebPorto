import { NextRequest, NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/admin-auth";
import { disconnectGsc } from "@/lib/gsc-oauth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Putuskan Search Console: cabut token di Google + hapus simpanan. Admin saja. */
export async function POST(req: NextRequest) {
  try {
    await verifyAdmin();
  } catch {
    return NextResponse.json({ ok: false, error: "Akses ditolak." }, { status: 403 });
  }
  await disconnectGsc();
  return NextResponse.redirect(
    new URL("/admin/analytics?gsc=terputus", req.nextUrl.origin),
    303
  );
}
