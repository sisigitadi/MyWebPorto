import { NextRequest } from "next/server";
import {
  getArticles,
  getCertificates,
  getProducts,
  getProjects,
  getServices,
} from "@/lib/actions";
import { auditConnector, connectorJson, guardConnector } from "@/lib/connector-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SECTIONS = ["toko", "layanan", "artikel", "proyek", "sertifikat"] as const;
type Section = (typeof SECTIONS)[number];

/** Katalog terbit per bagian — ringkas, tanpa isi artikel penuh/data pribadi. */
export async function GET(req: NextRequest) {
  const denied = guardConnector(req, 60);
  if (denied) return denied;
  const raw = req.nextUrl.searchParams.get("section") || "";
  const wanted: Section[] = (SECTIONS as readonly string[]).includes(raw)
    ? [raw as Section]
    : [...SECTIONS];

  const out: Record<string, unknown[]> = {};
  // Bagian dibaca paralel: sebelumnya berurutan sehingga function aktif
  // (dan tertagih CPU) selama jumlah semua baca katalog.
  await Promise.all(wanted.map(async (section) => {
    if (section === "toko") {
      out.toko = (await getProducts()).map((p) => ({
        slug: p.slug, title: p.title, category: p.category ?? null,
        price: p.priceFormatted, imageUrl: p.thumbnailUrl, ctaUrl: p.ctaUrl,
        url: p.slug ? `https://sigitadi.id/toko/${p.slug}` : "https://sigitadi.id/toko",
      }));
    } else if (section === "layanan") {
      out.layanan = (await getServices()).map((s) => ({
        title: s.title, href: s.href ?? null,
      }));
    } else if (section === "artikel") {
      out.artikel = (await getArticles()).map((a) => ({
        slug: a.slug, title: a.title, summary: a.summary ?? null,
        tags: a.tags, imageUrl: a.imageUrl ?? null,
        url: `https://sigitadi.id/artikel/${a.slug}`,
      }));
    } else if (section === "proyek") {
      out.proyek = (await getProjects()).map((p) => ({
        slug: p.slug, title: p.title, summary: p.summary,
        imageUrl: p.thumbnailUrl, demoUrl: p.demoUrl ?? null,
        url: `https://sigitadi.id/proyek/${p.slug}`,
      }));
    } else {
      out.sertifikat = (await getCertificates()).map((c) => ({
        slug: c.slug, title: c.title, issuer: c.issuer,
        category: c.category, imageUrl: c.imageUrl ?? null,
      }));
    }
  }));
  await auditConnector("connector.read", "catalog", wanted.join(","));
  return connectorJson({ ok: true, catalog: out });
}
