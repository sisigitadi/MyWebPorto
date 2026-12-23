import { NextRequest, NextResponse } from "next/server";
import { getAnalyticsEventsSummary } from "@/lib/analytics-events";
import { auditConnector, guardConnector } from "@/lib/connector-api";
import type { AnalyticsRange } from "@/lib/visitor-analytics";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Ekspor analitik Klik & Minat sebagai CSV (tanpa data pribadi). */
export async function GET(req: NextRequest) {
  const denied = guardConnector(req, 20);
  if (denied) return denied;
  const raw = req.nextUrl.searchParams.get("range") || "30d";
  const range = (["today", "7d", "30d", "all"] as string[]).includes(raw)
    ? (raw as AnalyticsRange) : "30d";
  const summary = await getAnalyticsEventsSummary(range);
  const rows = ["section,item_slug,item_label,views_human,clicks_human,click_rate_human,views_automation,clicks_automation,last_event_at"];
  for (const items of Object.values(summary.bySection)) {
    for (const i of items) {
      rows.push([
        i.section, i.itemSlug, JSON.stringify(i.itemLabel ?? ""),
        i.viewsHuman, i.clicksHuman, i.clickRateHuman ?? "",
        i.viewsAutomation, i.clicksAutomation, i.lastEventAt ?? "",
      ].join(","));
    }
  }
  await auditConnector("connector.read", "export", range);
  return new NextResponse(rows.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="sigitadi-analytics-${range}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
