import { NextRequest } from "next/server";
import { auditConnector, connectorJson, guardConnector } from "@/lib/connector-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Titik integrasi Google Search Console — JUJUR: belum terhubung.
 * GSC API butuh OAuth/service-account pemilik properti sc-domain:sigitadi.id;
 * sesi browser yang ada tidak bisa dipakai server. Sampai kredensial itu
 * dipasang sebagai env, data indexing/performance dibaca lewat monitor
 * terjadwal yang sudah jalan, bukan dikarang di sini.
 */
export async function GET(req: NextRequest) {
  const denied = guardConnector(req, 20);
  if (denied) return denied;
  const configured = Boolean(process.env.GSC_SERVICE_ACCOUNT_JSON);
  await auditConnector("connector.read", "gsc", configured ? "configured" : "not-configured");
  return connectorJson({
    ok: true,
    connected: configured,
    property: "sc-domain:sigitadi.id",
    note: configured
      ? "Kredensial terpasang; pembacaan API belum diaktifkan di rilis ini (planned)."
      : "Belum terhubung. Pasang service account GSC sebagai env GSC_SERVICE_ACCOUNT_JSON untuk mengaktifkan; sementara data dibaca monitor terjadwal.",
  });
}
