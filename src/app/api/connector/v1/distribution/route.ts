import { NextRequest } from "next/server";
import { auditConnector, connectorJson, guardConnector } from "@/lib/connector-api";
import { getSetting, setSetting } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Antrean distribusi artikel satu pintu: LinkedIn, Threads, Facebook,
 * Medium. Connector mencatat niat + hasil posting dan MENOLAK dobel
 * (artikel+kanal yang sama tidak bisa dicatat dua kali). Postingnya sendiri
 * tetap lewat jalur terjadwal/browser yang sudah disetujui Sigit, dengan
 * aturan distribusi & batas halaman LinkedIn yang berlaku; mencatat hasil
 * di sini butuh persetujuan per posting kecuali jadwal berdiri yang sudah
 * disetujui mencakupnya.
 */
const CHANNELS = ["linkedin", "threads", "facebook", "medium"];
const KEY = "distribution_log";

interface Entry { articleSlug: string; channel: string; status: string; url?: string; at: string }

async function readLog(): Promise<Entry[]> {
  const raw = await getSetting(KEY);
  return Array.isArray(raw) ? (raw as Entry[]) : [];
}

export async function GET(req: NextRequest) {
  const denied = guardConnector(req, 30);
  if (denied) return denied;
  await auditConnector("connector.read", "distribution", "log");
  return connectorJson({ ok: true, channels: CHANNELS, log: await readLog() });
}

export async function POST(req: NextRequest) {
  const denied = guardConnector(req, 10);
  if (denied) return denied;
  let body: Record<string, unknown> = {};
  try { body = (await req.json()) as Record<string, unknown>; } catch {
    return connectorJson({ ok: false, error: "Body bukan JSON valid." }, 400);
  }
  const articleSlug = typeof body.articleSlug === "string" ? body.articleSlug.trim().slice(0, 160) : "";
  const channel = typeof body.channel === "string" ? body.channel.trim().toLowerCase() : "";
  const status = body.status === "posted" ? "posted" : "queued";
  const url = typeof body.url === "string" ? body.url.trim().slice(0, 500) : undefined;
  const approvalNote = typeof body.approvalNote === "string" ? body.approvalNote.trim() : "";
  if (!articleSlug || !CHANNELS.includes(channel)) {
    return connectorJson({ ok: false, error: "articleSlug dan channel valid wajib." }, 400);
  }
  if (status === "posted" && req.headers.get("x-sigit-approval") !== "yes" && !approvalNote) {
    return connectorJson(
      { ok: false, error: "Mencatat posting butuh persetujuan Sigit atau jadwal berdiri yang mencakupnya (isi approvalNote)." },
      403
    );
  }
  const log = await readLog();
  const dupe = log.find((e) => e.articleSlug === articleSlug && e.channel === channel && e.status === "posted");
  if (dupe) {
    return connectorJson({ ok: false, error: "Sudah pernah diposting ke kanal itu, dobel ditolak.", existing: dupe }, 409);
  }
  const entry: Entry = { articleSlug, channel, status, url, at: new Date().toISOString() };
  await setSetting(KEY, [...log.slice(-199), entry]);
  await auditConnector("connector.distribution", channel, articleSlug);
  return connectorJson({ ok: true, entry }, 201);
}
