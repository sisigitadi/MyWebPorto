import { NextRequest } from "next/server";
import { auditConnector, connectorJson, guardConnector } from "@/lib/connector-api";
import { parseStoredRedirects } from "@/lib/connector-redirects";
import { getSetting } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Daftar redirect dinamis yang sedang diterapkan runtime. Baca saja. */
export async function GET(req: NextRequest) {
  const denied = guardConnector(req, 30);
  if (denied) return denied;
  const redirects = parseStoredRedirects(
    await getSetting("connector_redirects").catch(() => null)
  );
  await auditConnector("connector.read", "redirects", `${redirects.length} aktif`);
  return connectorJson({ ok: true, applied: true, redirects });
}
