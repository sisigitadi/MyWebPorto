// Runtime dynamic agar tidak membekukan fallback DUMMY_* saat next build;
// CDN edge caching dikendalikan oleh header Cache-Control di bawah.
export const dynamic = "force-dynamic";

import { getArticles, getCertificates, getProducts, getProfile, getProjects, getServices } from "@/lib/actions";
import { canonicalBaseUrl } from "@/lib/canonical-host";
import { getProductSlug } from "@/lib/product-link";
import { buildLlmsTxt } from "@/lib/seo";
import { resolveProfileCards } from "@/lib/profile-cards-config";
import { EDUCATION, alignCareerFact, isPublicCareerItem } from "@/lib/profile-cards-meta";
import { isPublished } from "@/lib/public-catalog";

/** llms.txt dinamis untuk AI crawler — GET /llms.txt (diizinkan di robots.ts). */
export async function GET() {
  const baseUrl = canonicalBaseUrl();
  try {
    const [profile, services, projects, articles, products, certificates, cards] = await Promise.all([
      getProfile(),
      getServices(),
      getProjects(),
      getArticles(),
      getProducts(),
      getCertificates().catch(() => []),
      resolveProfileCards().catch(() => null),
    ]);
    const body = buildLlmsTxt({
      baseUrl,
      profile: {
        name: profile.name,
        headline: profile.headline,
        bio: profile.bio,
        skills: profile.skills || [],
      },
      // Pengalaman dari career timeline yang sama dengan yang tampil di situs
      // (settings profile_cards via admin) — bukan salinan hardcoded.
      experience: (cards?.careerTimeline || []).filter(isPublicCareerItem).map((c) => ({
        role: c.role,
        company: c.company,
        period: alignCareerFact(c.period),
        description: alignCareerFact(c.description),
      })),
      education: EDUCATION,
      services: services.filter(isPublished).map((s) => s.title),
      projects: projects.filter(isPublished).map((p) => ({ title: p.title, slug: p.slug, summary: p.summary })),
      articles: articles.filter(isPublished).map((a) => ({ title: a.title, slug: a.slug, summary: a.summary })),
      certificates: certificates
        .filter(isPublished)
        .map((c) => ({
          title: c.title,
          issuer: c.issuer,
          category: c.category,
          role: c.role,
          issuedDate: c.issuedDate,
        })),
      // Slug publik produk bisa jatuh ke id bila slug kosong (lihat getProductSlug).
      products: products
        .filter(isPublished)
        .map((p) => ({
          title: p.title,
          slug: getProductSlug(p),
          summary: p.description,
          price: p.priceFormatted,
        })),
    });
    return new Response(body, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch {
    return new Response("# Unavailable\n", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}
