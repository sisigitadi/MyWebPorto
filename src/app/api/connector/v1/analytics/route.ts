import { NextRequest } from "next/server";
import { getAnalyticsEventsSummary } from "@/lib/analytics-events";
import { auditConnector, connectorJson, guardConnector } from "@/lib/connector-api";
import type { AnalyticsRange } from "@/lib/visitor-analytics";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const RANGES: AnalyticsRange[] = ["today", "7d", "30d", "all"];

/** Ringkasan Klik & Minat per Bagian (manusia utama, otomasi terpisah). */
export async function GET(req: NextRequest) {
  const denied = guardConnector(req, 60);
  if (denied) return denied;
  const raw = req.nextUrl.searchParams.get("range") || "30d";
  const range = (RANGES as string[]).includes(raw) ? (raw as AnalyticsRange) : "30d";
  const summary = await getAnalyticsEventsSummary(range);
  await auditConnector("connector.read", "analytics", range);
  return connectorJson({ ok: true, range, summary });
}
