import { NextRequest } from "next/server";
import { auditConnector, connectorJson, guardConnector } from "@/lib/connector-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Pesan pengunjung TIDAK disimpan di database situs — form kontak terkirim
 * ke email pemilik (Brevo/Formspree). Endpoint ini jujur soal itu dan tidak
 * mengarang isi pesan. Membaca pesan tetap lewat email, dengan persetujuan
 * Sigit per permintaan karena berisi data pribadi pengirim.
 */
export async function GET(req: NextRequest) {
  const denied = guardConnector(req, 10);
  if (denied) return denied;
  if (req.headers.get("x-sigit-approval") !== "yes") {
    return connectorJson(
      { ok: false, error: "Pesan pengunjung butuh persetujuan eksplisit Sigit." },
      403
    );
  }
  await auditConnector("connector.read", "messages", "tidak tersimpan di situs");
  return connectorJson({
    ok: true,
    storedOnSite: false,
    note: "Pesan form kontak masuk ke email pemilik, bukan database situs. Baca lewat email dengan persetujuan Sigit.",
    messages: [],
  });
}
