import { NextRequest } from "next/server";
import { getIndexNowKey } from "@/lib/indexnow";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * File verifikasi IndexNow: GET /{key}.txt
 *
 * Protokol IndexNow mensyaratkan host menyajikan `{key}.txt` di root yang
 * isinya persis key. Melayaninya dinamis (bukan file statis) agar rotasi key
 * dari /admin/seo langsung efektif tanpa tambah file statis / redeploy.
 *
 * Hanya respons 200 bila nama path persis `{key}.txt` dengan key efektif —
 * path asing tetap 404, jadi route ini tidak menjadi "catch-all" yang bocor.
 * File statis lama di public/ (bila ada) tetas diutamakan Next.js untuk nama
 * yang sama, jadi tidak ada regresi pada key yang sudah berjalan.
 */
export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ indexnowKey: string }> }
): Promise<Response> {
  const { indexnowKey } = await ctx.params;
  // Route dinamis ini menangkap semua path satu segmen. Hanya file .txt
  // yang urusan IndexNow; path lain adalah 404 biasa dan harus tampil
  // sebagai halaman 404 OS (src/app/not-found.tsx), bukan plain text.
  if (!indexnowKey.endsWith(".txt")) {
    // notFound() di route handler menghasilkan 404 kosong, jadi halaman
    // 404 OS disajikan sebagai HTML langsung (template yang sama dengan
    // src/app/not-found.tsx: max-w-md, H1, CTA pulang 44px).
    return new Response(
      `<!doctype html><html lang="id"><head><meta charset="utf-8">` +
        `<meta name="viewport" content="width=device-width, initial-scale=1">` +
        `<title>Halaman tidak ditemukan — Sigit Adi Irianto</title>` +
        `<meta name="robots" content="noindex"></head>` +
        `<body style="margin:0;min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:1rem;box-sizing:border-box;background:#0a1631;font-family:system-ui,sans-serif">` +
        `<main style="width:100%;max-width:28rem;background:#f3f2ee;color:#1a1a2e;border:2px solid #555;padding:2rem;text-align:center;box-shadow:6px 6px 0 rgba(0,0,0,.45)">` +
        `<p style="font-family:monospace;font-size:11px;font-weight:700;letter-spacing:.15em;color:#555;margin:0 0 1rem">SIGIT_OS // 404</p>` +
        `<h1 style="font-size:1.5rem;margin:0 0 1rem">Halaman tidak ditemukan</h1>` +
        `<p style="font-size:.875rem;line-height:1.6;color:#444;margin:0 0 1.5rem">Alamat yang dibuka tidak ada di workstation ini. Kembali ke Desktop OS untuk membuka profil, layanan, proyek, artikel, dan sertifikat.</p>` +
        `<a href="/" style="display:inline-flex;align-items:center;min-height:44px;padding:.5rem 1rem;background:#cfcdc8;color:#1a1a2e;border:2px outset #fff;font-family:monospace;font-size:.75rem;font-weight:700;text-decoration:none">Kembali ke Desktop OS</a>` +
        `</main></body></html>`,
      {
        status: 404,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      }
    );
  }
  const key = await getIndexNowKey();
  if (!key || indexnowKey !== `${key}.txt`) {
    return new Response("Not Found", { status: 404 });
  }
  return new Response(key, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      // Key bisa diganti kapan saja — jangan di-cache di tepi (edge/CDN).
      "Cache-Control": "no-store",
    },
  });
}
