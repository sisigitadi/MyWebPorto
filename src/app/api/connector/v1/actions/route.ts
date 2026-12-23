import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db, isDbConnected } from "@/db";
import * as schema from "@/db/schema";
import { auditConnector, connectorJson, guardConnector } from "@/lib/connector-api";
import { bustSiteDataCache } from "@/lib/data-cache";
import { getSetting, setSetting } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Aksi berdampak — HANYA dengan persetujuan eksplisit Sigit per aksi.
 *
 * Gerbang berlapis: (1) helper connector menolak tanpa flag persetujuan yang
 * hanya boleh dipakai setelah Sigit bilang ya di chat (kartu persetujuan
 * Muse untuk metode tulis), (2) endpoint ini menolak tanpa header
 * x-sigit-approval: yes + approvalNote, (3) semua tercatat di audit log.
 * Hapus = soft-delete (slug diganti akhiran --deleted-<waktu>, published
 * false) sehingga bisa dipulihkan lewat action restore.
 */

const SETTINGS_ALLOWLIST = ["os_apps", "ui_strings", "features"];
const TABLES = {
  article: schema.articles,
  product: schema.products,
  project: schema.projects,
  certificate: schema.certificates,
} as const;
type Kind = keyof typeof TABLES;

function str(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function POST(req: NextRequest) {
  const denied = guardConnector(req, 10);
  if (denied) return denied;
  if (!isDbConnected) return connectorJson({ ok: false, error: "Database tidak terhubung." }, 503);

  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return connectorJson({ ok: false, error: "Body bukan JSON valid." }, 400);
  }
  const approvalNote = str(body.approvalNote, 300);
  if (req.headers.get("x-sigit-approval") !== "yes" || !approvalNote) {
    return connectorJson(
      { ok: false, error: "Aksi ini butuh persetujuan eksplisit Sigit per aksi." },
      403
    );
  }

  const action = str(body.action, 40);
  const kind = str(body.kind, 20) as Kind;
  const slug = str(body.slug, 160);

  try {
    if (action === "set_setting") {
      const key = str(body.key, 60);
      if (!SETTINGS_ALLOWLIST.includes(key)) {
        return connectorJson({ ok: false, error: "Pengaturan itu tidak boleh diubah lewat connector." }, 403);
      }
      if (!body.value || typeof body.value !== "object") {
        return connectorJson({ ok: false, error: "value harus objek JSON." }, 400);
      }
      const before = await getSetting(key);
      await db.insert(schema.settingsHistory).values({
        key, value: (before ?? {}) as never, label: "sebelum connector", actor: "connector",
      }).catch(() => undefined);
      await setSetting(key, body.value);
      bustSiteDataCache();
      await auditConnector("connector.set_setting", "settings", key);
      return connectorJson({ ok: true, action, key, note: "Tersimpan, versi lama di riwayat pengaturan." });
    }

    if (!(kind in TABLES) || !slug) {
      return connectorJson({ ok: false, error: "kind dan slug wajib." }, 400);
    }
    const table = TABLES[kind] as typeof schema.articles;

    if (action === "publish" || action === "unpublish") {
      const rows = await db.update(table)
        .set({ published: action === "publish", updatedAt: new Date() } as never)
        .where(eq(table.slug, slug)).returning({ slug: table.slug });
      if (!rows.length) return connectorJson({ ok: false, error: "Konten tidak ditemukan." }, 404);
      bustSiteDataCache();
      await auditConnector(`connector.${action}`, kind, slug);
      return connectorJson({ ok: true, action, kind, slug, published: action === "publish" });
    }

    if (action === "soft_delete") {
      const deletedSlug = `${slug}--deleted-${Date.now()}`;
      const rows = await db.update(table)
        .set({ published: false, slug: deletedSlug, updatedAt: new Date() } as never)
        .where(eq(table.slug, slug)).returning({ slug: table.slug });
      if (!rows.length) return connectorJson({ ok: false, error: "Konten tidak ditemukan." }, 404);
      bustSiteDataCache();
      await auditConnector("connector.soft_delete", kind, deletedSlug);
      return connectorJson({
        ok: true, action, kind, slug, deletedSlug,
        note: "Soft-delete: tidak tayang, bisa dipulihkan dengan action restore + deletedSlug.",
      });
    }

    if (action === "restore") {
      const original = slug.replace(/--deleted-\d+$/, "");
      const rows = await db.update(table)
        .set({ slug: original, published: false, updatedAt: new Date() } as never)
        .where(eq(table.slug, slug)).returning({ slug: table.slug });
      if (!rows.length) return connectorJson({ ok: false, error: "Konten terhapus tidak ditemukan." }, 404);
      bustSiteDataCache();
      await auditConnector("connector.restore", kind, original);
      return connectorJson({ ok: true, action, kind, slug: original, published: false });
    }

    if (action === "set_price") {
      if (kind !== "product") return connectorJson({ ok: false, error: "Harga hanya untuk produk." }, 400);
      const priceLabel = str(body.priceLabel, 80);
      const ctaUrl = str(body.ctaUrl, 500);
      const priceAmount = typeof body.priceAmount === "number" && body.priceAmount >= 0
        ? Math.round(body.priceAmount) : null;
      if (!priceLabel && !ctaUrl && priceAmount === null) {
        return connectorJson({ ok: false, error: "Isi priceLabel, priceAmount, atau ctaUrl." }, 400);
      }
      if (ctaUrl && !ctaUrl.startsWith("https://")) {
        return connectorJson({ ok: false, error: "ctaUrl harus https." }, 400);
      }
      const patch: Record<string, unknown> = { updatedAt: new Date() };
      if (priceLabel) patch.priceLabel = priceLabel;
      if (ctaUrl) patch.ctaUrl = ctaUrl;
      if (priceAmount !== null) patch.priceAmount = priceAmount;
      const rows = await db.update(schema.products).set(patch as never)
        .where(eq(schema.products.slug, slug)).returning({ slug: schema.products.slug });
      if (!rows.length) return connectorJson({ ok: false, error: "Produk tidak ditemukan." }, 404);
      bustSiteDataCache();
      await auditConnector("connector.set_price", "product", slug);
      return connectorJson({ ok: true, action, slug, priceLabel: priceLabel || undefined, priceAmount, ctaUrl: ctaUrl || undefined });
    }

    return connectorJson({ ok: false, error: "action tidak dikenal." }, 400);
  } catch (err) {
    console.error("connector action gagal:", err instanceof Error ? err.message : err);
    return connectorJson({ ok: false, error: "Aksi gagal, tidak ada perubahan yang diklaim." }, 500);
  }
}
