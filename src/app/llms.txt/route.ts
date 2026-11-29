// Runtime dynamic agar tidak membekukan fallback DUMMY_* saat next build;
// CDN edge caching dikendalikan oleh header Cache-Control di bawah.
export const dynamic = "force-dynamic";

import { getArticles, getCertificates, getProducts, getProfile, getProjects, getServices } from "@/lib/actions";
import { canonicalBaseUrl } from "@/lib/canonical-host";
import { getProductSlug } from "@/lib/product-link";
import { buildLlmsTxt } from "@/lib/seo";

/** llms.txt dinamis untuk AI crawler — GET /llms.txt (diizinkan di robots.ts). */
export async function GET() {
  const baseUrl = canonicalBaseUrl();
  try {
    const [profile, services, projects, articles, products, certificates] = await Promise.all([
      getProfile(),
      getServices(),
      getProjects(),
      getArticles(),
      getProducts(),
      getCertificates().catch(() => []),
    ]);
    const body = buildLlmsTxt({
      baseUrl,
      profile: {
        name: profile.name,
        headline: profile.headline,
        bio: profile.bio,
        skills: profile.skills || [],
      },
      services: services.filter((s) => s.published !== false).map((s) => s.title),
      projects: projects.filter((p) => p.published).map((p) => ({ title: p.title, slug: p.slug, summary: p.summary })),
      articles: articles.filter((a) => a.published).map((a) => ({ title: a.title, slug: a.slug, summary: a.summary })),
      certificates: certificates
        .filter((c) => c.published)
        .map((c) => ({
          title: c.title,
          issuer: c.issuer,
          category: c.category,
          role: c.role,
          issuedDate: c.issuedDate,
        })),
      // Slug publik produk bisa jatuh ke id bila slug kosong (lihat getProductSlug).
      products: products
        .filter((p) => p.published)
        .map((p) => ({ title: p.title, slug: getProductSlug(p), summary: p.description })),
    });
    return new Response(body, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch {
    return new Response("# Unavailable\n", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}
