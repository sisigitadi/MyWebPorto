import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db, isDbConnected } from "@/db";
import * as schema from "@/db/schema";
import { auditConnector, connectorJson, guardConnector } from "@/lib/connector-api";
import { bustSiteDataCache } from "@/lib/data-cache";
import { getSetting, setSetting } from "@/lib/settings";
import {
  parseStoredRedirects,
  validateRedirectInput,
} from "@/lib/connector-redirects";
import { deleteMediaRow, isMediaId } from "@/lib/storage";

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

const SETTINGS_ALLOWLIST = ["os_apps", "ui_strings", "features", "announcement", "display", "language_theme"];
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

    const NO_KIND_ACTIONS = [
      "redirect_apply", "redirect_request", "redirect_revoke",
      "delete_media", "reply_message", "toggle_feature",
      "restore_setting", "bot_knowledge_refresh", "update_text",
    ];
    if (!NO_KIND_ACTIONS.includes(action) && (!(kind in TABLES) || !slug)) {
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


    if (action === "set_image" || action === "schedule_publish") {
      if (!(kind in TABLES) || !slug) return connectorJson({ ok: false, error: "kind dan slug wajib." }, 400);
      const table = TABLES[kind] as typeof schema.articles;
      const patch: Record<string, unknown> = { updatedAt: new Date() };
      if (action === "set_image") {
        const imageUrl = str(body.imageUrl, 500);
        if (!imageUrl.startsWith("https://") && !imageUrl.startsWith("/"))
          return connectorJson({ ok: false, error: "imageUrl harus https atau path lokal." }, 400);
        patch.imageUrl = imageUrl;
      } else {
        if (kind !== "article" && kind !== "project")
          return connectorJson({ ok: false, error: "Jadwal tayang hanya artikel/proyek." }, 400);
        const publishAt = str(body.publishAt, 40);
        const when = new Date(publishAt);
        if (!publishAt || Number.isNaN(when.getTime()))
          return connectorJson({ ok: false, error: "publishAt harus tanggal ISO valid." }, 400);
        patch.publishAt = when; patch.published = true;
      }
      const rows = await db.update(table).set(patch as never)
        .where(eq(table.slug, slug)).returning({ slug: table.slug });
      if (!rows.length) return connectorJson({ ok: false, error: "Konten tidak ditemukan." }, 404);
      bustSiteDataCache();
      await auditConnector(`connector.${action}`, kind, slug);
      return connectorJson({ ok: true, action, kind, slug });
    }

    if (action === "update_text") {
      const target = str(body.target, 30);
      const fields = (body.fields && typeof body.fields === "object" ? body.fields : {}) as Record<string, unknown>;
      const clean = (keys: string[]) => Object.fromEntries(
        keys.filter((k) => typeof fields[k] === "string").map((k) => [k, str(fields[k], 2000)]));
      if (target === "profile") {
        const patch = clean(["headline", "headlineEn", "bio", "bioEn", "location", "availabilityBadge", "availabilityBadgeEn"]);
        if (!Object.keys(patch).length) return connectorJson({ ok: false, error: "Tidak ada field profil valid." }, 400);
        await db.update(schema.profiles).set({ ...patch, updatedAt: new Date() } as never)
          .where(eq(schema.profiles.id, "owner"));
      } else if (target === "service" || target === "testimonial") {
        const id = str(body.id, 80);
        if (!id) return connectorJson({ ok: false, error: "id wajib." }, 400);
        const table = target === "service" ? schema.services : schema.testimonials;
        const patch = clean(target === "service"
          ? ["title", "titleEn", "description", "descriptionEn"]
          : ["clientName", "clientRole", "clientRoleEn", "content", "contentEn"]);
        if (!Object.keys(patch).length) return connectorJson({ ok: false, error: "Tidak ada field valid." }, 400);
        const rows = await db.update(table).set({ ...patch, updatedAt: new Date() } as never)
          .where(eq(table.id, id)).returning({ id: table.id });
        if (!rows.length) return connectorJson({ ok: false, error: "Tidak ditemukan." }, 404);
      } else {
        return connectorJson({ ok: false, error: "target harus profile, service, atau testimonial." }, 400);
      }
      bustSiteDataCache();
      await auditConnector("connector.update_text", target, str(body.id, 80) || "owner");
      return connectorJson({ ok: true, action, target });
    }

    if (action === "toggle_feature") {
      const flag = str(body.flag, 60);
      if (!flag || typeof body.enabled !== "boolean")
        return connectorJson({ ok: false, error: "flag dan enabled (boolean) wajib." }, 400);
      const current = (await getSetting("features")) as Record<string, unknown> | null;
      await setSetting("features", { ...(current || {}), [flag]: body.enabled });
      bustSiteDataCache();
      await auditConnector("connector.toggle_feature", "features", flag);
      return connectorJson({ ok: true, action, flag, enabled: body.enabled });
    }

    if (action === "restore_setting") {
      const historyId = str(body.historyId, 80);
      if (!historyId) return connectorJson({ ok: false, error: "historyId wajib." }, 400);
      const rows = await db.select().from(schema.settingsHistory)
        .where(eq(schema.settingsHistory.id, historyId)).limit(1);
      if (!rows.length) return connectorJson({ ok: false, error: "Riwayat tidak ditemukan." }, 404);
      if (!SETTINGS_ALLOWLIST.includes(rows[0].key))
        return connectorJson({ ok: false, error: "Pengaturan itu tidak boleh dipulihkan lewat connector." }, 403);
      await setSetting(rows[0].key, rows[0].value);
      bustSiteDataCache();
      await auditConnector("connector.restore_setting", "settings", rows[0].key);
      return connectorJson({ ok: true, action, key: rows[0].key });
    }

    if (action === "bot_knowledge_refresh") {
      // Pengetahuan Sigit_Bot diturunkan dari katalog terbit; menyegarkan
      // cache katalog = menyegarkan pengetahuan bot tanpa data baru.
      bustSiteDataCache();
      await auditConnector("connector.bot_refresh", "bot", "catalog");
      return connectorJson({ ok: true, action, note: "Cache katalog dibuang; bot membaca katalog terbaru." });
    }

    if (action === "redirect_apply" || action === "redirect_request") {
      const current = parseStoredRedirects(await getSetting("connector_redirects"));
      const checked = validateRedirectInput(
        { from: body.from, to: body.to, permanent: body.permanent },
        current
      );
      if (!checked.ok) return connectorJson({ ok: false, error: checked.error }, 400);
      await db.insert(schema.settingsHistory).values({
        key: "connector_redirects", value: current as never,
        label: "sebelum redirect connector", actor: "connector",
      }).catch(() => undefined);
      await setSetting("connector_redirects", [...current, checked.redirect]);
      await auditConnector("connector.redirect_apply", "redirects", checked.redirect.from);
      return connectorJson({
        ok: true, action: "redirect_apply", ...checked.redirect, applied: true,
        note: "Diterapkan runtime oleh proxy (cache daftar maks 10 detik). Cabut dengan action redirect_revoke.",
      });
    }

    if (action === "redirect_revoke") {
      const from = str(body.from, 200).replace(/\/+$/, "") || "/";
      const current = parseStoredRedirects(await getSetting("connector_redirects"));
      const next = current.filter((r) => r.from !== from);
      if (next.length === current.length)
        return connectorJson({ ok: false, error: `Redirect untuk ${from} tidak ditemukan.` }, 404);
      await db.insert(schema.settingsHistory).values({
        key: "connector_redirects", value: current as never,
        label: "sebelum cabut redirect connector", actor: "connector",
      }).catch(() => undefined);
      await setSetting("connector_redirects", next);
      await auditConnector("connector.redirect_revoke", "redirects", from);
      return connectorJson({
        ok: true, action, from, applied: false, remaining: next.length,
        note: "Dicabut; proxy berhenti menerapkannya dalam maks 10 detik (cache daftar).",
      });
    }

    if (action === "delete_media") {
      const id = str(body.id, 80);
      if (!isMediaId(id))
        return connectorJson({ ok: false, error: "id media harus UUID dari hasil upload." }, 400);
      await deleteMediaRow(id);
      await auditConnector("connector.delete_media", "media", id);
      return connectorJson({ ok: true, action, id, note: "Media dihapus dari penyimpanan situs." });
    }

    if (action === "reply_message") {
      return connectorJson({ ok: false,
        error: "Balas pesan lewat POST /api/connector/v1/messages mode preview lalu send, dengan persetujuan Sigit per kirim." }, 400);
    }

    return connectorJson({ ok: false, error: "action tidak dikenal." }, 400);
  } catch (err) {
    console.error("connector action gagal:", err instanceof Error ? err.message : err);
    return connectorJson({ ok: false, error: "Aksi gagal, tidak ada perubahan yang diklaim." }, 500);
  }
}
