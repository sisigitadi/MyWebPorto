import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db, isDbConnected } from "@/db";
import * as schema from "@/db/schema";
import { auditConnector, connectorJson, guardConnector } from "@/lib/connector-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function str(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

/**
 * Buat draft artikel/produk. Selalu published=false — menayangkan, menghapus,
 * dan mengubah harga TIDAK bisa lewat connector; itu lewat admin setelah
 * persetujuan pemilik. Slug yang sudah ada ditolak (tidak menimpa).
 */
export async function POST(req: NextRequest) {
  const denied = guardConnector(req, 10);
  if (denied) return denied;
  if (!isDbConnected) {
    return connectorJson({ ok: false, error: "Database tidak terhubung." }, 503);
  }
  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return connectorJson({ ok: false, error: "Body bukan JSON valid." }, 400);
  }

  const kind = str(body.kind, 20);
  const slug = str(body.slug, 120);
  const title = str(body.title, 200);
  if (!SLUG_RE.test(slug) || !title) {
    return connectorJson(
      { ok: false, error: "slug (huruf kecil, angka, strip) dan title wajib." },
      400
    );
  }

  if (kind === "article") {
    const content = str(body.content, 60000);
    if (!content) return connectorJson({ ok: false, error: "content wajib." }, 400);
    const existing = await db
      .select({ id: schema.articles.id })
      .from(schema.articles)
      .where(eq(schema.articles.slug, slug))
      .limit(1);
    if (existing.length) {
      return connectorJson({ ok: false, error: "Slug artikel sudah ada." }, 409);
    }
    const tags = Array.isArray(body.tags)
      ? body.tags.filter((t): t is string => typeof t === "string").slice(0, 10)
      : [];
    await db.insert(schema.articles).values({
      slug,
      title,
      summary: str(body.summary, 500) || null,
      content,
      imageUrl: str(body.imageUrl, 500) || null,
      tags,
      published: false,
    });
    await auditConnector("connector.draft", "article", slug);
    return connectorJson(
      { ok: true, kind, slug, published: false, note: "Draft tersimpan, belum tayang." },
      201
    );
  }

  if (kind === "product") {
    const description = str(body.description, 5000);
    const imageUrl = str(body.imageUrl, 500);
    if (!description || !imageUrl) {
      return connectorJson(
        { ok: false, error: "description dan imageUrl wajib." },
        400
      );
    }
    const existing = await db
      .select({ id: schema.products.id })
      .from(schema.products)
      .where(eq(schema.products.slug, slug))
      .limit(1);
    if (existing.length) {
      return connectorJson({ ok: false, error: "Slug produk sudah ada." }, 409);
    }
    // Sengaja tanpa harga/tautan Beli: itu keputusan pemilik di admin.
    await db.insert(schema.products).values({
      slug,
      title,
      description,
      imageUrl,
      category: str(body.category, 40) || null,
      published: false,
    });
    await auditConnector("connector.draft", "product", slug);
    return connectorJson(
      { ok: true, kind, slug, published: false, note: "Draft tersimpan, belum tayang. Harga & tautan Beli diisi pemilik di admin." },
      201
    );
  }

  return connectorJson({ ok: false, error: "kind harus article atau product." }, 400);
}
