import { db, isDbConnected } from "@/db";
import * as schema from "@/db/schema";
import { getLocalStore } from "@/lib/local-store";
import {
  DUMMY_ARTICLES,
  DUMMY_CERTIFICATES,
  DUMMY_PRODUCTS,
  DUMMY_PROJECTS,
  type ArticleData,
  type CertificateData,
  type ProductData,
  type ProjectData,
} from "@/lib/dummy-data";
import { getProductSlug } from "@/lib/product-link";

export type SlugEntity = "projects" | "articles" | "products" | "certificates";

interface SlugCandidate {
  id: string;
  slug?: string | null;
  title?: string;
}

function localSlugCandidates(entity: SlugEntity): SlugCandidate[] {
  const store = getLocalStore();
  if (entity === "projects") return (store?.projects as ProjectData[]) || DUMMY_PROJECTS;
  if (entity === "articles") return (store?.articles as ArticleData[]) || DUMMY_ARTICLES;
  if (entity === "certificates") return (store?.certificates as CertificateData[]) || DUMMY_CERTIFICATES;
  return (store?.products as ProductData[]) || DUMMY_PRODUCTS;
}

async function dbSlugCandidates(entity: SlugEntity): Promise<SlugCandidate[]> {
  if (entity === "projects") {
    return db.select({ id: schema.projects.id, slug: schema.projects.slug }).from(schema.projects);
  }
  if (entity === "articles") {
    return db.select({ id: schema.articles.id, slug: schema.articles.slug }).from(schema.articles);
  }
  if (entity === "certificates") {
    return db.select({ id: schema.certificates.id, slug: schema.certificates.slug }).from(schema.certificates);
  }
  return db
    .select({ id: schema.products.id, slug: schema.products.slug, title: schema.products.title })
    .from(schema.products);
}

/**
 * Checks whether a candidate public URL slug conflicts with any existing entity
 * in either the local backup store or the live database.
 */
export async function findSlugConflict(
  entity: SlugEntity,
  candidateSlug: string,
  ownId?: string
): Promise<"local store" | "database" | null> {
  const normalize = (value?: string | null) => (value || "").trim().toLowerCase();
  const slugOf = (item: SlugCandidate) =>
    entity === "products"
      ? normalize(getProductSlug({ id: item.id, title: item.title || "", slug: item.slug }))
      : normalize(item.slug);

  const wanted = normalize(candidateSlug);
  if (!wanted) return null;

  const conflictLocally = localSlugCandidates(entity).some(
    (item) => item.id !== ownId && slugOf(item) === wanted
  );
  if (conflictLocally) return "local store";

  if (!isDbConnected) return null;

  try {
    const rows = await dbSlugCandidates(entity);
    const conflictInDb = rows.some((item) => item.id !== ownId && slugOf(item) === wanted);
    return conflictInDb ? "database" : null;
  } catch (err) {
    console.warn(`Pengecekan keunikan slug ${entity} di database dilewati:`, err);
    return null;
  }
}

/** Builds a clear Indonesian error message describing a detected slug conflict. */
export function slugConflictMessage(entity: SlugEntity, slug: string, source: string): string {
  const path =
    entity === "projects"
      ? "proyek"
      : entity === "articles"
        ? "artikel"
        : entity === "certificates"
          ? "sertifikat"
          : "toko";
  return `Slug "${slug}" sudah dipakai entri lain (terdeteksi di ${source}). Pilih slug lain agar URL /${path}/${slug} tidak saling menimpa.`;
}
