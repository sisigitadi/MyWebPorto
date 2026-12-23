import { NextRequest } from "next/server";
import { isDbConnected } from "@/db";
import { auditConnector, connectorJson, guardConnector } from "@/lib/connector-api";
import {
  curateBotKnowledge,
  curatedAnswerNeedsApproval,
  getBotCurationSummary,
  isSafeInternalPath,
  resolveBotQaItems,
} from "@/lib/bot-curation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Monitor & kurasi RetroBOT/Terminal untuk Anchi (model hybrid).
 * GET: ringkasan antrean kurasi (terbanyak, mentok, lead, bermasalah,
 * typo) + pengetahuan kurasi aktif. POST action=curate: tambah
 * pengetahuan faktual dari isi publik situs (tercatat audit); jawaban
 * yang menyentuh harga/janji wajib header persetujuan Sigit per aksi.
 * action=resolve: tandai item log selesai dikurasi.
 */

export async function GET(req: NextRequest) {
  const denied = guardConnector(req, 60);
  if (denied) return denied;
  if (!isDbConnected) {
    return connectorJson({ ok: false, error: "Database tidak terhubung." }, 503);
  }
  const days = Number(req.nextUrl.searchParams.get("days") || "7");
  const summary = await getBotCurationSummary(Number.isFinite(days) ? days : 7);
  await auditConnector("connector.read", "bot_curation", `${summary.days}d`);
  return connectorJson({ ok: true, summary });
}

function str(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function POST(req: NextRequest) {
  const denied = guardConnector(req, 20);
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
  const action = str(body.action, 20);

  try {
    if (action === "resolve") {
      const ids = Array.isArray(body.ids)
        ? body.ids.filter((x): x is string => typeof x === "string").slice(0, 50)
        : [];
      if (!ids.length) {
        return connectorJson({ ok: false, error: "ids wajib diisi." }, 400);
      }
      const n = await resolveBotQaItems(ids);
      await auditConnector("connector.bot_resolve", "bot_qa_log", `${n} item`);
      return connectorJson({ ok: true, action, resolved: n });
    }

    if (action === "curate") {
      const keywords = Array.isArray(body.keywords)
        ? body.keywords.filter((x): x is string => typeof x === "string").slice(0, 8)
        : [];
      const answerId = str(body.answerId, 1200);
      const answerEn = str(body.answerEn, 1200);
      const linkPath = str(body.linkPath, 300);
      const sourcePath = str(body.sourcePath, 300);
      if (!keywords.length || !answerId) {
        return connectorJson(
          { ok: false, error: "keywords dan answerId wajib diisi." },
          400
        );
      }
      if (!isSafeInternalPath(linkPath) || !isSafeInternalPath(sourcePath)) {
        return connectorJson(
          {
            ok: false,
            error:
              "linkPath dan sourcePath harus path internal sigitadi.id (sumber pengetahuan hanya isi publik situs).",
          },
          400
        );
      }
      // Harga/janji ke pengunjung = berdampak: persetujuan Sigit per aksi.
      if (curatedAnswerNeedsApproval(`${answerId} ${answerEn}`)) {
        const approvalNote = str(body.approvalNote, 300);
        if (req.headers.get("x-sigit-approval") !== "yes" || !approvalNote) {
          return connectorJson(
            {
              ok: false,
              error:
                "Jawaban kurasi ini menyentuh harga/janji, butuh persetujuan eksplisit Sigit per aksi.",
              needsApproval: true,
            },
            403
          );
        }
      }
      const resolveIds = Array.isArray(body.resolveIds)
        ? body.resolveIds.filter((x): x is string => typeof x === "string").slice(0, 50)
        : [];
      const { id } = await curateBotKnowledge({
        keywords,
        answerId,
        answerEn: answerEn || undefined,
        linkPath,
        sourcePath,
        resolveIds,
      });
      await auditConnector("connector.bot_curate", "bot_knowledge", linkPath);
      return connectorJson({
        ok: true,
        action,
        id,
        resolved: resolveIds.length,
        note: "Pengetahuan kurasi aktif; bot menjawabnya deterministik dengan tombol link.",
      });
    }

    return connectorJson({ ok: false, error: "action tidak dikenal." }, 400);
  } catch (err) {
    return connectorJson(
      {
        ok: false,
        error: err instanceof Error ? err.message.slice(0, 200) : "Gagal.",
      },
      500
    );
  }
}
