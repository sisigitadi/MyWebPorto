import { NextRequest } from "next/server";
import { getArticles, getProducts } from "@/lib/actions";
import { auditConnector, connectorJson, guardConnector } from "@/lib/connector-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Kesehatan katalog: gambar/tautan Beli produk & gambar artikel yang kosong
 * atau bukan https. Pemeriksaan tautan hidup penuh tetap tugas monitor
 * terjadwal (butuh membuka halaman partner), di sini yang struktural saja.
 */
export async function GET(req: NextRequest) {
  const denied = guardConnector(req, 30);
  if (denied) return denied;
  const issues: { kind: string; slug: string; problem: string }[] = [];

  const [products, articles] = await Promise.all([getProducts(), getArticles()]);
  for (const p of products) {
    const slug = p.slug || p.title;
    if (!p.thumbnailUrl) issues.push({ kind: "toko", slug, problem: "gambar kosong" });
    else if (!p.thumbnailUrl.startsWith("https://") && !p.thumbnailUrl.startsWith("/"))
      issues.push({ kind: "toko", slug, problem: "gambar bukan https/lokal" });
    if (!p.ctaUrl) issues.push({ kind: "toko", slug, problem: "tautan Beli kosong" });
    else if (!p.ctaUrl.startsWith("https://"))
      issues.push({ kind: "toko", slug, problem: "tautan Beli bukan https" });
    if (!p.priceFormatted) issues.push({ kind: "toko", slug, problem: "harga kosong" });
  }
  for (const a of articles) {
    if (!a.imageUrl) issues.push({ kind: "artikel", slug: a.slug, problem: "gambar kosong" });
    if (!a.summary) issues.push({ kind: "artikel", slug: a.slug, problem: "ringkasan kosong" });
  }

  await auditConnector("connector.read", "health", `${issues.length} masalah`);
  return connectorJson({ ok: true, healthy: issues.length === 0, issues });
}
