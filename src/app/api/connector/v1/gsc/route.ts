import { NextRequest } from "next/server";
import { auditConnector, connectorJson, guardConnector } from "@/lib/connector-api";
import {
  fetchGscReport,
  GSC_PROPERTY,
  GSC_SETUP_STEPS,
  parseGscServiceAccount,
} from "@/lib/connector-gsc";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Google Search Console API (read-only) untuk sc-domain:sigitadi.id.
 * Terhubung hanya bila pemilik memasang GSC_SERVICE_ACCOUNT_JSON dan
 * memberi client_email service account akses user di properti; selain
 * itu statusnya jujur belum terhubung + langkah persisnya, tanpa data
 * karangan. Parameter: ?days=28, ?inspect=<url sigitadi.id> (kuota
 * inspeksi Google berlaku; bukan Request Indexing).
 */
export async function GET(req: NextRequest) {
  const denied = guardConnector(req, 20);
  if (denied) return denied;

  const account = parseGscServiceAccount(process.env.GSC_SERVICE_ACCOUNT_JSON);
  if (!account) {
    await auditConnector("connector.read", "gsc", "not-configured");
    return connectorJson({
      ok: true,
      connected: false,
      property: GSC_PROPERTY,
      note: "Belum terhubung: env GSC_SERVICE_ACCOUNT_JSON belum terpasang di Vercel Production. Sementara data indexing dibaca monitor terjadwal, bukan dikarang di sini.",
      setupSteps: GSC_SETUP_STEPS,
    });
  }

  const daysParam = Number(req.nextUrl.searchParams.get("days") || "28");
  const inspect = req.nextUrl.searchParams.get("inspect") || "";
  if (inspect && !/^https:\/\/sigitadi\.id(\/|$)/.test(inspect)) {
    return connectorJson(
      { ok: false, error: "inspect hanya menerima URL https://sigitadi.id/..." },
      400
    );
  }

  try {
    const report = await fetchGscReport(account, {
      days: Number.isFinite(daysParam) ? daysParam : 28,
      inspectUrl: inspect || undefined,
    });
    await auditConnector("connector.read", "gsc", inspect ? "inspect" : "report");
    return connectorJson({ ok: true, ...report });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Search Console API gagal.";
    await auditConnector("connector.read", "gsc", "error");
    return connectorJson(
      {
        ok: false,
        connected: false,
        property: GSC_PROPERTY,
        error: message,
        note: "Kredensial terpasang tapi pembacaan gagal; periksa akses user service account di properti dan status API di Google Cloud.",
        setupSteps: GSC_SETUP_STEPS,
      },
      502
    );
  }
}
