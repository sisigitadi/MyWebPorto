import { NextRequest } from "next/server";
import { connect } from "node:tls";
import { resolve4, resolveCname, resolveMx, resolveNs, resolveTxt } from "node:dns/promises";
import { auditConnector, connectorJson, guardConnector } from "@/lib/connector-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HOST = "sigitadi.id";

async function safe<T>(fn: () => Promise<T>): Promise<T | null> {
  try { return await fn(); } catch { return null; }
}

function sslInfo(): Promise<{ validTo: string | null; daysLeft: number | null; issuer: string | null }> {
  return new Promise((resolve) => {
    const socket = connect(443, HOST, { servername: HOST, timeout: 8000 }, () => {
      const cert = socket.getPeerCertificate();
      const validTo = cert?.valid_to ? new Date(cert.valid_to) : null;
      resolve({
        validTo: validTo ? validTo.toISOString() : null,
        daysLeft: validTo ? Math.floor((validTo.getTime() - Date.now()) / 86400000) : null,
        issuer: Array.isArray(cert?.issuer?.O) ? cert.issuer.O.join(", ") : cert?.issuer?.O ?? null,
      });
      socket.end();
    });
    socket.on("error", () => resolve({ validTo: null, daysLeft: null, issuer: null }));
    socket.on("timeout", () => { socket.destroy(); resolve({ validTo: null, daysLeft: null, issuer: null }); });
  });
}

/** Monitor domain/DNS/SSL: sertifikat, catatan DNS, kedaluwarsa domain (RDAP). */
export async function GET(req: NextRequest) {
  const denied = guardConnector(req, 20);
  if (denied) return denied;
  const [ssl, a, cname, ns, mx, txt, rdap] = await Promise.all([
    sslInfo(),
    safe(() => resolve4(HOST)),
    safe(() => resolveCname(`www.${HOST}`)),
    safe(() => resolveNs(HOST)),
    safe(() => resolveMx(HOST)),
    safe(() => resolveTxt(HOST)),
    safe(async () => {
      const res = await fetch(`https://rdap.verisign.com/net/v1/domain/${HOST}`, { cache: "no-store" });
      return res.ok ? (await res.json()) as { events?: { eventAction: string; eventDate: string }[] } : null;
    }),
  ]);
  const expiry = rdap?.events?.find((e) => e.eventAction === "expiration")?.eventDate ?? null;
  await auditConnector("connector.read", "domain", HOST);
  return connectorJson({
    ok: true,
    domain: HOST,
    domainExpiresAt: expiry,
    domainDaysLeft: expiry ? Math.floor((new Date(expiry).getTime() - Date.now()) / 86400000) : null,
    ssl,
    dns: {
      a, wwwCname: cname, ns,
      mx: mx?.map((m) => `${m.priority} ${m.exchange}`) ?? null,
      hasSpf: Boolean(txt?.flat().some((t) => t.startsWith("v=spf1"))),
      hasDmarc: Boolean(txt?.flat().some((t) => t.startsWith("v=DMARC1"))),
    },
    warnings: [
      ...(ssl.daysLeft !== null && ssl.daysLeft < 21 ? ["SSL kurang dari 21 hari"] : []),
      ...(expiry && new Date(expiry).getTime() - Date.now() < 45 * 86400000 ? ["Domain kurang dari 45 hari"] : []),
    ],
  });
}
