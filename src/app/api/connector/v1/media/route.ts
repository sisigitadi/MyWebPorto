import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import sharp from "sharp";
import { db, isDbConnected } from "@/db";
import * as schema from "@/db/schema";
import { auditConnector, connectorJson, guardConnector } from "@/lib/connector-api";
import {
  deleteMediaRow,
  listMediaItems,
  putMedia,
  sanitizeMediaName,
  validateImageFile,
} from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Upload gambar biner lewat connector ke penyimpanan situs yang sama
 * dengan admin (tabel media Postgres, disajikan /api/media/<id>).
 * Upload sendiri tidak menayangkan gambar ke mana pun; memasangnya ke
 * konten tetap aksi set_image terkunci persetujuan pemilik.
 */

const MAX_CONNECTOR_IMAGE = 8 * 1024 * 1024;
const MAX_DIMENSION = 8000;
const MAX_PIXELS = 40_000_000;

export async function GET(req: NextRequest) {
  const denied = guardConnector(req, 30);
  if (denied) return denied;
  const items = await listMediaItems();
  await auditConnector("connector.read", "media", `${items.length} item`);
  return connectorJson({
    ok: true,
    items: items.slice(0, 50).map((i) => ({ ...i, url: `https://sigitadi.id${i.url}` })),
  });
}

export async function POST(req: NextRequest) {
  const denied = guardConnector(req, 10);
  if (denied) return denied;
  if (!isDbConnected) {
    return connectorJson(
      { ok: false, error: "Database media tidak terhubung; upload tidak disimpan setengah jalan." },
      503
    );
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return connectorJson({ ok: false, error: "Body harus multipart/form-data dengan field file." }, 400);
  }
  const file = form.get("file");
  if (!(file instanceof File)) {
    return connectorJson({ ok: false, error: "Field file (gambar) wajib ada." }, 400);
  }
  if (file.size > MAX_CONNECTOR_IMAGE) {
    return connectorJson({ ok: false, error: "Gambar lewat connector maksimum 8 MB." }, 413);
  }

  const validated = await validateImageFile({
    type: file.type,
    size: file.size,
    arrayBuffer: () => file.arrayBuffer(),
  });
  if (!validated.ok) return connectorJson({ ok: false, error: validated.error }, 400);
  const { buffer, mime } = validated.image;

  let width: number | null = null;
  let height: number | null = null;
  if (mime !== "image/svg+xml") {
    try {
      const meta = await sharp(buffer).metadata();
      width = meta.width ?? null;
      height = meta.height ?? null;
    } catch {
      return connectorJson({ ok: false, error: "Gambar tidak bisa dibaca dimensinya; berkas rusak?" }, 400);
    }
    if (!width || !height) {
      return connectorJson({ ok: false, error: "Dimensi gambar tidak terbaca." }, 400);
    }
    if (width > MAX_DIMENSION || height > MAX_DIMENSION || width * height > MAX_PIXELS) {
      return connectorJson(
        { ok: false, error: `Dimensi maksimum ${MAX_DIMENSION}x${MAX_DIMENSION} dan 40 megapiksel.` },
        413
      );
    }
  }

  const name = sanitizeMediaName(file.name || `connector-upload.${validated.image.extension}`);
  const stored = await putMedia(name, buffer, mime);
  if (!stored.ok) return connectorJson({ ok: false, error: stored.error }, 502);

  // putMedia punya fallback lokal; connector hanya mengaku sukses bila
  // barisnya benar-benar ada di database yang menyajikan URL publik.
  const rows = await db
    .select({ id: schema.media.id, mime: schema.media.mime, size: schema.media.size })
    .from(schema.media)
    .where(eq(schema.media.id, stored.id))
    .limit(1)
    .catch(() => []);
  if (!rows.length) {
    await deleteMediaRow(stored.id).catch(() => undefined);
    return connectorJson(
      { ok: false, error: "Gambar gagal tersimpan di database media; tidak ada URL yang diklaim." },
      502
    );
  }

  await auditConnector("connector.upload_media", "media", stored.id);
  return connectorJson({
    ok: true,
    id: stored.id,
    name,
    path: `/api/media/${stored.id}`,
    url: `https://sigitadi.id/api/media/${stored.id}`,
    mime: rows[0].mime,
    size: rows[0].size,
    width,
    height,
    note: "Tersimpan, belum dipasang ke konten mana pun. Pasang lewat action set_image dengan persetujuan Sigit.",
  });
}
