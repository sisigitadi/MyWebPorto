// Runtime dynamic agar tidak membekukan fallback DUMMY_* saat next build;
// CDN edge caching dikendalikan header Cache-Control di bawah.
export const dynamic = "force-dynamic";

import { buildSitemapEntries, serializeSitemap } from "@/lib/sitemap-entries";

/**
 * Sitemap publik — GET /sitemap.xml.
 *
 * Route handler biasa (bukan metadata route sitemap.ts) supaya header cache
 * benar-benar terkendali: metadata route Next menimpa Cache-Control menjadi
 * max-age=0, must-revalidate, sehingga setiap fetch Googlebot memukul
 * function + DB dan cold start bisa terbaca "unreachable" di GSC. Di sini
 * CDN menyimpan salinan 5 menit dan menyajikan stale sampai 1 hari sambil
 * revalidasi, jadi origin lambat tidak membuat sitemap gagal diambil.
 * Matcher proxy sudah mengecualikan .xml dari clerkMiddleware.
 */
export async function GET() {
  try {
    const entries = await buildSitemapEntries();
    return new Response(serializeSitemap(entries), {
      headers: {
        "Content-Type": "application/xml",
        "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=86400",
      },
    });
  } catch {
    // 503 (bukan sitemap kosong/minimal): Google mempertahankan salinan
    // terakhir dan mencoba lagi, bukan mengira URL-URL hilang.
    return new Response("Service Unavailable", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}
