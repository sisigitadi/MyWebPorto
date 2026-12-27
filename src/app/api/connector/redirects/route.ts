import { NextResponse } from "next/server";
import { parseStoredRedirects } from "@/lib/connector-redirects";
import { getSetting } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Daftar redirect dinamis aktif untuk dibaca proxy runtime.
 * Isinya memang publik (redirect yang berlaku untuk semua pengunjung),
 * jadi endpoint ini tanpa kunci; menulisnya tetap hanya lewat aksi
 * connector terkunci persetujuan pemilik.
 */
export async function GET() {
  const stored = await getSetting("connector_redirects").catch(() => null);
  return NextResponse.json(
    { redirects: parseStoredRedirects(stored) },
    { headers: { "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=3600" } }
  );
}
