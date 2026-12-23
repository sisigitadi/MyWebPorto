import { NextRequest } from "next/server";
import { auditConnector, connectorJson, guardConnector } from "@/lib/connector-api";
import {
  fetchGscReport,
  GscAuthError,
  GSC_PROPERTY,
  GSC_SETUP_STEPS,
} from "@/lib/connector-gsc";
import { getGscConnection } from "@/lib/gsc-oauth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Google Search Console API (read-only) untuk sc-domain:sigitadi.id,
 * OAuth akun pemilik dengan scope webmasters.readonly. Terhubung hanya
 * bila pemilik memasang GSC_OAUTH_CLIENT_ID/SECRET di Vercel Production
 * dan menyetujui sekali dari admin; selain itu statusnya jujur belum
 * terhubung + langkah persisnya, tanpa data karangan. Parameter:
 * ?days=28, ?inspect=<url sigitadi.id> (kuota inspeksi Google berlaku;
 * bukan Request Indexing).
 */
export async function GET(req: NextRequest) {
  const denied = guardConnector(req, 20);
  if (denied) return denied;

  const result = await getGscConnection();
  if (!result.ok) {
    await auditConnector("connector.read", "gsc", result.reason);
    return connectorJson({
      ok: true,
      connected: false,
      property: GSC_PROPERTY,
      reason: result.reason,
      note:
        result.reason === "env-belum"
          ? "Belum terhubung: env GSC_OAUTH_CLIENT_ID/GSC_OAUTH_CLIENT_SECRET belum terpasang di Vercel Production. Sementara data indexing dibaca monitor terjadwal, bukan dikarang di sini."
          : "Belum terhubung: konfigurasi OAuth sudah terpasang, tinggal pemilik menyetujui sekali dari admin Analitik > Hubungkan Search Console.",
      connectUrl: "https://sigitadi.id/admin/analytics",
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
    const report = await fetchGscReport(
      result.connection.config,
      result.connection.refreshToken,
      {
        days: Number.isFinite(daysParam) ? daysParam : 28,
        inspectUrl: inspect || undefined,
      }
    );
    await auditConnector("connector.read", "gsc", inspect ? "inspect" : "report");
    return connectorJson({ ok: true, ...report });
  } catch (err) {
    await auditConnector("connector.read", "gsc", "error");
    if (err instanceof GscAuthError && err.code === "invalid_grant") {
      return connectorJson({
        ok: true,
        connected: false,
        property: GSC_PROPERTY,
        reason: "token-dicabut",
        note: "Izin Search Console sudah dicabut atau kedaluwarsa di Google. Pemilik menyetujui ulang dari admin Analitik > Hubungkan Search Console; tidak ada data yang dikarang.",
        connectUrl: "https://sigitadi.id/admin/analytics",
        setupSteps: GSC_SETUP_STEPS,
      });
    }
    const message = err instanceof Error ? err.message : "Search Console API gagal.";
    return connectorJson(
      {
        ok: false,
        connected: false,
        property: GSC_PROPERTY,
        error: message,
        note: "Koneksi OAuth terpasang tapi pembacaan gagal; periksa status Search Console API di Google Cloud dan akses akun pemilik ke properti.",
        setupSteps: GSC_SETUP_STEPS,
      },
      502
    );
  }
}
