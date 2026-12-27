import { NextResponse } from "next/server";
import { getProfile, getServices, getProjects, getArticles, getProducts, getCertificates, getTestimonials } from "@/lib/actions";
import { getStoreConfig } from "@/lib/order-actions";
import { isPublished, PUBLIC_AI_ARTICLE_LIMIT, PUBLIC_AI_CONTEXT_LIMIT } from "@/lib/public-catalog";
export const maxDuration = 30;
export async function GET() {
  const [profile, services, projects, articles, products, certificates, testimonials, storeConfig] = await Promise.all([
    getProfile(), getServices(), getProjects(), getArticles(),
    getProducts().catch(() => []), getCertificates().catch(() => []),
    getTestimonials().catch(() => []), getStoreConfig().catch(() => null),
  ]);
  const ctx = {
    ownerName: profile.name, headline: profile.headline, headlineEn: profile.headlineEn,
    bio: profile.bio, bioEn: profile.bioEn, location: profile.location, email: profile.email,
    availableForHire: profile.availableForHire, skills: profile.skills || [], socialLinks: profile.socialLinks,
    services: services.filter(isPublished).map((s) => s.title),
    servicesEn: services.filter(isPublished).map((s) => s.titleEn || s.title),
    projects: projects.filter(isPublished).slice(0, PUBLIC_AI_CONTEXT_LIMIT).map((p) => ({ title: p.title, titleEn: p.titleEn, slug: p.slug })),
    articles: articles.filter(isPublished).slice(0, PUBLIC_AI_ARTICLE_LIMIT).map((a) => ({ title: a.title, titleEn: a.titleEn, slug: a.slug, summary: a.summary || undefined, summaryEn: a.summaryEn || undefined, tags: a.tags || [], date: a.publishAt || a.createdAt })),
    products: products.filter(isPublished).slice(0, PUBLIC_AI_CONTEXT_LIMIT).map((p) => ({ title: p.title, titleEn: p.titleEn || undefined, priceIdr: typeof p.priceAmount === "number" && p.priceAmount > 0 ? p.priceAmount : undefined, slug: p.slug || undefined })),
    certificates: certificates.filter(isPublished).slice(0, PUBLIC_AI_CONTEXT_LIMIT).map((c) => ({ title: c.title, titleEn: c.titleEn, category: c.category, role: c.role, issuer: c.issuer, issuedDate: c.issuedDate, topic: c.topic })),
    testimonials: testimonials.filter(isPublished).slice(0, PUBLIC_AI_CONTEXT_LIMIT).map((t) => ({ clientName: t.clientName, clientRole: t.clientRole, content: t.content, rating: t.rating })),
    bankAccounts: (storeConfig?.bankAccounts || []).filter((b) => b.isActive !== false),
  };
  return NextResponse.json({ updatedAt: new Date().toISOString(), ctx }, { headers: { "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400" } });
}
