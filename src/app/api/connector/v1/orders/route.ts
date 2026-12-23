import { NextRequest } from "next/server";
import { sql } from "drizzle-orm";
import { db, isDbConnected } from "@/db";
import { getProducts } from "@/lib/actions";
import { auditConnector, connectorJson, guardConnector } from "@/lib/connector-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Produk sendiri (masa depan): agregat order/pembayaran + stok.
 * Hanya angka gabungan — nama/telepon/email pembeli tidak pernah keluar.
 */
export async function GET(req: NextRequest) {
  const denied = guardConnector(req, 30);
  if (denied) return denied;
  let byStatus: { status: string; orders: number; totalAmount: number }[] = [];
  if (isDbConnected) {
    try {
      const result = await db.execute(sql`
        SELECT status, COUNT(*)::int AS orders, COALESCE(SUM(total_amount),0)::int AS total
        FROM orders GROUP BY status`);
      const rows = (Array.isArray(result) ? result : (result as { rows?: unknown[] }).rows || []) as
        { status: string; orders: number; total: number }[];
      byStatus = rows.map((r) => ({ status: r.status, orders: Number(r.orders), totalAmount: Number(r.total) }));
    } catch {
      byStatus = [];
    }
  }
  const stock = (await getProducts()).map((p) => ({ slug: p.slug, stock: p.stock ?? null }));
  await auditConnector("connector.read", "orders", "aggregate");
  return connectorJson({ ok: true, ordersByStatus: byStatus, stock });
}
