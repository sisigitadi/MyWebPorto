"use server";

import { cache } from "react";
import { revalidatePath } from "next/cache";
import { asc, desc, eq } from "drizzle-orm";
import { db, isDbConnected } from "@/db";
import * as schema from "@/db/schema";
import { getLocalStore, updateLocalStore } from "@/lib/local-store";
import { normalizeStringArray, sanitizeNarrativeMarkdown } from "@/lib/text-normalize";
import {
  ProfileSchema,
  ProjectSchema,
  ServiceSchema,
  ProductSchema,
  TestimonialSchema,
  ArticleSchema,
  CertificateSchema,
} from "@/lib/validations";
import {
  DUMMY_PROFILE,
  DUMMY_PROJECTS,
  DUMMY_SERVICES,
  DUMMY_PRODUCTS,
  DUMMY_TESTIMONIALS,
  DUMMY_ARTICLES,
  DUMMY_CERTIFICATES,
  type ProjectData,
  type ServiceData,
  type ProductData,
  type TestimonialData,
  type ArticleData,
  type CertificateData,
  type ProfileData,
} from "@/lib/dummy-data";
import {
  normalizeCertificateCategory,
  resolveCertificateCredentialUrl,
  resolveCertificateImageUrl,
} from "@/lib/certificates";
import { CODE_ARTICLES } from "@/lib/code-articles";
import { mergeCodeProjects } from "@/lib/code-projects";
import { mergeCodeProducts } from "@/lib/code-products";
import { OLD_ARTICLES_FIXED } from "@/lib/old-articles-fixed";
import { applyOldProjectFixes } from "@/lib/old-projects-fixed";
import { resolveArticleImageUrl } from "@/lib/article-covers";
import { translateText, isExternalTranslateEnabled, isTranslationErrorPayload } from "@/lib/translate";
import { getProductSlug, normalizePurchaseType, slugifyProduct } from "@/lib/product-link";
import { sanitizeError } from "@/lib/error-utils";
import { logAudit } from "@/lib/audit";
import { verifyAdmin } from "./admin-auth";
import { catalogUrl, detailUrl, getIndexNowBaseUrl, submitUrlsToIndexNow } from "@/lib/indexnow";
import { isLivePublished, normalizePublishAt } from "@/lib/publish";
import { extractClientIp } from "@/lib/client-ip";
import { isPlaceholderKey } from "@/lib/env";
import { queryAIEngine, appendPortfolioLink, detectLanguage, type EngineContext } from "@/lib/ai-engine";
import { annotateRupiahPrices } from "@/lib/price-words";
import {
  resolveCloudAIConfig,
  saveCloudAIConfig,
  type StoredCloudAIConfig,
  type CloudProvider,
} from "@/lib/cloud-ai-config";
import { submitToSigitBotCloud } from "@/lib/aibot-cloud";
import {
  getSeoConfigForAdmin,
  normalizeDisplayName,
  saveSeoConfig,
  type AdminSeoView,
  type StoredSeoConfig,
} from "@/lib/seo-config";
import { listCloudModels } from "@/lib/ai-models";
import { findSlugConflict, slugConflictMessage } from "@/lib/slug-guard";
import { saveOSApps, resolveOSApps, validateOSApps } from "@/lib/os-apps-config";
import type { OSAppConfig } from "@/lib/os-apps-meta";
import { resolveFeatures, saveFeatures, describeFeatures, validateFeatures } from "@/lib/features-config";
import type { Features } from "@/lib/features-meta";
import {
  resolveUIStrings,
  saveUIStrings,
  describeUIStrings,
  validateUIStrings,
  type UIStrings,
} from "@/lib/ui-strings-config";
import { saveProfileCards } from "@/lib/profile-cards-config";
import { sanitizeProfileCards } from "@/lib/profile-cards-meta";
import { alignHomepageServices } from "@/lib/service-taxonomy";
import { rateLimit, cleanupRateLimits } from "@/lib/rate-limit";
import {
  curatedAnswerText,
  getCuratedKnowledge,
  matchCuratedKnowledge,
  scheduleBotQa,
} from "@/lib/bot-curation";
import { headers, draftMode } from "next/headers";
import {
  getSetting,
  setSetting,
  deleteSetting,
  recordSettingHistory,
  getSettingHistory,
  getSettingHistoryById,
  type SettingHistoryRecord,
} from "@/lib/settings";
import {
  draftContentWithAI,
  type DraftPublicContext,
  type DraftSeoReport,
} from "@/lib/redaksi-draft";
import {
  resolveRedaksiAutomation,
  saveRedaksiAutomation,
  markAutomationRun,
  stageDraft,
  deleteStagedDraft,
  computePublishIntent,
} from "@/lib/redaksi-automation";
import { AUTOMATION_SECTIONS } from "@/lib/redaksi-automation-meta";
import { isRedaksiContentType, type RedaksiContentType } from "@/lib/redaksi-meta";
import { buildCoverImagePrompt, generateCoverImage } from "@/lib/ai-image";
import { analyzeSeo, type SeoAnalysis } from "@/lib/seo-keywords";
import {
  ALLOWED_IMAGE_MIMES,
  MAX_IMAGE_SIZE,
  matchesImageSignature,
  putMedia,
} from "@/lib/storage";
import { isPublished, PUBLIC_AI_ARTICLE_LIMIT, PUBLIC_AI_CONTEXT_LIMIT } from "@/lib/public-catalog";
import { bustSiteDataCache, getCachedSiteData } from "@/lib/data-cache";

function revalidateCatalogFeeds() {
  // Mutasi katalog: buang Data Cache data publik (tag site-data) agar
  // baca berikutnya mengambil data segar dari DB, bukan cache 300 detik.
  bustSiteDataCache();
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
  revalidatePath("/feed.xml");
}

// ==========================================
// PERSISTENT LOCAL FILE STORE (OFFLINE & BACKUP)
// ==========================================
// Delegated to src/lib/local-store.ts so audit logging and CRUD share one cache.

// ==========================================
// SLUG UNIQUENESS GUARD
// ==========================================
// Delegated to src/lib/slug-guard.ts.

// ==========================================
// TRANSLATE HELPER ACTION
// ==========================================
export async function translateFieldAction(
  text: string,
  from: string = "id",
  to: string = "en"
) {
  try {
    await verifyAdmin();
  } catch (authErr: unknown) {
    return {
      success: false,
      text,
      error: sanitizeError(authErr),
    };
  }

  if (!isExternalTranslateEnabled()) {
    return {
      success: false,
      text,
      error:
        "Terjemahan otomatis dinonaktifkan (ENABLE_EXTERNAL_TRANSLATE=false). Isi kolom English secara manual.",
    };
  }

  if (!text || !text.trim()) return { success: true, text: "" };
  try {
    const translated = await translateText(text, from, to);
    if (isTranslationErrorPayload(translated)) {
      return {
        success: false,
        text,
        error: "Layanan penerjemah mengembalikan respons error tidak valid.",
      };
    }
    return { success: true, text: translated };
  } catch (err: unknown) {
    console.error("Auto-translate gagal:", err);
    return {
      success: false,
      text,
      error:
        err instanceof Error
          ? err.message
          : "Gagal menerjemahkan teks. Periksa log server untuk detail teknis.",
    };
  }
}

export async function translateBatchAction(
  texts: string[],
  from: string = "id",
  to: string = "en"
) {
  try {
    await verifyAdmin();
  } catch (authErr: unknown) {
    return {
      success: false,
      results: texts,
      error: sanitizeError(authErr),
    };
  }

  if (!isExternalTranslateEnabled()) {
    return {
      success: false,
      results: texts,
      error:
        "Terjemahan otomatis dinonaktifkan (ENABLE_EXTERNAL_TRANSLATE=false). Isi kolom English secara manual.",
    };
  }

  try {
    const results: string[] = [];
    // Process in chunks of 5 to avoid overwhelming translation endpoints
    for (let i = 0; i < texts.length; i += 5) {
      const chunk = texts.slice(i, i + 5);
      const chunkResults = await Promise.all(
        chunk.map(async (t) => {
          if (!t || !t.trim()) return "";
          try {
            const res = await translateText(t, from, to);
            return isTranslationErrorPayload(res) ? "" : res;
          } catch {
            return "";
          }
        })
      );
      results.push(...chunkResults);
    }
    return { success: true, results };
  } catch (err: unknown) {
    console.error("Auto-translate batch gagal:", err);
    return {
      success: false,
      results: texts,
      error:
        err instanceof Error
          ? err.message
          : "Gagal menerjemahkan teks batch. Periksa log server untuk detail teknis.",
    };
  }
}

// ==========================================
// PROFIL SERVER ACTIONS
// ==========================================
// `strict` = jalur Data Cache: error DB melempar agar fallback tidak
// ikut ter-cache (lihat src/lib/data-cache.ts). Non-strict = perilaku lama.
async function getProfileInternal(strict = false): Promise<ProfileData> {
  const store = getLocalStore();
  const baseProfile = (store?.profile as ProfileData) || DUMMY_PROFILE;

  if (!isDbConnected) {
    if (strict) throw new Error("getProfile strict: database tidak terhubung");
    return baseProfile;
  }
  try {
    const res = await db.query.profiles.findFirst({
      where: eq(schema.profiles.id, "owner"),
    });
    if (!res) {
      try {
        const cleanDefault = {
          id: "owner",
          name: "Sigit Adi Irianto",
          headline: "Artificial Intelligence | Cybersecurity",
          headlineEn: "Artificial Intelligence | Cybersecurity",
          bio: "Saya membantu personal, UMKM dan institusi membangun kebutuhan digitalisasi yang aman, reliable dan mudah digunakan.",
          bioEn: "I help individuals, MSMEs and institutions build digitalization needs that are safe, reliable and easy to use.",
          avatarUrl: "/api/media/574c650c-80b1-4167-a752-43c858bd6482",
          email: "x@sigitadi.id",
          phone: "6285117616631",
          location: "Jakarta, Indonesia",
          cvUrl: null,
          paymentQrUrl: null,
          paymentBankInfo: null,
          availableForHire: true,
          availabilityBadge: null,
          availabilityBadgeEn: null,
          skills: [
            "Next.js 16",
            "React 19",
            "TypeScript",
            "Tailwind CSS",
            "Drizzle ORM",
            "PostgreSQL",
            "GSAP Animation",
            "System Architecture",
          ],
          stats: [
            { label: "Tahun Pengalaman", labelEn: "Years Experience", value: "24+" },
            { label: "Proyek Selesai", labelEn: "Projects Done", value: "15+" },
            { label: "Kepuasan Klien", labelEn: "Client Rating", value: "99,9%" },
          ],
          socialLinks: {
            github: "https://github.com/sisigitadi",
            linkedin: "https://www.linkedin.com/in/sigitadi/",
            portfolio: "https://sigitadi.id/",
          },
        };
        await db.insert(schema.profiles).values(cleanDefault).onConflictDoNothing();
      } catch (seedErr) {
        console.warn("Auto-seed profil awal dilewati (tabel mungkin belum ada):", seedErr);
      }
      return baseProfile;
    }
    // DB adalah source of truth untuk socialLinks — jangan merge dengan dummy/base
    // agar field yang sengaja dihapus (instagram/whatsapp) tidak muncul kembali
    const rawSocialLinks = res.socialLinks as typeof DUMMY_PROFILE.socialLinks | null | undefined;
    let cleanSocialLinks: typeof DUMMY_PROFILE.socialLinks = {};
    if (rawSocialLinks && typeof rawSocialLinks === "object") {
      cleanSocialLinks = { ...rawSocialLinks };
      (Object.keys(cleanSocialLinks) as Array<keyof typeof cleanSocialLinks>).forEach((k) => {
        if (!cleanSocialLinks[k]) delete cleanSocialLinks[k];
      });
    }

    const safeResHeadlineEn = res.headlineEn && !isTranslationErrorPayload(res.headlineEn) ? res.headlineEn.trim() : null;
    const safeResBioEn = res.bioEn && !isTranslationErrorPayload(res.bioEn) ? res.bioEn.trim() : null;
    const safeBaseHeadlineEn = baseProfile.headlineEn && !isTranslationErrorPayload(baseProfile.headlineEn) ? baseProfile.headlineEn : null;
    const safeBaseBioEn = baseProfile.bioEn && !isTranslationErrorPayload(baseProfile.bioEn) ? baseProfile.bioEn : null;

    return {
      ...baseProfile,
      ...res,
      headlineEn: safeResHeadlineEn ?? safeBaseHeadlineEn,
      bioEn: safeResBioEn ?? safeBaseBioEn,
      avatarUrl: res.avatarUrl?.trim() ? res.avatarUrl : baseProfile.avatarUrl,
      phone: res.phone ?? baseProfile.phone,
      location: res.location ?? baseProfile.location,
      cvUrl: res.cvUrl ?? baseProfile.cvUrl,
      paymentQrUrl: res.paymentQrUrl ?? baseProfile.paymentQrUrl,
      paymentBankInfo: res.paymentBankInfo ?? baseProfile.paymentBankInfo,
      availableForHire: res.availableForHire ?? baseProfile.availableForHire,
      availabilityBadge: res.availabilityBadge?.trim() ? res.availabilityBadge : null,
      availabilityBadgeEn: res.availabilityBadgeEn?.trim() ? res.availabilityBadgeEn : null,
      skills: (() => {
        const parsedSkills = normalizeStringArray(res.skills);
        return parsedSkills.length ? parsedSkills : baseProfile.skills;
      })(),
      stats: (res.stats as typeof DUMMY_PROFILE.stats)?.length
        ? (res.stats as typeof DUMMY_PROFILE.stats)
        : baseProfile.stats,
      socialLinks: cleanSocialLinks,
    };
  } catch (error) {
    if (strict) throw error;
    console.warn("Database query getProfile gagal, menggunakan data lokal:", error);
    return {
      ...baseProfile,
      headlineEn: baseProfile.headlineEn && !isTranslationErrorPayload(baseProfile.headlineEn) ? baseProfile.headlineEn : null,
      bioEn: baseProfile.bioEn && !isTranslationErrorPayload(baseProfile.bioEn) ? baseProfile.bioEn : null,
    };
  }
}

const getProfileCached = cache(async (fresh: boolean): Promise<ProfileData> =>
  getCachedSiteData("profile", () => getProfileInternal(true), {
    fallback: () => getProfileInternal(false),
    lastResort: DUMMY_PROFILE,
    fresh,
  })
);

export async function getProfile(opts: { fresh?: boolean } = {}): Promise<ProfileData> {
  const profile = await getProfileCached(Boolean(opts.fresh));
  // Nama tampil tanpa gelar menempel di SEMUA permukaan (hero, footer,
  // byline, meta/schema, llms.txt, corpus bot, admin) walau nilai lama di
  // DB/admin masih menyimpannya. Pendidikan tetap fakta terpisah.
  return { ...profile, name: normalizeDisplayName(profile.name) };
}

export async function updateProfile(data: unknown) {
  try {
    await verifyAdmin();
  } catch (authErr: unknown) {
    return {
      success: false,
      error: sanitizeError(authErr),
    };
  }

  const parsed = ProfileSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Validasi profil gagal" };
  }

  // Field English dipakai apa adanya. Tidak ada terjemahan otomatis saat simpan:
  // penerjemahan mengirim teks ke layanan pihak ketiga (lihat src/lib/translate.ts)
  // dan hanya dijalankan bila admin menekan tombol "Terjemahkan (ID → EN)".
  const rawHeadlineEn = parsed.data.headlineEn?.trim() || null;
  const rawBioEn = parsed.data.bioEn?.trim() || null;
  const headlineEn = rawHeadlineEn && !isTranslationErrorPayload(rawHeadlineEn) ? rawHeadlineEn : null;
  const bioEn = rawBioEn && !isTranslationErrorPayload(rawBioEn) ? rawBioEn : null;
  const availabilityBadge = parsed.data.availabilityBadge?.trim() || null;
  const availabilityBadgeEn = parsed.data.availabilityBadgeEn?.trim() || null;

  // Bersihkan socialLinks: hapus field yang kosong/null agar tidak tersimpan di DB
  const cleanSocialLinks = { ...parsed.data.socialLinks };
  (Object.keys(cleanSocialLinks) as Array<keyof typeof cleanSocialLinks>).forEach((k) => {
    if (!cleanSocialLinks[k]) delete cleanSocialLinks[k];
  });

  const payload: ProfileData = {
    ...DUMMY_PROFILE,
    ...parsed.data,
    // Simpan nama tanpa gelar menempel agar nilai DB/admin ikut bersih.
    name: normalizeDisplayName(parsed.data.name),
    id: "owner",
    headlineEn: headlineEn || null,
    bioEn: bioEn || null,
    availabilityBadge,
    availabilityBadgeEn: availabilityBadgeEn || availabilityBadge,
    socialLinks: cleanSocialLinks,
  };

  // Simpan secara persisten ke disk lokal dan memori
  updateLocalStore("profile", payload);

  if (isDbConnected) {
    try {
      await db
        .insert(schema.profiles)
        .values({
          ...payload,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: schema.profiles.id,
          set: {
            ...payload,
            updatedAt: new Date(),
          },
        });
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : String(error);
      console.warn("Sinkronisasi database updateProfile gagal (perubahan aman di fallback local-store):", errMsg);
    }
  }

  // Sinkronkan ke store_config HANYA jika info pembayaran mengalami perubahan sebenarnya
  if (payload.paymentBankInfo !== undefined || payload.paymentQrUrl !== undefined) {
    try {
      const { getStoreConfig, saveStoreConfig } = await import("@/lib/order-actions");
      const { parseLegacyBankInfo } = await import("@/lib/whatsapp-order");
      const currentCfg = await getStoreConfig();
      const parsed = payload.paymentBankInfo !== undefined
        ? parseLegacyBankInfo(payload.paymentBankInfo)
        : currentCfg.bankAccounts;
      const targetQris = payload.paymentQrUrl !== undefined ? (payload.paymentQrUrl || "") : currentCfg.qrisImageUrl;
      const bankChanged = JSON.stringify(parsed) !== JSON.stringify(currentCfg.bankAccounts);
      const qrisChanged = targetQris !== currentCfg.qrisImageUrl;
      if (bankChanged || qrisChanged) {
        await saveStoreConfig({
          bankAccounts: parsed,
          qrisImageUrl: targetQris,
        });
      }
    } catch (syncCfgErr) {
      console.warn("Sinkronisasi store_config dari profile warning:", syncCfgErr);
    }
  }

  void logAudit({ action: "save", entity: "profile", entityId: "owner", detail: payload.name });
  bustSiteDataCache();
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/admin/profile");
  return { success: true, message: "Profil berhasil disimpan!", data: payload };
}

export async function getProfileCardsAction() {
  const { resolveProfileCards } = await import("@/lib/profile-cards-config");
  return await resolveProfileCards();
}

export async function saveProfileCardsAction(input: unknown) {
  try {
    await verifyAdmin();
  } catch (authErr: unknown) {
    return {
      success: false,
      error: sanitizeError(authErr),
    };
  }

  try {
    const { saveProfileCards } = await import("@/lib/profile-cards-config");
    const cards = await saveProfileCards(input);
    void logAudit({
      action: "update",
      entity: "settings",
      entityId: "profile_cards",
      detail: "Memperbarui kartu profil OS",
    });
    bustSiteDataCache();
    revalidatePath("/", "layout");
    revalidatePath("/");
    revalidatePath("/admin/profile");
    return { success: true, data: cards };
  } catch (err: unknown) {
    return { success: false, error: sanitizeError(err) };
  }
}


// ==========================================
// PROYEK SERVER ACTIONS
// ==========================================
async function getProjectsInternal(includeScheduled: boolean, strict = false): Promise<ProjectData[]> {
  const store = getLocalStore();
  const baseProjects = (store?.projects as ProjectData[]) || DUMMY_PROJECTS;
  const visible = (list: ProjectData[]) =>
    includeScheduled ? list : list.filter((p) => isLivePublished(p));

  const sortedBase = [...baseProjects]
    .map((p, idx) => ({ ...p, order: p.order ?? idx + 1 }))
    .sort((a, b) => a.order - b.order);
  if (!isDbConnected) {
    if (strict) throw new Error("getProjects strict: database tidak terhubung");
    return visible(sortedBase);
  }
  try {
    const list = await db.query.projects.findMany({
      orderBy: [asc(schema.projects.order), desc(schema.projects.createdAt)],
    });
    if (!list || list.length === 0) {
      try {
        for (let i = 0; i < DUMMY_PROJECTS.length; i++) {
          const p = DUMMY_PROJECTS[i];
          await db
            .insert(schema.projects)
            .values({
              id: p.id,
              slug: p.slug,
              title: p.title,
              titleEn: p.titleEn || null,
              summary: p.summary,
              summaryEn: p.summaryEn || null,
              description: p.description,
              descriptionEn: p.descriptionEn || null,
              imageUrl: p.thumbnailUrl,
              demoUrl: p.demoUrl || null,
              repoUrl: p.repoUrl || null,
              techStacks: p.techStack,
              featured: p.featured,
              published: p.published,
              order: i + 1,
            })
            .onConflictDoNothing();
        }
      } catch (seedErr) {
        console.warn("Auto-seed projects dilewati:", seedErr);
      }
      return visible(sortedBase);
    }
    return visible(
      list.map((p) => {
        const summaryId =
          (p.summary && p.summary.trim()) ||
          p.description.slice(0, 120) + (p.description.length > 120 ? "..." : "");
        const rawSummaryEn =
          (p.summaryEn && p.summaryEn.trim()) ||
          (p.descriptionEn
            ? p.descriptionEn.slice(0, 120) + (p.descriptionEn.length > 120 ? "..." : "")
            : null);
        const summaryEn = rawSummaryEn && !isTranslationErrorPayload(rawSummaryEn) ? rawSummaryEn : null;

        return {
          id: p.id,
          title: p.title,
          titleEn: p.titleEn && !isTranslationErrorPayload(p.titleEn) ? p.titleEn : null,
          slug: p.slug,
          summary: summaryId,
          summaryEn: summaryEn,
          description: sanitizeNarrativeMarkdown(p.description),
          descriptionEn:
            p.descriptionEn && !isTranslationErrorPayload(p.descriptionEn)
              ? sanitizeNarrativeMarkdown(p.descriptionEn)
              : null,
          thumbnailUrl: p.imageUrl?.trim() || "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?q=80&w=800&auto=format&fit=crop",
          techStack: normalizeStringArray(p.techStacks),
          demoUrl: p.demoUrl || undefined,
          repoUrl: p.repoUrl || undefined,
          featured: p.featured,
          published: p.published ?? true,
          publishAt: p.publishAt ? p.publishAt.toISOString() : null,
          order: p.order ?? 0,
          createdAt: p.createdAt ? p.createdAt.toISOString().split("T")[0] : new Date().toISOString().split("T")[0],
          updatedAt: p.updatedAt ? p.updatedAt.toISOString() : undefined,
        }
      })
    );
  } catch (error) {
    if (strict) throw error;
    console.warn("Database query getProjects gagal, menggunakan data lokal:", error);
    const sorted = [...baseProjects].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    return visible(sorted.map((p, idx) => ({
      ...p,
      order: p.order ?? idx + 1,
      description: sanitizeNarrativeMarkdown(p.description),
      titleEn: p.titleEn && !isTranslationErrorPayload(p.titleEn) ? p.titleEn : null,
      summaryEn: p.summaryEn && !isTranslationErrorPayload(p.summaryEn) ? p.summaryEn : null,
      descriptionEn:
        p.descriptionEn && !isTranslationErrorPayload(p.descriptionEn)
          ? sanitizeNarrativeMarkdown(p.descriptionEn)
          : null,
      techStack: normalizeStringArray(p.techStack),
    })));
  }
}

// Publik lewat Data Cache; admin (includeScheduled) selalu baca DB langsung
// agar proyek terjadwal & hasil simpan langsung terlihat apa adanya.
const getProjectsCached = cache(async (includeScheduled: boolean, fresh = false): Promise<ProjectData[]> => {
  // Admin (includeScheduled) membaca database apa adanya; proyek kode
  // (Agency Hub) hanya digabung ke daftar publik agar katalog, detail,
  // sitemap, dan llms.txt konsisten tanpa baris database. Slug yang
  // sudah dibuat admin menang — lihat mergeCodeProjects.
  if (includeScheduled) return getProjectsInternal(true, false);
  const list = await getCachedSiteData("projects", () => getProjectsInternal(false, true), {
    fallback: () => getProjectsInternal(false, false),
    lastResort: DUMMY_PROJECTS,
    fresh,
  });
  // Badan 6 proyek lama diganti versi bersih dari kode (klaim metrik
  // template tak terbukti dibuang); judul/summary/meta/demo DB tetap.
  // Edit admin pada badan 6 slug itu tidak tampil sampai override di
  // old-projects-fixed.ts diperbarui/dihapus.
  return mergeCodeProjects(applyOldProjectFixes(list));
});

export async function getProjects(
  opts: { includeScheduled?: boolean; fresh?: boolean } = {}
): Promise<ProjectData[]> {
  if (opts.includeScheduled) {
    await verifyAdmin();
  }
  return getProjectsCached(Boolean(opts.includeScheduled), Boolean(opts.fresh));
}

export async function saveProject(data: unknown) {
  try {
    await verifyAdmin();
  } catch (authErr: unknown) {
    return {
      success: false,
      error: sanitizeError(authErr),
    };
  }

  const parsed = ProjectSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Validasi proyek gagal" };
  }

  // Jaga keunikan slug sebelum menulis apa pun ke local store maupun database.
  const projectSlugConflict = await findSlugConflict("projects", parsed.data.slug, parsed.data.id);
  if (projectSlugConflict) {
    return {
      success: false,
      error: slugConflictMessage("projects", parsed.data.slug, projectSlugConflict),
    };
  }

  // Field English dipakai apa adanya (tanpa terjemahan otomatis). Penerjemahan
  // hanya terjadi bila admin menekan tombol "Terjemahkan (ID → EN)".
  const rawTitleEn = parsed.data.titleEn?.trim() || null;
  const rawDescriptionEn = parsed.data.descriptionEn?.trim() || null;
  const titleEn = rawTitleEn && !isTranslationErrorPayload(rawTitleEn) ? rawTitleEn : null;
  const descriptionEn = rawDescriptionEn && !isTranslationErrorPayload(rawDescriptionEn) ? rawDescriptionEn : null;

  const { id, ...rest } = parsed.data;
  const projectData = {
    ...rest,
    titleEn: titleEn,
    descriptionEn: descriptionEn,
  };

  const rawData = data as Record<string, unknown>;
  const customSummary = typeof rawData?.summary === "string" && rawData.summary.trim() ? rawData.summary.trim() : null;
  const customSummaryEn = typeof rawData?.summaryEn === "string" && rawData.summaryEn.trim() ? rawData.summaryEn.trim() : null;

  const summaryId =
    customSummary ||
    projectData.description.slice(0, 120) + (projectData.description.length > 120 ? "..." : "");
  const summaryEn =
    customSummaryEn ||
    (projectData.descriptionEn
      ? projectData.descriptionEn.slice(0, 120) + (projectData.descriptionEn.length > 120 ? "..." : "")
      : null);

  const targetId = id || crypto.randomUUID();
  const publishAtISO = normalizePublishAt(projectData.publishAt);
  const dummyItem: ProjectData = {
    id: targetId,
    title: projectData.title,
    titleEn: projectData.titleEn,
    slug: projectData.slug,
    summary: summaryId,
    summaryEn: summaryEn,
    description: projectData.description,
    descriptionEn: projectData.descriptionEn,
    thumbnailUrl: projectData.imageUrl?.trim() || "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?q=80&w=800&auto=format&fit=crop",
    techStack: projectData.techStacks || [],
    demoUrl: projectData.demoUrl || null,
    repoUrl: projectData.repoUrl || null,
    featured: projectData.featured ?? false,
    published: projectData.published ?? true,
    publishAt: publishAtISO,
    createdAt: new Date().toISOString().split("T")[0],
  };

  // Simpan secara persisten ke berkas lokal
  const store = getLocalStore();
  const currentList = (store?.projects as ProjectData[]) || [...DUMMY_PROJECTS];
  const existingIdx = currentList.findIndex((p) => p.id === targetId || (id && p.id === id) || (p.slug && p.slug === dummyItem.slug));
  if (existingIdx >= 0) {
    currentList[existingIdx] = {
      ...currentList[existingIdx],
      ...dummyItem,
      id: currentList[existingIdx].id,
    };
  } else {
    currentList.unshift(dummyItem);
  }
  updateLocalStore("projects", currentList);

  const publishAtDate = publishAtISO ? new Date(publishAtISO) : null;
  if (isDbConnected) {
    try {
      await db
        .insert(schema.projects)
        .values({
          id: targetId,
          ...projectData,
          publishAt: publishAtDate,
          summary: summaryId,
          summaryEn: summaryEn,
          imageUrl: projectData.imageUrl,
          techStacks: projectData.techStacks,
        })
        .onConflictDoUpdate({
          target: schema.projects.id,
          set: {
            ...projectData,
            publishAt: publishAtDate,
            summary: summaryId,
            summaryEn: summaryEn,
            imageUrl: projectData.imageUrl,
            techStacks: projectData.techStacks,
            updatedAt: new Date(),
          },
        });
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error("Sinkronisasi database saveProject gagal:", errMsg);
      if (errMsg.includes("does not exist") || errMsg.includes("relation")) {
        return {
          success: false,
          error: "Tabel 'projects' belum ada di database PostgreSQL (Supabase). Harap jalankan 'npm run db:push' di terminal Anda.",
        };
      }
      return {
        success: false,
        error: "Gagal menyimpan proyek ke database. Periksa log server untuk detail teknis.",
      };
    }
  }

  void logAudit({ action: "save", entity: "projects", entityId: targetId, detail: dummyItem.title });
  if (isLivePublished(dummyItem)) {
    void submitUrlsToIndexNow([detailUrl("proyek", dummyItem.slug)]);
  }
  revalidatePath("/");
  revalidatePath("/(public)", "layout");
  revalidatePath("/proyek");
  revalidatePath("/proyek/[slug]", "page");
  revalidatePath("/admin/projects");
  revalidateCatalogFeeds();
  return { success: true, message: "Proyek berhasil disimpan!" };
}

export async function deleteProject(id: string) {
  try {
    await verifyAdmin();
  } catch (authErr: unknown) {
    return {
      success: false,
      error: sanitizeError(authErr),
    };
  }

  const store = getLocalStore();

  // DB dulu: bila hapus di database gagal, local store tidak ikut terlanjur diubah.
  if (isDbConnected) {
    try {
      await db.delete(schema.projects).where(eq(schema.projects.id, id));
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error("Sinkronisasi database deleteProject gagal:", errMsg);
      return {
        success: false,
        error: "Gagal menghapus proyek dari database. Periksa log server untuk detail teknis.",
      };
    }
  }

  if (store?.projects) {
    const updated = (store.projects as ProjectData[]).filter((p) => p.id !== id && (!p.slug || p.slug !== id));
    updateLocalStore("projects", updated);
  }

  void logAudit({ action: "delete", entity: "projects", entityId: id });
  void submitUrlsToIndexNow([catalogUrl("proyek")]);
  revalidatePath("/");
  revalidatePath("/(public)", "layout");
  revalidatePath("/proyek");
  revalidatePath("/admin/projects");
  revalidateCatalogFeeds();
  return { success: true, message: "Proyek berhasil dihapus!" };
}

export async function reorderProjects(items: { id: string; order: number }[]) {
  try {
    await verifyAdmin();
  } catch (authErr: unknown) {
    return {
      success: false,
      error: sanitizeError(authErr),
    };
  }

  if (!Array.isArray(items) || items.length === 0) {
    return { success: false, error: "Daftar urutan proyek tidak valid" };
  }

  if (isDbConnected) {
    try {
      await db.transaction(async (tx) => {
        for (const item of items) {
          if (!item.id || !Number.isFinite(item.order)) continue;
          await tx
            .update(schema.projects)
            .set({ order: Math.trunc(item.order), updatedAt: new Date() })
            .where(eq(schema.projects.id, item.id));
        }
      });
    } catch (error) {
      console.error("Gagal memperbarui urutan proyek di DB:", error);
      return { success: false, error: "Gagal memperbarui urutan proyek di database." };
    }
  }

  const store = getLocalStore();
  const currentList = (store?.projects as ProjectData[]) || [...DUMMY_PROJECTS];
  const orderMap = new Map(items.map((i) => [i.id, i.order]));
  const updatedList = currentList.map((p, idx) => {
    if (orderMap.has(p.id)) {
      return { ...p, order: orderMap.get(p.id)! };
    }
    return { ...p, order: p.order ?? idx + 1 };
  });
  updatedList.sort((a, b) => a.order - b.order);
  updateLocalStore("projects", updatedList);

  void logAudit({
    action: "save",
    entity: "projects",
    entityId: "reorder",
    detail: `Mengatur ulang urutan ${items.length} proyek`,
  });

  revalidatePath("/");
  revalidatePath("/(public)", "layout");
  revalidatePath("/proyek");
  revalidatePath("/admin/projects");
  revalidateCatalogFeeds();
  return { success: true, message: "Urutan proyek berhasil diperbarui!" };
}

// ==========================================
// LAYANAN SERVER ACTIONS
// ==========================================
async function getServicesInternal(includeUnpublished = false, strict = false): Promise<ServiceData[]> {
  const store = getLocalStore();
  const baseServices = (store?.services as ServiceData[]) || DUMMY_SERVICES;
  const visible = (rows: ServiceData[]) => (includeUnpublished ? rows : rows.filter(isPublished));

  const sortedBase = [...baseServices].sort((a, b) => a.order - b.order);
  if (!isDbConnected) {
    if (strict) throw new Error("getServices strict: database tidak terhubung");
    return visible(alignHomepageServices(sortedBase));
  }
  try {
    const list = await db.query.services.findMany({
      orderBy: [asc(schema.services.order)],
    });
    if (!list || list.length === 0) {
      try {
        for (const s of DUMMY_SERVICES) {
          await db
            .insert(schema.services)
            .values({
              id: s.id,
              title: s.title,
              titleEn: s.titleEn || null,
              description: s.description,
              descriptionEn: s.descriptionEn || null,
              order: s.order,
              published: s.published,
            })
            .onConflictDoNothing();
        }
      } catch (seedErr) {
        console.warn("Auto-seed services dilewati:", seedErr);
      }
      return visible(alignHomepageServices(sortedBase));
    }
    return visible(
      alignHomepageServices(
        list.map((s) => ({
          id: s.id,
          order: s.order,
          title: s.title,
          titleEn: s.titleEn && !isTranslationErrorPayload(s.titleEn) ? s.titleEn : null,
          description: s.description,
          descriptionEn: s.descriptionEn && !isTranslationErrorPayload(s.descriptionEn) ? s.descriptionEn : null,
          published: s.published ?? true,
        }))
      )
    );
  } catch (error) {
    if (strict) throw error;
    console.warn("Database query getServices gagal, menggunakan data lokal:", error);
    const sorted = [...baseServices].sort((a, b) => a.order - b.order);
    return visible(
      alignHomepageServices(
        sorted.map((s, idx) => ({
          ...s,
          order: s.order ?? idx + 1,
          titleEn: s.titleEn && !isTranslationErrorPayload(s.titleEn) ? s.titleEn : null,
          descriptionEn: s.descriptionEn && !isTranslationErrorPayload(s.descriptionEn) ? s.descriptionEn : null,
        }))
      )
    );
  }
}

const getServicesCached = cache(async (includeUnpublished: boolean, fresh = false): Promise<ServiceData[]> => {
  if (includeUnpublished) return getServicesInternal(true, false);
  return getCachedSiteData("services", () => getServicesInternal(false, true), {
    fallback: () => getServicesInternal(false, false),
    lastResort: DUMMY_SERVICES.filter(isPublished),
    fresh,
  });
});

export async function getServices(
  opts: { includeUnpublished?: boolean; fresh?: boolean } = {}
): Promise<ServiceData[]> {
  if (opts.includeUnpublished) {
    await verifyAdmin();
  }
  return getServicesCached(Boolean(opts.includeUnpublished), Boolean(opts.fresh));
}

export async function saveService(data: unknown) {
  try {
    await verifyAdmin();
  } catch (authErr: unknown) {
    return {
      success: false,
      error: sanitizeError(authErr),
    };
  }

  const parsed = ServiceSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Validasi layanan gagal" };
  }

  // Field English dipakai apa adanya (tanpa terjemahan otomatis). Penerjemahan
  // hanya terjadi bila admin menekan tombol "Terjemahkan (ID → EN)".
  const rawTitleEn = parsed.data.titleEn?.trim() || null;
  const rawDescriptionEn = parsed.data.descriptionEn?.trim() || null;
  const titleEn = rawTitleEn && !isTranslationErrorPayload(rawTitleEn) ? rawTitleEn : null;
  const descriptionEn = rawDescriptionEn && !isTranslationErrorPayload(rawDescriptionEn) ? rawDescriptionEn : null;

  const { id, ...rest } = parsed.data;
  const serviceData = {
    ...rest,
    titleEn: titleEn,
    descriptionEn: descriptionEn,
  };

  const targetId = id || crypto.randomUUID();
  const dummyItem: ServiceData = {
    id: targetId,
    order: serviceData.order ?? 1,
    title: serviceData.title,
    titleEn: serviceData.titleEn,
    description: serviceData.description,
    descriptionEn: serviceData.descriptionEn,
    published: serviceData.published ?? true,
  };

  // Simpan ke disk lokal
  const store = getLocalStore();
  const currentList = (store?.services as ServiceData[]) || [...DUMMY_SERVICES];
  const existingIdx = currentList.findIndex((s) => s.id === targetId || (id && s.id === id));
  if (existingIdx >= 0) {
    currentList[existingIdx] = {
      ...currentList[existingIdx],
      ...dummyItem,
      id: currentList[existingIdx].id,
    };
  } else {
    currentList.push(dummyItem);
  }
  updateLocalStore("services", currentList);

  if (isDbConnected) {
    try {
      await db
        .insert(schema.services)
        .values({
          id: targetId,
          ...serviceData,
        })
        .onConflictDoUpdate({
          target: schema.services.id,
          set: {
            ...serviceData,
            updatedAt: new Date(),
          },
        });
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error("Sinkronisasi database saveService gagal:", errMsg);
      if (errMsg.includes("does not exist") || errMsg.includes("relation")) {
        return {
          success: false,
          error: "Tabel 'services' belum ada di database PostgreSQL (Supabase). Harap jalankan 'npm run db:push' di terminal Anda.",
        };
      }
      return {
        success: false,
        error: "Gagal menyimpan layanan ke database. Periksa log server untuk detail teknis.",
      };
    }
  }

  void logAudit({ action: "save", entity: "services", entityId: targetId, detail: serviceData.title });
  revalidatePath("/");
  revalidatePath("/(public)", "layout");
  revalidatePath("/admin/services");
  revalidateCatalogFeeds();
  return { success: true, message: "Layanan berhasil disimpan!" };
}

export async function deleteService(id: string) {
  try {
    await verifyAdmin();
  } catch (authErr: unknown) {
    return {
      success: false,
      error: sanitizeError(authErr),
    };
  }

  const store = getLocalStore();

  // DB dulu: bila hapus di database gagal, local store tidak ikut terlanjur diubah.
  if (isDbConnected) {
    try {
      await db.delete(schema.services).where(eq(schema.services.id, id));
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error("Sinkronisasi database deleteService gagal:", errMsg);
      return {
        success: false,
        error: "Gagal menghapus layanan dari database. Periksa log server untuk detail teknis.",
      };
    }
  }

  if (store?.services) {
    const updated = (store.services as ServiceData[]).filter((s) => s.id !== id);
    updateLocalStore("services", updated);
  }

  void logAudit({ action: "delete", entity: "services", entityId: id });
  revalidatePath("/");
  revalidatePath("/(public)", "layout");
  revalidatePath("/admin/services");
  revalidateCatalogFeeds();
  return { success: true, message: "Layanan berhasil dihapus!" };
}

export async function reorderServices(items: { id: string; order: number }[]) {
  try {
    await verifyAdmin();
  } catch (authErr: unknown) {
    return {
      success: false,
      error: sanitizeError(authErr),
    };
  }

  if (!Array.isArray(items) || items.length === 0) {
    return { success: false, error: "Daftar urutan layanan tidak valid" };
  }

  if (isDbConnected) {
    try {
      await db.transaction(async (tx) => {
        for (const item of items) {
          if (!item.id || !Number.isFinite(item.order)) continue;
          await tx
            .update(schema.services)
            .set({ order: Math.trunc(item.order), updatedAt: new Date() })
            .where(eq(schema.services.id, item.id));
        }
      });
    } catch (error) {
      console.error("Gagal memperbarui urutan layanan di DB:", error);
      return { success: false, error: "Gagal memperbarui urutan layanan di database." };
    }
  }

  const store = getLocalStore();
  const currentList = (store?.services as ServiceData[]) || [...DUMMY_SERVICES];
  const orderMap = new Map(items.map((i) => [i.id, i.order]));
  const updatedList = currentList.map((s) => {
    if (orderMap.has(s.id)) {
      return { ...s, order: orderMap.get(s.id)! };
    }
    return s;
  });
  updatedList.sort((a, b) => a.order - b.order);
  updateLocalStore("services", updatedList);

  void logAudit({
    action: "save",
    entity: "services",
    entityId: "reorder",
    detail: `Mengatur ulang urutan ${items.length} layanan`,
  });

  revalidatePath("/");
  revalidatePath("/(public)", "layout");
  revalidatePath("/admin/services");
  revalidateCatalogFeeds();
  return { success: true, message: "Urutan layanan berhasil diperbarui!" };
}

// ==========================================
// PRODUK SERVER ACTIONS
// ==========================================
async function getProductsInternal(includeUnpublished = false, strict = false): Promise<ProductData[]> {
  const store = getLocalStore();
  const baseProducts = (store?.products as ProductData[]) || DUMMY_PRODUCTS;
  const visible = (rows: ProductData[]) => (includeUnpublished ? rows : rows.filter(isPublished));

  const sanitizeProduct = (p: ProductData): ProductData => ({
    ...p,
    gallery: normalizeStringArray(p.gallery),
    titleEn: p.titleEn && !isTranslationErrorPayload(p.titleEn) ? p.titleEn : null,
    descriptionEn: p.descriptionEn && !isTranslationErrorPayload(p.descriptionEn) ? p.descriptionEn : null,
  });

  const sortedBase = [...baseProducts]
    .map((p, idx) => ({ ...p, order: p.order ?? idx + 1 }))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  if (!isDbConnected) {
    if (strict) throw new Error("getProducts strict: database tidak terhubung");
    return visible(mergeCodeProducts(sortedBase.map(sanitizeProduct)));
  }
  try {
    const list = await db.query.products.findMany({
      orderBy: [asc(schema.products.order)],
    });

    if (!list || list.length === 0) {
      try {
        for (let i = 0; i < DUMMY_PRODUCTS.length; i++) {
          const pr = DUMMY_PRODUCTS[i];
          await db
            .insert(schema.products)
            .values({
              id: pr.id,
              slug: pr.slug || null,
              title: pr.title,
              titleEn: pr.titleEn || null,
              description: pr.description,
              descriptionEn: pr.descriptionEn || null,
              imageUrl: pr.thumbnailUrl,
              priceLabel: pr.priceFormatted,
              ctaUrl: pr.ctaUrl || null,
              purchaseType: pr.purchaseType ?? "whatsapp",
              customWhatsapp: pr.customWhatsapp || null,
              customButtonLabel: pr.customButtonLabel || null,
              published: pr.published,
              order: i + 1,
            })
            .onConflictDoNothing();
        }
      } catch (seedErr) {
        console.warn("Auto-seed products dilewati:", seedErr);
      }
      return visible(mergeCodeProducts(sortedBase.map(sanitizeProduct)));
    }
    return visible(
      mergeCodeProducts(
        list.map((p) => ({
          id: p.id,
          slug: p.slug || null,
          title: p.title,
          titleEn: p.titleEn && !isTranslationErrorPayload(p.titleEn) ? p.titleEn : null,
          description: p.description,
          descriptionEn: p.descriptionEn && !isTranslationErrorPayload(p.descriptionEn) ? p.descriptionEn : null,
          priceFormatted: p.priceLabel || "Gratis / Diskusi",
          priceLabelEn: p.priceLabelEn || null,
          comparePriceLabel: p.comparePriceLabel || null,
          priceAmount: typeof p.priceAmount === "number" ? p.priceAmount : null,
          badge: p.badge || null,
          category: p.category || null,
          stock: typeof p.stock === "number" ? p.stock : null,
          gallery: normalizeStringArray(p.gallery),
          thumbnailUrl: p.imageUrl?.trim() || "https://images.unsplash.com/photo-1517842645767-c639042777db?q=80&w=600&auto=format&fit=crop",
          ctaUrl: p.ctaUrl || "#kontak",
          purchaseType: normalizePurchaseType(p.purchaseType),
          customWhatsapp: p.customWhatsapp?.trim() || null,
          customButtonLabel: p.customButtonLabel?.trim() || null,
          referralCode: p.referralCode?.trim() || null,
          published: p.published ?? true,
          order: p.order ?? 0,
          updatedAt: p.updatedAt ? p.updatedAt.toISOString() : undefined,
          createdAt: p.createdAt ? p.createdAt.toISOString() : undefined,
        }))
      )
    );
  } catch (error) {
    if (strict) throw error;
    console.warn("Database query getProducts gagal, menggunakan data lokal:", error);
    return visible(mergeCodeProducts(sortedBase.map(sanitizeProduct)));
  }
}

const getProductsCached = cache(async (includeUnpublished: boolean, fresh = false): Promise<ProductData[]> => {
  if (includeUnpublished) return getProductsInternal(true, false);
  return getCachedSiteData("products", () => getProductsInternal(false, true), {
    fallback: () => getProductsInternal(false, false),
    lastResort: mergeCodeProducts(DUMMY_PRODUCTS).filter(isPublished),
    fresh,
  });
});

export async function getProducts(
  opts: { includeUnpublished?: boolean; fresh?: boolean } = {}
): Promise<ProductData[]> {
  if (opts.includeUnpublished) {
    await verifyAdmin();
  }
  // Produk kode (afiliasi) digabung DI LUAR Data Cache agar produk kode baru
  // tetap terbaca di sitemap/llms.txt saat cache lama aktif, sambil menjaga
  // isolasi item unpublished untuk pemanggil non-admin.
  const merged = mergeCodeProducts(
    await getProductsCached(Boolean(opts.includeUnpublished), Boolean(opts.fresh))
  );
  return opts.includeUnpublished ? merged : merged.filter(isPublished);
}

export async function saveProduct(data: unknown) {
  try {
    await verifyAdmin();
  } catch (authErr: unknown) {
    return {
      success: false,
      error: sanitizeError(authErr),
    };
  }

  const parsed = ProductSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Validasi produk gagal" };
  }

  // Produk boleh dibuat tanpa slug eksplisit: bila kosong, simpan NULL
  // (URL publik jatuh ke id) sehingga tidak menabrak constraint UNIQUE slug.
  const effectiveProductSlug = parsed.data.slug?.trim() ? slugifyProduct(parsed.data.slug) : null;
  if (effectiveProductSlug) {
    const productSlugConflict = await findSlugConflict("products", effectiveProductSlug, parsed.data.id);
    if (productSlugConflict) {
      return {
        success: false,
        error: slugConflictMessage("products", effectiveProductSlug, productSlugConflict),
      };
    }
  }

  // Field English dipakai apa adanya (tanpa terjemahan otomatis). Penerjemahan
  // hanya terjadi bila admin menekan tombol "Terjemahkan (ID → EN)".
  const rawTitleEn = parsed.data.titleEn?.trim() || null;
  const rawDescriptionEn = parsed.data.descriptionEn?.trim() || null;
  const titleEn = rawTitleEn && !isTranslationErrorPayload(rawTitleEn) ? rawTitleEn : null;
  const descriptionEn = rawDescriptionEn && !isTranslationErrorPayload(rawDescriptionEn) ? rawDescriptionEn : null;

  const { id, ...rest } = parsed.data;
  const productData = {
    ...rest,
    slug: effectiveProductSlug,
    titleEn: titleEn,
    descriptionEn: descriptionEn,
  };

  const ctaUrl = parsed.data.ctaUrl?.trim() || null;
  const targetId = id || crypto.randomUUID();
  const galleryUrls = (productData.gallery || []).filter((u) => typeof u === "string" && u.trim()).slice(0, 10);
  const dummyItem: ProductData = {
    id: targetId,
    slug: productData.slug || null,
    title: productData.title,
    titleEn: productData.titleEn,
    description: productData.description,
    descriptionEn: productData.descriptionEn,
    priceFormatted: productData.priceLabel || "Gratis / Diskusi",
    priceLabelEn: productData.priceLabelEn?.trim() || null,
    comparePriceLabel: productData.comparePriceLabel?.trim() || null,
    priceAmount: typeof productData.priceAmount === "number" ? productData.priceAmount : null,
    badge: productData.badge?.trim() || null,
    category: productData.category?.trim() || null,
    stock: typeof productData.stock === "number" ? productData.stock : null,
    gallery: galleryUrls,
    thumbnailUrl: productData.imageUrl?.trim() || "https://images.unsplash.com/photo-1517842645767-c639042777db?q=80&w=600&auto=format&fit=crop",
    ctaUrl: ctaUrl || "#kontak",
    purchaseType: productData.purchaseType ?? "whatsapp",
    customWhatsapp: productData.customWhatsapp?.trim() || null,
    customButtonLabel: productData.customButtonLabel?.trim() || null,
    referralCode: productData.referralCode?.trim() || null,
    published: productData.published ?? true,
  };

  // Simpan ke disk lokal
  const store = getLocalStore();
  const currentList = (store?.products as ProductData[]) || [...DUMMY_PRODUCTS];
  const existingIdx = currentList.findIndex((p) => p.id === targetId || (id && p.id === id) || (p.slug && p.slug === effectiveProductSlug));
  const previousProduct = existingIdx >= 0 ? currentList[existingIdx] : null;
  if (existingIdx >= 0) {
    currentList[existingIdx] = {
      ...currentList[existingIdx],
      ...dummyItem,
      id: currentList[existingIdx].id,
    };
  } else {
    currentList.push(dummyItem);
  }
  updateLocalStore("products", currentList);

  if (isDbConnected) {
    try {
      const dbProductData = {
        id: targetId,
        ...productData,
        ctaUrl,
        gallery: galleryUrls,
      };

      await db
        .insert(schema.products)
        .values(dbProductData)
        .onConflictDoUpdate({
          target: schema.products.id,
          set: {
            ...productData,
            ctaUrl,
            gallery: galleryUrls,
            updatedAt: new Date(),
          },
        });
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error("Sinkronisasi database saveProduct gagal:", errMsg);
      if (errMsg.includes("does not exist") || errMsg.includes("relation")) {
        return {
          success: false,
          error: "Tabel 'products' belum ada di database PostgreSQL (Supabase). Harap jalankan 'npm run db:push' di terminal Anda.",
        };
      }
      return {
        success: false,
        error: "Gagal menyimpan produk ke database. Periksa log server untuk detail teknis.",
      };
    }
  }

  void logAudit({ action: "save", entity: "products", entityId: targetId, detail: dummyItem.title });
  // Ping hanya untuk produk publish (slug publik bisa jatuh ke id bila slug kosong).
  if (dummyItem.published) {
    void submitUrlsToIndexNow([detailUrl("toko", getProductSlug(dummyItem))]);
  }
  revalidatePath("/");
  revalidatePath("/(public)", "layout");
  revalidatePath("/toko");
  revalidatePath("/toko/[slug]", "page");
  if (previousProduct) revalidatePath(`/toko/${getProductSlug(previousProduct)}`);
  revalidatePath(`/toko/${getProductSlug(dummyItem)}`);
  revalidatePath("/admin/products");
  revalidateCatalogFeeds();
  return { success: true, message: "Produk berhasil disimpan!" };
}

export async function deleteProduct(id: string) {
  try {
    await verifyAdmin();
  } catch (authErr: unknown) {
    return {
      success: false,
      error: sanitizeError(authErr),
    };
  }

  const store = getLocalStore();
  const deletedProduct = (store?.products as ProductData[] | undefined)?.find((p) => p.id === id || (p.slug && p.slug === id));

  // DB dulu: bila hapus di database gagal, local store tidak ikut terlanjur diubah.
  if (isDbConnected) {
    try {
      await db.delete(schema.products).where(eq(schema.products.id, id));
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error("Sinkronisasi database deleteProduct gagal:", errMsg);
      return {
        success: false,
        error: "Gagal menghapus produk dari database. Periksa log server untuk detail teknis.",
      };
    }
  }

  if (store?.products) {
    const updated = (store.products as ProductData[]).filter((p) => p.id !== id && (!p.slug || p.slug !== id));
    updateLocalStore("products", updated);
  }

  void logAudit({ action: "delete", entity: "products", entityId: id, detail: deletedProduct?.title });
  // Ping halaman katalog /toko dan URL detail produk yang dihapus agar mesin pencari me-recrawl pembaruannya.
  if (deletedProduct) {
    void submitUrlsToIndexNow([
      detailUrl("toko", getProductSlug(deletedProduct)),
      catalogUrl("toko"),
      `${getIndexNowBaseUrl()}/`,
    ]);
  } else {
    void submitUrlsToIndexNow([catalogUrl("toko"), `${getIndexNowBaseUrl()}/`]);
  }
  revalidatePath("/");
  revalidatePath("/(public)", "layout");
  revalidatePath("/toko");
  revalidatePath("/toko/[slug]", "page");
  if (deletedProduct) revalidatePath(`/toko/${getProductSlug(deletedProduct)}`);
  revalidatePath("/admin/products");
  revalidateCatalogFeeds();
  return { success: true, message: "Produk berhasil dihapus!" };
}

export async function reorderProducts(items: { id: string; order: number }[]) {
  try {
    await verifyAdmin();
  } catch (authErr: unknown) {
    return {
      success: false,
      error: sanitizeError(authErr),
    };
  }

  if (!Array.isArray(items) || items.length === 0) {
    return { success: false, error: "Daftar urutan produk tidak valid" };
  }

  if (isDbConnected) {
    try {
      await db.transaction(async (tx) => {
        for (const item of items) {
          if (!item.id || !Number.isFinite(item.order)) continue;
          await tx
            .update(schema.products)
            .set({ order: Math.trunc(item.order), updatedAt: new Date() })
            .where(eq(schema.products.id, item.id));
        }
      });
    } catch (error) {
      console.error("Gagal memperbarui urutan produk di DB:", error);
      return { success: false, error: "Gagal memperbarui urutan produk di database." };
    }
  }

  const store = getLocalStore();
  const currentList = (store?.products as ProductData[]) || [...DUMMY_PRODUCTS];
  const orderMap = new Map(items.map((i) => [i.id, i.order]));
  const updatedList = currentList.map((p, idx) => {
    if (orderMap.has(p.id)) {
      return { ...p, order: orderMap.get(p.id)! };
    }
    return { ...p, order: p.order ?? idx + 1 };
  });
  updatedList.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  updateLocalStore("products", updatedList);

  void logAudit({
    action: "save",
    entity: "products",
    entityId: "reorder",
    detail: `Mengatur ulang urutan ${items.length} produk`,
  });

  revalidatePath("/");
  revalidatePath("/(public)", "layout");
  revalidatePath("/toko");
  revalidatePath("/admin/products");
  revalidateCatalogFeeds();
  return { success: true, message: "Urutan produk berhasil diperbarui!" };
}

// ==========================================
// TESTIMONI SERVER ACTIONS
// ==========================================
async function getTestimonialsInternal(includeUnpublished = false, strict = false): Promise<TestimonialData[]> {
  const store = getLocalStore();
  const baseTestimonials = (store?.testimonials as TestimonialData[]) || DUMMY_TESTIMONIALS;
  const visible = (rows: TestimonialData[]) => (includeUnpublished ? rows : rows.filter(isPublished));

  const sortedBase = [...baseTestimonials]
    .map((t, idx) => ({ ...t, order: t.order ?? idx + 1 }))
    .sort((a, b) => a.order - b.order);
  if (!isDbConnected) {
    if (strict) throw new Error("getTestimonials strict: database tidak terhubung");
    return visible(sortedBase);
  }
  try {
    const list = await db.query.testimonials.findMany({
      orderBy: [asc(schema.testimonials.order)],
    });
    if (!list || list.length === 0) {
      try {
        for (let i = 0; i < DUMMY_TESTIMONIALS.length; i++) {
          const t = DUMMY_TESTIMONIALS[i];
          await db
            .insert(schema.testimonials)
            .values({
              id: t.id,
              clientName: t.clientName,
              clientRole: t.clientRole,
              clientRoleEn: t.clientRoleEn || null,
              content: t.content,
              contentEn: t.contentEn || null,
              avatarUrl: t.avatarUrl || null,
              rating: t.rating ?? 5,
              published: t.published,
              order: i + 1,
            })
            .onConflictDoNothing();
        }
      } catch (seedErr) {
        console.warn("Auto-seed testimonials dilewati:", seedErr);
      }
      return visible(sortedBase);
    }
    return visible(
      list.map((t) => ({
        id: t.id,
        clientName: t.clientName,
        clientRole: t.clientRole || "Klien",
        clientRoleEn: t.clientRoleEn && !isTranslationErrorPayload(t.clientRoleEn) ? t.clientRoleEn : null,
        content: t.content,
        contentEn: t.contentEn && !isTranslationErrorPayload(t.contentEn) ? t.contentEn : null,
        avatarUrl: t.avatarUrl?.trim() || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=300&auto=format&fit=crop",
        rating: t.rating ?? 5,
        published: t.published ?? true,
        order: t.order ?? 0,
      }))
    );
  } catch (error) {
    if (strict) throw error;
    console.warn("Database query getTestimonials gagal, menggunakan data lokal:", error);
    const sorted = [...baseTestimonials].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    return visible(
      sorted.map((t, idx) => ({
        ...t,
        order: t.order ?? idx + 1,
        clientRoleEn: t.clientRoleEn && !isTranslationErrorPayload(t.clientRoleEn) ? t.clientRoleEn : null,
        contentEn: t.contentEn && !isTranslationErrorPayload(t.contentEn) ? t.contentEn : null,
      }))
    );
  }
}

const getTestimonialsCached = cache(async (includeUnpublished: boolean, fresh = false): Promise<TestimonialData[]> => {
  if (includeUnpublished) return getTestimonialsInternal(true, false);
  return getCachedSiteData("testimonials", () => getTestimonialsInternal(false, true), {
    fallback: () => getTestimonialsInternal(false, false),
    lastResort: DUMMY_TESTIMONIALS.filter(isPublished),
    fresh,
  });
});

export async function getTestimonials(
  opts: { includeUnpublished?: boolean; fresh?: boolean } = {}
): Promise<TestimonialData[]> {
  if (opts.includeUnpublished) {
    await verifyAdmin();
  }
  return getTestimonialsCached(Boolean(opts.includeUnpublished), Boolean(opts.fresh));
}

export async function saveTestimonial(data: unknown) {
  try {
    await verifyAdmin();
  } catch (authErr: unknown) {
    return {
      success: false,
      error: sanitizeError(authErr),
    };
  }

  const parsed = TestimonialSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Validasi testimoni gagal" };
  }

  // Field English dipakai apa adanya (tanpa terjemahan otomatis). Penerjemahan
  // hanya terjadi bila admin menekan tombol "Terjemahkan (ID → EN)".
  const rawContentEn = parsed.data.contentEn?.trim() || null;
  const rawClientRoleEn = parsed.data.clientRoleEn?.trim() || null;
  const contentEn = rawContentEn && !isTranslationErrorPayload(rawContentEn) ? rawContentEn : null;
  const clientRoleEn = rawClientRoleEn && !isTranslationErrorPayload(rawClientRoleEn) ? rawClientRoleEn : null;

  const { id, ...rest } = parsed.data;
  const rating = parsed.data.rating ?? 5;
  const testimonialData = {
    ...rest,
    rating,
    contentEn: contentEn || null,
    clientRoleEn: clientRoleEn || null,
  };

  const targetId = id || crypto.randomUUID();
  const dummyItem: TestimonialData = {
    id: targetId,
    clientName: testimonialData.clientName,
    clientRole: testimonialData.clientRole || "Klien",
    clientRoleEn: testimonialData.clientRoleEn || null,
    content: testimonialData.content,
    contentEn: testimonialData.contentEn || null,
    avatarUrl: testimonialData.avatarUrl?.trim() || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=300&auto=format&fit=crop",
    rating,
    published: testimonialData.published ?? true,
  };

  // Simpan ke disk lokal
  const store = getLocalStore();
  const currentList = (store?.testimonials as TestimonialData[]) || [...DUMMY_TESTIMONIALS];
  const existingIdx = currentList.findIndex((t) => t.id === targetId || (id && t.id === id));
  if (existingIdx >= 0) {
    currentList[existingIdx] = {
      ...currentList[existingIdx],
      ...dummyItem,
      id: currentList[existingIdx].id,
    };
  } else {
    currentList.push(dummyItem);
  }
  updateLocalStore("testimonials", currentList);

  if (isDbConnected) {
    try {
      await db
        .insert(schema.testimonials)
        .values({
          id: targetId,
          ...testimonialData,
        })
        .onConflictDoUpdate({
          target: schema.testimonials.id,
          set: {
            ...testimonialData,
            updatedAt: new Date(),
          },
        });
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error("Sinkronisasi database saveTestimonial gagal:", errMsg);
      if (errMsg.includes("does not exist") || errMsg.includes("relation")) {
        return {
          success: false,
          error: "Tabel 'testimonials' belum ada di database PostgreSQL (Supabase). Harap jalankan 'npm run db:push' di terminal Anda.",
        };
      }
      return {
        success: false,
        error: "Gagal menyimpan testimoni ke database. Periksa log server untuk detail teknis.",
      };
    }
  }

  void logAudit({ action: "save", entity: "testimonials", entityId: targetId, detail: testimonialData.clientName });
  revalidatePath("/");
  revalidatePath("/(public)", "layout");
  bustSiteDataCache();
  revalidatePath("/admin/testimonials");
  return { success: true, message: "Testimoni berhasil disimpan!" };
}

export async function deleteTestimonial(id: string) {
  try {
    await verifyAdmin();
  } catch (authErr: unknown) {
    return {
      success: false,
      error: sanitizeError(authErr),
    };
  }

  const store = getLocalStore();

  // DB dulu: bila hapus di database gagal, local store tidak ikut terlanjur diubah.
  if (isDbConnected) {
    try {
      await db.delete(schema.testimonials).where(eq(schema.testimonials.id, id));
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error("Sinkronisasi database deleteTestimonial gagal:", errMsg);
      return {
        success: false,
        error: "Gagal menghapus testimoni dari database. Periksa log server untuk detail teknis.",
      };
    }
  }

  if (store?.testimonials) {
    const updated = (store.testimonials as TestimonialData[]).filter((p) => p.id !== id);
    updateLocalStore("testimonials", updated);
  }

  void logAudit({ action: "delete", entity: "testimonials", entityId: id });
  revalidatePath("/");
  revalidatePath("/(public)", "layout");
  bustSiteDataCache();
  revalidatePath("/admin/testimonials");
  return { success: true, message: "Testimoni berhasil dihapus!" };
}

export async function reorderTestimonials(items: { id: string; order: number }[]) {
  try {
    await verifyAdmin();
  } catch (authErr: unknown) {
    return {
      success: false,
      error: sanitizeError(authErr),
    };
  }

  if (!Array.isArray(items) || items.length === 0) {
    return { success: false, error: "Daftar urutan testimoni tidak valid" };
  }

  if (isDbConnected) {
    try {
      await db.transaction(async (tx) => {
        for (const item of items) {
          if (!item.id || !Number.isFinite(item.order)) continue;
          await tx
            .update(schema.testimonials)
            .set({ order: Math.trunc(item.order), updatedAt: new Date() })
            .where(eq(schema.testimonials.id, item.id));
        }
      });
    } catch (error) {
      console.error("Gagal memperbarui urutan testimoni di DB:", error);
      return { success: false, error: "Gagal memperbarui urutan testimoni di database." };
    }
  }

  const store = getLocalStore();
  const currentList = (store?.testimonials as TestimonialData[]) || [...DUMMY_TESTIMONIALS];
  const orderMap = new Map(items.map((i) => [i.id, i.order]));
  const updatedList = currentList.map((t, idx) => {
    if (orderMap.has(t.id)) {
      return { ...t, order: orderMap.get(t.id)! };
    }
    return { ...t, order: t.order ?? idx + 1 };
  });
  updatedList.sort((a, b) => a.order - b.order);
  updateLocalStore("testimonials", updatedList);

  void logAudit({
    action: "save",
    entity: "testimonials",
    entityId: "reorder",
    detail: `Mengatur ulang urutan ${items.length} testimoni`,
  });

  revalidatePath("/");
  revalidatePath("/(public)", "layout");
  bustSiteDataCache();
  revalidatePath("/admin/testimonials");
  return { success: true, message: "Urutan testimoni berhasil diperbarui!" };
}

// ==========================================
// SERTIFIKAT & KREDENSIAL SERVER ACTIONS
// ==========================================
async function getCertificatesInternal(includeUnpublished = false, strict = false): Promise<CertificateData[]> {
  const store = getLocalStore();
  const baseCerts = (store?.certificates as CertificateData[]) || DUMMY_CERTIFICATES;
  const visible = (rows: CertificateData[]) => (includeUnpublished ? rows : rows.filter(isPublished));
  const sortCerts = (list: CertificateData[]) =>
    [...list]
      .map((c, idx) => ({
        ...c,
        category: normalizeCertificateCategory(c.category),
        order: c.order ?? idx + 1,
        showCredentialId: Boolean(c.showCredentialId),
        featured: Boolean(c.featured),
        published: c.published ?? true,
        imageUrl: resolveCertificateImageUrl(c),
        credentialUrl: resolveCertificateCredentialUrl(c),
      }))
      .sort((a, b) => {
        const orderDiff = (a.order ?? 0) - (b.order ?? 0);
        if (orderDiff !== 0) return orderDiff;
        return (b.issuedDate || "").localeCompare(a.issuedDate || "");
      });

  if (!isDbConnected) {
    if (strict) throw new Error("getCertificates strict: database tidak terhubung");
    return visible(sortCerts(baseCerts));
  }
  try {
    const list = await db.query.certificates.findMany({
      orderBy: [asc(schema.certificates.order), desc(schema.certificates.issuedDate)],
    });
    if (!list || list.length === 0) {
      return [];
    }
    return visible(
      list.map((c) => ({
        id: c.id,
        slug: c.slug,
        title: c.title,
        titleEn: c.titleEn && !isTranslationErrorPayload(c.titleEn) ? c.titleEn : null,
        category: normalizeCertificateCategory(c.category),
        role: c.role || null,
        roleEn: c.roleEn && !isTranslationErrorPayload(c.roleEn) ? c.roleEn : null,
        issuer: c.issuer,
        issuerEn: c.issuerEn && !isTranslationErrorPayload(c.issuerEn) ? c.issuerEn : null,
        eventName: c.eventName || null,
        eventNameEn: c.eventNameEn && !isTranslationErrorPayload(c.eventNameEn) ? c.eventNameEn : null,
        topic: c.topic || null,
        topicEn: c.topicEn && !isTranslationErrorPayload(c.topicEn) ? c.topicEn : null,
        issuedDate: c.issuedDate,
        expiryDate: c.expiryDate || null,
        credentialId: c.credentialId || null,
        showCredentialId: Boolean(c.showCredentialId),
        credentialUrl: resolveCertificateCredentialUrl(c),
        imageUrl: resolveCertificateImageUrl(c),
        description: c.description || null,
        descriptionEn: c.descriptionEn && !isTranslationErrorPayload(c.descriptionEn) ? c.descriptionEn : null,
        featured: Boolean(c.featured),
        published: c.published ?? true,
        order: c.order ?? 0,
        createdAt: c.createdAt?.toISOString(),
        updatedAt: c.updatedAt?.toISOString(),
      }))
    );
  } catch (error) {
    if (strict) throw error;
    console.warn("Database query getCertificates gagal, menggunakan data lokal:", error);
    return visible(sortCerts(baseCerts));
  }
}

const getCertificatesCached = cache(async (includeUnpublished: boolean, fresh = false): Promise<CertificateData[]> => {
  if (includeUnpublished) return getCertificatesInternal(true, false);
  return getCachedSiteData("certificates", () => getCertificatesInternal(false, true), {
    fallback: () => getCertificatesInternal(false, false),
    lastResort: DUMMY_CERTIFICATES.filter(isPublished),
    fresh,
  });
});

export async function getCertificates(
  opts: { includeUnpublished?: boolean; fresh?: boolean } = {}
): Promise<CertificateData[]> {
  if (opts.includeUnpublished) {
    await verifyAdmin();
  }
  return getCertificatesCached(Boolean(opts.includeUnpublished), Boolean(opts.fresh));
}

export async function saveCertificate(data: unknown) {
  try {
    await verifyAdmin();
  } catch (authErr: unknown) {
    return {
      success: false,
      error: sanitizeError(authErr),
    };
  }

  const parsed = CertificateSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Validasi sertifikat gagal" };
  }

  const cleanOpt = (val?: string | null) => {
    const trimmed = val?.trim();
    return trimmed && !isTranslationErrorPayload(trimmed) ? trimmed : null;
  };

  const { id, ...rest } = parsed.data;
  const targetId = id || crypto.randomUUID();

  const slugConflict = await findSlugConflict("certificates", rest.slug, id);
  if (slugConflict) {
    return { success: false, error: slugConflictMessage("certificates", rest.slug, slugConflict) };
  }

  const certRecord = {
    slug: rest.slug.trim(),
    title: rest.title.trim(),
    titleEn: cleanOpt(rest.titleEn),
    category: normalizeCertificateCategory(rest.category),
    role: cleanOpt(rest.role),
    roleEn: cleanOpt(rest.roleEn),
    issuer: rest.issuer.trim(),
    issuerEn: cleanOpt(rest.issuerEn),
    eventName: cleanOpt(rest.eventName),
    eventNameEn: cleanOpt(rest.eventNameEn),
    topic: cleanOpt(rest.topic),
    topicEn: cleanOpt(rest.topicEn),
    issuedDate: rest.issuedDate.trim(),
    expiryDate: cleanOpt(rest.expiryDate),
    credentialId: cleanOpt(rest.credentialId),
    showCredentialId: Boolean(rest.showCredentialId),
    credentialUrl: cleanOpt(rest.credentialUrl),
    imageUrl: cleanOpt(rest.imageUrl),
    description: cleanOpt(rest.description),
    descriptionEn: cleanOpt(rest.descriptionEn),
    featured: Boolean(rest.featured),
    published: rest.published ?? true,
    order: rest.order ?? 0,
  };

  if (isDbConnected) {
    try {
      await db
        .insert(schema.certificates)
        .values({
          id: targetId,
          ...certRecord,
        })
        .onConflictDoUpdate({
          target: schema.certificates.id,
          set: {
            ...certRecord,
            updatedAt: new Date(),
          },
        });
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error("Sinkronisasi database saveCertificate gagal:", errMsg);
      if (errMsg.includes("does not exist") || errMsg.includes("relation")) {
        return {
          success: false,
          error: "Tabel 'certificates' belum ada di database PostgreSQL (Supabase). Harap jalankan migrasi 'drizzle/0014_certificates.sql' atau 'npm run db:migrate'.",
        };
      }
      if (errMsg.includes("unique") || errMsg.includes("duplicate")) {
        return {
          success: false,
          error: `Slug "${certRecord.slug}" sudah dipakai sertifikat lain di database.`,
        };
      }
      return {
        success: false,
        error: "Gagal menyimpan sertifikat ke database. Periksa log server untuk detail teknis.",
      };
    }
  }

  const nowIso = new Date().toISOString();
  const localItem: CertificateData = {
    id: targetId,
    ...certRecord,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const store = getLocalStore();
  const currentList = (store?.certificates as CertificateData[]) || [];
  const existingIdx = currentList.findIndex((c) => c.id === targetId || (id && c.id === id));
  if (existingIdx >= 0) {
    currentList[existingIdx] = {
      ...currentList[existingIdx],
      ...localItem,
      id: currentList[existingIdx].id,
      createdAt: currentList[existingIdx].createdAt || nowIso,
    };
  } else {
    currentList.push(localItem);
  }
  updateLocalStore("certificates", currentList);

  void logAudit({ action: "save", entity: "certificates", entityId: targetId, detail: certRecord.title });
  revalidatePath("/");
  revalidatePath("/(public)", "layout");
  revalidatePath("/sertifikat");
  bustSiteDataCache();
  revalidatePath("/admin/certificates");
  revalidateCatalogFeeds();
  return { success: true, message: "Sertifikat berhasil disimpan!" };
}

export async function deleteCertificate(id: string) {
  try {
    await verifyAdmin();
  } catch (authErr: unknown) {
    return {
      success: false,
      error: sanitizeError(authErr),
    };
  }

  if (isDbConnected) {
    try {
      await db.delete(schema.certificates).where(eq(schema.certificates.id, id));
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error("Sinkronisasi database deleteCertificate gagal:", errMsg);
      return {
        success: false,
        error: "Gagal menghapus sertifikat dari database. Periksa log server untuk detail teknis.",
      };
    }
  }

  const store = getLocalStore();
  if (store?.certificates) {
    const updated = (store.certificates as CertificateData[]).filter((c) => c.id !== id);
    updateLocalStore("certificates", updated);
  }

  void logAudit({ action: "delete", entity: "certificates", entityId: id });
  revalidatePath("/");
  revalidatePath("/(public)", "layout");
  revalidatePath("/sertifikat");
  bustSiteDataCache();
  revalidatePath("/admin/certificates");
  revalidateCatalogFeeds();
  return { success: true, message: "Sertifikat berhasil dihapus!" };
}

export async function reorderCertificates(items: { id: string; order: number }[]) {
  try {
    await verifyAdmin();
  } catch (authErr: unknown) {
    return {
      success: false,
      error: sanitizeError(authErr),
    };
  }

  if (!Array.isArray(items) || items.length === 0) {
    return { success: false, error: "Daftar urutan sertifikat tidak valid" };
  }

  if (isDbConnected) {
    try {
      await db.transaction(async (tx) => {
        for (const item of items) {
          if (!item.id || !Number.isFinite(item.order)) continue;
          await tx
            .update(schema.certificates)
            .set({ order: Math.trunc(item.order), updatedAt: new Date() })
            .where(eq(schema.certificates.id, item.id));
        }
      });
    } catch (error) {
      console.error("Gagal memperbarui urutan sertifikat di DB:", error);
      return { success: false, error: "Gagal memperbarui urutan sertifikat di database." };
    }
  }

  const store = getLocalStore();
  const currentList = (store?.certificates as CertificateData[]) || [];
  const orderMap = new Map(items.map((i) => [i.id, i.order]));
  const updatedList = currentList.map((c, idx) => {
    if (orderMap.has(c.id)) {
      return { ...c, order: orderMap.get(c.id)! };
    }
    return { ...c, order: c.order ?? idx + 1 };
  });
  updatedList.sort((a, b) => a.order - b.order);
  updateLocalStore("certificates", updatedList);

  void logAudit({
    action: "save",
    entity: "certificates",
    entityId: "reorder",
    detail: `Mengatur ulang urutan ${items.length} sertifikat`,
  });

  revalidatePath("/");
  revalidatePath("/(public)", "layout");
  revalidatePath("/sertifikat");
  bustSiteDataCache();
  revalidatePath("/admin/certificates");
  return { success: true, message: "Urutan sertifikat berhasil diperbarui!" };
}

// ==========================================
// ARTIKEL SERVER ACTIONS
// ==========================================
function mergeCodeArticles(list: ArticleData[]): ArticleData[] {
  const slugs = new Set(list.map((a) => a.slug));
  const fixedBySlug = new Map(OLD_ARTICLES_FIXED.map((a) => [a.slug, a]));
  // Cover retro-OS lokal menggantikan Unsplash pada 13 artikel lama;
  // gambar media DB (termasuk 4 cover lama lain) tetap menang.
  // Isi 17 artikel lama diganti versi perbaikan di kode (16 Des 2026);
  // id/urutan/featured/publish DB tetap dipakai. Lihat old-articles-fixed.ts.
  const withCovers = list.map((a) => {
    const fixed = fixedBySlug.get(a.slug);
    return {
      ...a,
      ...(fixed
        ? {
          title: fixed.title,
          titleEn: fixed.titleEn,
          summary: fixed.summary,
          summaryEn: fixed.summaryEn,
          content: fixed.content,
          contentEn: fixed.contentEn,
          tags: fixed.tags,
          updatedAt: fixed.updatedAt,
        }
        : {}),
      imageUrl: resolveArticleImageUrl(a.slug, a.imageUrl),
    };
  });
  const missingFixed = OLD_ARTICLES_FIXED.filter((a) => !slugs.has(a.slug));
  return [
    ...withCovers,
    ...missingFixed,
    ...CODE_ARTICLES.filter((a) => !slugs.has(a.slug) && !fixedBySlug.has(a.slug)),
  ];
}

async function getArticlesInternal(includeScheduled: boolean, strict = false): Promise<ArticleData[]> {
  const store = getLocalStore();
  const baseArticles = mergeCodeArticles((store?.articles as ArticleData[]) || DUMMY_ARTICLES);
  const visible = (list: ArticleData[]) =>
    includeScheduled ? list : list.filter((a) => isLivePublished(a));

  const sortedBase = [...baseArticles]
    .map((a, idx) => ({ ...a, order: a.order ?? idx + 1 }))
    .sort((a, b) => a.order - b.order);
  if (!isDbConnected) {
    if (strict) throw new Error("getArticles strict: database tidak terhubung");
    return visible(sortedBase);
  }
  try {
    const list = await db.query.articles.findMany({
      orderBy: [asc(schema.articles.order), desc(schema.articles.createdAt)],
    });
    // Auto-seed hanya saat tabel masih kosong (first-boot). Menyemai ulang
    // artikel dummy yang hilang akan menghidupkan kembali konten yang sudah
    // dihapus admin setiap kali instance server cold-start.
    const missingDefaults = list.length === 0 ? DUMMY_ARTICLES : [];

    if (missingDefaults.length > 0) {
      try {
        for (const a of missingDefaults) {
          await db
            .insert(schema.articles)
            .values({
              id: a.id,
              slug: a.slug,
              title: a.title,
              titleEn: a.titleEn || null,
              summary: a.summary || null,
              summaryEn: a.summaryEn || null,
              content: a.content,
              contentEn: a.contentEn || null,
              imageUrl: a.imageUrl || null,
              tags: a.tags,
              featured: a.featured,
              published: a.published,
              order: a.order,
            })
            .onConflictDoNothing();
        }

        const seededList = await db.query.articles.findMany({
          orderBy: [asc(schema.articles.order), desc(schema.articles.createdAt)],
        });
        list.splice(0, list.length, ...seededList);
      } catch (seedErr) {
        console.warn("Auto-seed artikel baru dilewati:", seedErr);
      }
    }

    if (!list || list.length === 0) return visible(sortedBase);

    return visible(
      mergeCodeArticles(list.map((a) => ({
        id: a.id,
        slug: a.slug,
        title: a.title,
        titleEn: a.titleEn && !isTranslationErrorPayload(a.titleEn) ? a.titleEn : null,
        summary: a.summary || null,
        summaryEn: a.summaryEn && !isTranslationErrorPayload(a.summaryEn) ? a.summaryEn : null,
        content: a.content,
        contentEn: a.contentEn && !isTranslationErrorPayload(a.contentEn) ? a.contentEn : null,
        imageUrl: a.imageUrl || null,
        tags: normalizeStringArray(a.tags),
        featured: a.featured,
        published: a.published,
        publishAt: a.publishAt ? a.publishAt.toISOString() : null,
        order: a.order,
        createdAt: a.createdAt ? a.createdAt.toISOString() : new Date().toISOString(),
        updatedAt: a.updatedAt ? a.updatedAt.toISOString() : undefined,
      })))
    );
  } catch (error) {
    if (strict) throw error;
    console.warn("Database query getArticles gagal, beralih ke local-store/dummy:", error);
    const sorted = [...baseArticles].sort((a, b) => a.order - b.order);
    return visible(sorted.map((a, idx) => ({
      ...a,
      order: a.order ?? idx + 1,
      tags: normalizeStringArray(a.tags),
      titleEn: a.titleEn && !isTranslationErrorPayload(a.titleEn) ? a.titleEn : null,
      summaryEn: a.summaryEn && !isTranslationErrorPayload(a.summaryEn) ? a.summaryEn : null,
      contentEn: a.contentEn && !isTranslationErrorPayload(a.contentEn) ? a.contentEn : null,
    })));
  }
}

const getArticlesCached = cache(async (includeScheduled: boolean, fresh = false): Promise<ArticleData[]> => {
  if (includeScheduled) return getArticlesInternal(true, false);
  return getCachedSiteData("articles", () => getArticlesInternal(false, true), {
    fallback: () => getArticlesInternal(false, false),
    lastResort: DUMMY_ARTICLES,
    fresh,
  });
});

export async function getArticles(
  opts: { includeScheduled?: boolean; fresh?: boolean } = {}
): Promise<ArticleData[]> {
  if (opts.includeScheduled) {
    await verifyAdmin();
  }
  return getArticlesCached(Boolean(opts.includeScheduled), Boolean(opts.fresh));
}

export async function getArticleBySlug(slug: string): Promise<ArticleData | null> {
  if (!slug) return null;
  const articles = await getArticles();
  const found = articles.find((a) => a.slug === slug);
  return found || null;
}

export async function saveArticle(data: unknown) {
  try {
    await verifyAdmin();
  } catch (authErr: unknown) {
    return {
      success: false,
      error: sanitizeError(authErr),
    };
  }

  const parseResult = ArticleSchema.safeParse(data);
  if (!parseResult.success) {
    return {
      success: false,
      error: parseResult.error.issues.map((e) => e.message).join(", "),
    };
  }

  // Jaga keunikan slug sebelum menulis apa pun ke local store maupun database.
  const articleSlugConflict = await findSlugConflict(
    "articles",
    parseResult.data.slug,
    parseResult.data.id
  );
  if (articleSlugConflict) {
    return {
      success: false,
      error: slugConflictMessage("articles", parseResult.data.slug, articleSlugConflict),
    };
  }

  const {
    id,
    slug,
    title,
    titleEn,
    summary,
    summaryEn,
    content,
    contentEn,
    imageUrl,
    tags,
    featured,
    published,
    order,
  } = parseResult.data;

  // Field English dipakai apa adanya. Sebelumnya di sini ada pemanggilan otomatis
  // ke penyedia terjemahan pihak ketiga — dihapus, karena menyimpan artikel tidak
  // boleh berarti mengirim seluruh isinya ke layanan eksternal tanpa persetujuan.
  const rawTitleEn = titleEn?.trim() || null;
  const rawSummaryEn = summaryEn?.trim() || null;
  const rawContentEn = contentEn?.trim() || null;
  const resolvedTitleEn = rawTitleEn && !isTranslationErrorPayload(rawTitleEn) ? rawTitleEn : null;
  const resolvedSummaryEn = rawSummaryEn && !isTranslationErrorPayload(rawSummaryEn) ? rawSummaryEn : null;
  const resolvedContentEn = rawContentEn && !isTranslationErrorPayload(rawContentEn) ? rawContentEn : null;

  const articleId = id || crypto.randomUUID();
  const now = new Date().toISOString();
  const publishAtISO = normalizePublishAt(parseResult.data.publishAt);

  const articleRecord: ArticleData = {
    id: articleId,
    slug: slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
    title,
    titleEn: resolvedTitleEn || null,
    summary: summary || null,
    summaryEn: resolvedSummaryEn || null,
    content,
    contentEn: resolvedContentEn || null,
    imageUrl: imageUrl || null,
    tags: tags || [],
    featured: Boolean(featured),
    published: Boolean(published),
    publishAt: publishAtISO,
    order: Number(order) || 0,
    createdAt: now,
    updatedAt: now,
  };

  // 1. Simpan ke local store
  const store = getLocalStore();
  const currentArticles = (store?.articles as ArticleData[]) || [...DUMMY_ARTICLES];
  const existingIdx = currentArticles.findIndex((a) => a.id === articleId);

  if (existingIdx >= 0) {
    articleRecord.createdAt = currentArticles[existingIdx].createdAt || now;
    currentArticles[existingIdx] = articleRecord;
  } else {
    currentArticles.push(articleRecord);
  }
  updateLocalStore("articles", currentArticles);

  // 2. Simpan ke database PostgreSQL (Supabase) jika terhubung
  if (isDbConnected) {
    try {
      await db
        .insert(schema.articles)
        .values({
          id: articleRecord.id,
          slug: articleRecord.slug,
          title: articleRecord.title,
          titleEn: articleRecord.titleEn,
          summary: articleRecord.summary,
          summaryEn: articleRecord.summaryEn,
          content: articleRecord.content,
          contentEn: articleRecord.contentEn,
          imageUrl: articleRecord.imageUrl,
          tags: articleRecord.tags,
          featured: articleRecord.featured,
          published: articleRecord.published,
          publishAt: publishAtISO ? new Date(publishAtISO) : null,
          order: articleRecord.order,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: schema.articles.id,
          set: {
            slug: articleRecord.slug,
            title: articleRecord.title,
            titleEn: articleRecord.titleEn,
            summary: articleRecord.summary,
            summaryEn: articleRecord.summaryEn,
            content: articleRecord.content,
            contentEn: articleRecord.contentEn,
            imageUrl: articleRecord.imageUrl,
            tags: articleRecord.tags,
            featured: articleRecord.featured,
            published: articleRecord.published,
            publishAt: publishAtISO ? new Date(publishAtISO) : null,
            order: articleRecord.order,
            updatedAt: new Date(),
          },
        });
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error("Sinkronisasi database saveArticle gagal:", errMsg);
      if (errMsg.includes("does not exist") || errMsg.includes("relation")) {
        return {
          success: false,
          error: "Tabel 'articles' belum ada di database PostgreSQL (Supabase). Harap jalankan 'npm run db:push' di terminal Anda.",
        };
      }
      return {
        success: false,
        error: "Gagal menyimpan artikel ke database. Periksa log server untuk detail teknis.",
      };
    }
  }

  void logAudit({ action: "save", entity: "articles", entityId: articleId, detail: title });
  if (isLivePublished(articleRecord)) {
    void submitUrlsToIndexNow([detailUrl("artikel", articleRecord.slug)]);
  }
  revalidatePath("/");
  revalidatePath("/(public)", "layout");
  revalidatePath("/admin/articles");
  revalidatePath("/artikel");
  revalidatePath("/artikel/[slug]", "page");
  revalidatePath(`/artikel/${articleRecord.slug}`);
  revalidateCatalogFeeds();
  return { success: true, message: "Artikel berhasil disimpan!", article: articleRecord };
}

export async function deleteArticle(id: string) {
  try {
    await verifyAdmin();
  } catch (authErr: unknown) {
    return {
      success: false,
      error: sanitizeError(authErr),
    };
  }

  const store = getLocalStore();

  // DB dulu: bila hapus di database gagal, local store tidak ikut terlanjur diubah.
  if (isDbConnected) {
    try {
      await db.delete(schema.articles).where(eq(schema.articles.id, id));
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error("Sinkronisasi database deleteArticle gagal:", errMsg);
      return {
        success: false,
        error: "Gagal menghapus artikel dari database. Periksa log server untuk detail teknis.",
      };
    }
  }

  if (store?.articles) {
    const updated = (store.articles as ArticleData[]).filter((a) => a.id !== id);
    updateLocalStore("articles", updated);
  }

  void logAudit({ action: "delete", entity: "articles", entityId: id });
  void submitUrlsToIndexNow([catalogUrl("artikel")]);
  revalidatePath("/");
  revalidatePath("/(public)", "layout");
  revalidatePath("/admin/articles");
  revalidatePath("/artikel");
  revalidatePath("/artikel/[slug]", "page");
  revalidateCatalogFeeds();
  return { success: true, message: "Artikel berhasil dihapus!" };
}

export async function reorderArticles(items: { id: string; order: number }[]) {
  try {
    await verifyAdmin();
  } catch (authErr: unknown) {
    return {
      success: false,
      error: sanitizeError(authErr),
    };
  }

  if (!Array.isArray(items) || items.length === 0) {
    return { success: false, error: "Daftar urutan artikel tidak valid" };
  }

  if (isDbConnected) {
    try {
      await db.transaction(async (tx) => {
        for (const item of items) {
          if (!item.id || !Number.isFinite(item.order)) continue;
          await tx
            .update(schema.articles)
            .set({ order: Math.trunc(item.order), updatedAt: new Date() })
            .where(eq(schema.articles.id, item.id));
        }
      });
    } catch (error) {
      console.error("Gagal memperbarui urutan artikel di DB:", error);
      return { success: false, error: "Gagal memperbarui urutan artikel di database." };
    }
  }

  const store = getLocalStore();
  const currentList = (store?.articles as ArticleData[]) || [...DUMMY_ARTICLES];
  const orderMap = new Map(items.map((i) => [i.id, i.order]));
  const updatedList = currentList.map((a, idx) => {
    if (orderMap.has(a.id)) {
      return { ...a, order: orderMap.get(a.id)! };
    }
    return { ...a, order: a.order ?? idx + 1 };
  });
  updatedList.sort((a, b) => a.order - b.order);
  updateLocalStore("articles", updatedList);

  void logAudit({
    action: "save",
    entity: "articles",
    entityId: "reorder",
    detail: `Mengatur ulang urutan ${items.length} artikel`,
  });

  revalidatePath("/");
  revalidatePath("/(public)", "layout");
  revalidatePath("/artikel");
  revalidatePath("/admin/articles");
  revalidateCatalogFeeds();
  return { success: true, message: "Urutan artikel berhasil diperbarui!" };
}

// ==========================================
// SIGIT_BOT HYBRID AI (publik, tanpa login)
// ==========================================
// Lokal dulu (gratis, privat), cloud hanya bila confidence rendah DAN provider
// opt-in aktif. Anti-abuse: rate-limit per IP, input dibatasi, output dibatasi,
// prompt hanya berisi katalog publik. BUKAN verifyAdmin — bot dipakai pengunjung.
const AIBOT_LIMIT = 10;
const AIBOT_WINDOW_MS = 5 * 60_000;

async function aibotIp(): Promise<string> {
  try {
    const h = await headers();
    return extractClientIp(h, "unknown");
  } catch {
    return "unknown";
  }
}

/**
 * Status cloud AI untuk client (agar tahu perlu fallback cloud atau tidak).
 * Sekarang lewat resolveCloudAIConfig: pengaturan admin (tabel settings) bisa
 * menimpa env — jadi status ini mencerminkan config efektif, bukan hanya env.
 */
export async function getCloudAIStatus(): Promise<{
  enabled: boolean;
  model: string;
  provider: CloudProvider;
}> {
  const cfg = await resolveCloudAIConfig();
  return {
    enabled: cfg.provider !== "off" && !isPlaceholderKey(cfg.apiKey),
    model: cfg.model,
    provider: cfg.provider,
  };
}

// Cloud AI dispatcher delegated to src/lib/aibot-cloud.ts.

export async function askSigitBot(
  rawInput: string,
  preferredLang: "id" | "en" = "id"
): Promise<{ text: string; intent: string; confidence: number; source: "local" | "cloud" }> {
  const clean = (rawInput || "").trim().slice(0, 500);
  // Pengetahuan kurasi Anchi didahulukan (faktual, deterministik, berlink).
  if (clean) {
    try {
      const rows = await getCuratedKnowledge();
      const hit = rows.length ? matchCuratedKnowledge(clean, rows) : null;
      if (hit) {
        const cLang = detectLanguage(clean, preferredLang === "en" ? "en" : "id");
        const text = annotateRupiahPrices(curatedAnswerText(hit, cLang));
        scheduleBotQa({ surface: "terminal", question: clean, answer: text, intent: "curated", confidence: 1, source: "curated", lang: cLang });
        return { text, intent: "curated", confidence: 1, source: "local" };
      }
    } catch { /* lanjut jalur biasa */ }
  }
  const result = await askSigitBotInner(rawInput, preferredLang);
  if (clean && !["empty", "disabled", "rate_limited"].includes(result.intent)) {
    const answer = result.intent === "order_status" ? "[status pesanan]" : result.text;
    scheduleBotQa({
      surface: "terminal",
      question: clean,
      answer,
      intent: result.intent,
      confidence: result.confidence,
      source: result.source,
      lang: detectLanguage(clean, preferredLang === "en" ? "en" : "id"),
    });
  }
  return result;
}

async function askSigitBotInner(
  rawInput: string,
  preferredLang: "id" | "en" = "id"
): Promise<{ text: string; intent: string; confidence: number; source: "local" | "cloud" }> {
  const cleanInput = (rawInput || "").trim().slice(0, 500);
  const lang = detectLanguage(cleanInput, preferredLang === "en" ? "en" : "id");
  if (!cleanInput) {
    return {
      text: lang === "en" ? "Please enter a query or command." : "Silakan masukkan pertanyaan atau perintah.",
      intent: "empty",
      confidence: 0,
      source: "local",
    };
  }

  // Gate feature flag (settings.features): app Terminal (os-desktop-manager)
  // dan widget RetroBot di-gate di client; aksi server ini adalah jalur lain
  // yang dipakai os-crt-terminal.tsx — wajib ditolak di server juga.
  const features = await resolveFeatures();
  if (!features.enable_terminal) {
    return {
      text:
        lang === "en"
          ? "The terminal feature is currently disabled."
          : "Fitur terminal sedang dinonaktifkan.",
      intent: "disabled",
      confidence: 1,
      source: "local",
    };
  }

  const ip = await aibotIp();
  const rl = rateLimit(`aibot:${ip}`, AIBOT_LIMIT, AIBOT_WINDOW_MS);
  cleanupRateLimits();
  if (!rl.allowed) {
    return {
      text:
        lang === "en"
          ? "Rate limit reached. Please wait a moment before asking again."
          : "Batas pertanyaan tercapai. Tunggu sebentar sebelum bertanya lagi.",
      intent: "rate_limited",
      confidence: 1,
      source: "local",
    };
  }

  // Config cloud di-resolve paralel sejak awal (bukan setelah invoice/
  // FAQ/katalog fresh) agar tidak kalah antre pool DB dan bot Terminal
  // tidak selalu jatuh ke lokal walau cloud terkonfigurasi.
  const cloudCfgPromise = resolveCloudAIConfig().catch(
    () => ({ provider: "off" }) as Awaited<ReturnType<typeof resolveCloudAIConfig>>
  );

  // 1. Deteksi Nomor Invoice / Lacak Pesanan Langsung di Terminal
  try {
    const { detectAndLookupInvoice } = await import("@/lib/whatsapp-bot/wa-knowledge");
    const invoiceReply = await detectAndLookupInvoice(cleanInput);
    if (invoiceReply) {
      return {
        text: annotateRupiahPrices(invoiceReply),
        intent: "order_status",
        confidence: 1.0,
        source: "local",
      };
    }
  } catch {
    /* fallback */
  }

  // 2. Cek Jawaban Instan dari FAQ Kustom Admin
  try {
    const { getWhatsAppBotFaqs, findDirectFAQMatch } = await import("@/lib/whatsapp-bot/wa-knowledge");
    const faqs = await getWhatsAppBotFaqs().catch(() => []);
    if (faqs.length) {
      const directFAQ = findDirectFAQMatch(cleanInput, faqs);
      if (directFAQ) {
        return {
          text: annotateRupiahPrices(directFAQ),
          intent: "faq",
          confidence: 0.95,
          source: "local",
        };
      }
    }
  } catch {
    /* fallback */
  }

  // Konteks live terpadu: dipakai BOTH jalur lokal (TF-IDF) dan cloud (Gemini/OpenAI/Anthropic)
  let ctx: EngineContext;
  try {
    // Cache-first (tag site-data dibuang tiap mutasi admin): baca segar 8
    // getter paralel mengantre pool DB dan menembus anggaran jawaban ~3 dtk.
    const [profile, services, projects, articles, products, certificates, testimonials, storeConfig] = await Promise.all([
      getProfile(),
      getServices(),
      getProjects(),
      getArticles(),
      getProducts().catch(() => []),
      getCertificates().catch(() => []),
      getTestimonials().catch(() => []),
      import("@/lib/order-actions").then((m) => m.getStoreConfig()).catch(() => null),
    ]);
    ctx = {
      ownerName: profile.name,
      headline: profile.headline,
      headlineEn: profile.headlineEn,
      bio: profile.bio,
      bioEn: profile.bioEn,
      location: profile.location,
      email: profile.email,
      phone: profile.phone,
      availableForHire: profile.availableForHire,
      skills: profile.skills || [],
      socialLinks: profile.socialLinks,
      services: services
        .filter((s) => s.published !== false)
        .map((s) => (lang === "en" ? s.titleEn || s.title : s.title)),
      servicesEn: services
        .filter((s) => s.published !== false)
        .map((s) => s.titleEn || s.title),
      projects: projects
        .filter((p) => p.published)
        .slice(0, PUBLIC_AI_CONTEXT_LIMIT)
        .map((p) => ({
          title: lang === "en" ? p.titleEn || p.title : p.title,
          titleEn: p.titleEn,
          slug: p.slug,
        })),
      articles: articles
        .filter((a) => a.published)
        .slice(0, PUBLIC_AI_ARTICLE_LIMIT)
        .map((a) => ({
          title: lang === "en" ? a.titleEn || a.title : a.title,
          titleEn: a.titleEn,
          slug: a.slug,
          summary: a.summary || undefined,
          summaryEn: a.summaryEn || undefined,
          tags: a.tags || [],
          date: a.publishAt || a.createdAt,
        })),
      products: products
        .filter(isPublished)
        .slice(0, PUBLIC_AI_CONTEXT_LIMIT)
        .map((p) => ({
          title: lang === "en" ? p.titleEn || p.title : p.title,
          titleEn: p.titleEn || undefined,
          priceIdr: (typeof p.priceAmount === "number" && p.priceAmount > 0) ? p.priceAmount : undefined,
          priceUsd: undefined,
          slug: p.slug || undefined,
        })),
      certificates: certificates
        .filter((c) => c.published)
        .slice(0, PUBLIC_AI_CONTEXT_LIMIT)
        .map((c) => ({
          title: lang === "en" ? c.titleEn || c.title : c.title,
          titleEn: c.titleEn,
          category: c.category,
          role: lang === "en" ? c.roleEn || c.role : c.role,
          issuer: lang === "en" ? c.issuerEn || c.issuer : c.issuer,
          issuedDate: c.issuedDate,
          topic: lang === "en" ? c.topicEn || c.topic : c.topic,
        })),
      testimonials: testimonials.filter((t) => t.published).slice(0, PUBLIC_AI_CONTEXT_LIMIT).map((t) => ({
        clientName: t.clientName,
        clientRole: lang === "en" ? t.clientRoleEn || t.clientRole : t.clientRole,
        content: lang === "en" ? t.contentEn || t.content : t.content,
        rating: t.rating,
      })),
      bankAccounts: (storeConfig?.bankAccounts || []).filter((b) => b.isActive !== false),
    };
  } catch (err) {
    console.error("askSigitBot: gagal memuat konteks live:", err instanceof Error ? err.message.slice(0, 200) : err);
    return {
      text:
        lang === "en"
          ? "I couldn't load the portfolio data right now. Please try again in a moment."
          : "Data portfolio sedang tidak dapat dimuat. Silakan coba lagi sebentar.",
      intent: "context_error",
      confidence: 0.3,
      source: "local",
    };
  }

  const local = queryAIEngine(cleanInput, ctx, lang);
  if (local.intent === "out_of_scope" || local.intent === "fuzzy_catalog" || local.intent === "catalog_item" || local.intent === "products_store" || local.intent === "articles_blog" || local.intent === "article_detail") return { ...local, source: "local" };
  // Config efektif (pengaturan admin > env) dari promise paralel di atas.
  const cloudCfg = await cloudCfgPromise;
  if (cloudCfg.provider === "off" || isPlaceholderKey(cloudCfg.apiKey)) {
    return { ...local, source: "local" };
  }

  try {
    const cloud = await submitToSigitBotCloud(cleanInput, ctx, lang);
    if (cloud.success) {
      return { text: appendPortfolioLink(annotateRupiahPrices(cloud.text), cleanInput, ctx, lang, local.intent), intent: local.intent, confidence: local.confidence, source: "cloud" };
    }
  } catch (err) {
    console.error("askSigitBot cloud fallback gagal:", err instanceof Error ? err.message.slice(0, 200) : err);
  }
  return { ...local, source: "local" };
}

/**
 * Simpan konfigurasi Cloud AI dari form /admin/system. Wajib admin terotentikasi.
 * Pembacaan dilakukan langsung oleh server component /admin/system lewat
 * getCloudAIConfigForAdmin() — tidak butuh action wrapper, dan key tidak pernah
 * mentah ke client. apiKey kosong = pertahankan key yang ada (saveCloudAIConfig).
 */
export async function saveCloudAIConfigAction(input: StoredCloudAIConfig): Promise<{ ok: true } | { ok: false; error: string }> {
  await verifyAdmin();
  try {
    await saveCloudAIConfig(input);
    await logAudit({ action: "update", entity: "settings", entityId: "cloud_ai", detail: `provider=${input.provider || "off"}` });
    revalidatePath("/admin/system");
    revalidatePath("/admin/cloud-ai");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: sanitizeError(err),
    };
  }
}

/**
 * Simpan konfigurasi SEO/SEM dari form /admin/seo (token verifikasi Google &
 * Bing, key IndexNow, override Open Graph). Wajib admin terotentikasi.
 *
 * Asimetris seperti action settings lainnya: verifyAdmin() di luar try, lalu
 * validasi nilai dilakukan server-side oleh saveSeoConfig() (token asing
 * ditolak keras dengan pesan Indonesia). Token tidak pernah dikembalikan
 * mentah ke client — pembacaan form lewat getSeoConfigForAdmin() (di-mask).
 * Perubahan mempengaruhi <head> seluruh situs publik + /opengraph-image, jadi
 * revalidatePath memakai scope "layout".
 */
export async function saveSeoConfigAction(
  input: unknown
): Promise<{ ok: true; config: AdminSeoView } | { ok: false; error: string }> {
  await verifyAdmin();
  try {
    await saveSeoConfig(input as StoredSeoConfig);
    const config = await getSeoConfigForAdmin();
    await logAudit({
      action: "update",
      entity: "settings",
      entityId: "seo",
      detail: "Konfigurasi SEO/SEM (GSC, Bing, IndexNow, Open Graph)",
    });
    // Layout-level: meta verifikasi + OG berlaku untuk seluruh halaman publik;
    // /admin/seo butuh refresh tampilan status setelah simpan.
    revalidatePath("/");
    revalidatePath("/(public)", "layout");
    bustSiteDataCache();
    revalidatePath("/admin/seo");
    return { ok: true, config };
  } catch (err) {
    return { ok: false, error: sanitizeError(err) };
  }
}


/**
 * Ambi daftar model yang tersedia di provider (untuk auto-fill form Cloud AI).
 * Wajib admin terotentikasi. Key dikirim dari form HANYA untuk panggilan ini
 * (tidak disimpan di sini); bila form mengirim key kosong, pakai key yang
 * sudah tersimpan agar admin bisa refresh daftar model tanpa mengetik ulang.
 */
export async function listCloudModelsAction(
  provider: CloudProvider,
  apiKey: string,
  baseUrl: string
): Promise<{ ok: true; models: string[] } | { ok: false; error: string }> {
  await verifyAdmin();
  try {
    let key = (apiKey || "").trim();
    let base = (baseUrl || "").trim();
    const cfg = await resolveCloudAIConfig();
    // Key kosong di form = "pakai yang tersimpan" (sama seperti saveCloudAIConfig).
    if (!key) key = cfg.apiKey;
    if (!base) base = cfg.baseUrl;
    const authMode = provider === cfg.provider ? cfg.authMode : "api_key";
    const result = await listCloudModels(provider, key, base, authMode);
    if (result.error) return { ok: false, error: result.error };
    return { ok: true, models: result.models };
  } catch (err) {
    return { ok: false, error: sanitizeError(err) };
  }
}

/**
 * Simpan urutan & status aktif app SigitOS dari halaman /admin/appearance.
 * Wajib admin terotentikasi. Mengubah apa yang dilihat pengunjung di homepage
 * (taskbar, sidebar ikon, start menu, dan urutan section mobile), jadi selain
 * revalidatePath("/admin/appearance") juga harus revalidatePath("/") —
 * perubahan baru terlihat setelah refresh cache halaman publik.
 */
export async function saveOSAppsAction(input: OSAppConfig[]): Promise<
  { ok: true; apps: OSAppConfig[] } | { ok: false; error: string }
> {
  await verifyAdmin();
  try {
    await saveOSApps(input);
    bustSiteDataCache();
    const resolved = await resolveOSApps();
    const activeCount = resolved.apps.filter((a) => a.enabled).length;
    await logAudit({
      action: "update",
      entity: "settings",
      entityId: "os_apps",
      detail: `${activeCount}/${resolved.apps.length} app aktif`,
    });
    revalidatePath("/");
    revalidatePath("/admin/appearance");
    return { ok: true, apps: resolved.apps };
  } catch (err) {
    return { ok: false, error: sanitizeError(err) };
  }
}

export async function saveUIStringsAction(
  input: unknown
): Promise<{ ok: true; strings: UIStrings } | { ok: false; error: string }> {
  await verifyAdmin();
  try {
    await saveUIStrings(input);
    bustSiteDataCache();
    const resolved = await resolveUIStrings();
    await logAudit({
      action: "update",
      entity: "settings",
      entityId: "ui_strings",
      detail: describeUIStrings(resolved, "id"),
    });
    revalidatePath("/");
    revalidatePath("/(public)", "layout");
    revalidatePath("/admin/strings");
    return { ok: true, strings: resolved };
  } catch (err) {
    return { ok: false, error: sanitizeError(err) };
  }
}

/**
 * Simpan feature flag global dari form /admin/features. Shape identik dengan
 * saveUIStringsAction/saveOSAppsAction agar form admin seragam.
 *
 * Keamanan asimetris (sama seperti Fase 1/2): verifyAdmin() dulu, lalu seluruh
 * validasi nilai dilakukan server-side oleh saveFeatures() (key harus
 * terdaftar, nilai harus boolean eksplisit — input asing/non-boolean ditolak
 * keras dengan pesan Indonesia). Manipulasi form di client tidak pernah
 * menerobos. Setelah simpan, audit log dicatat dan layout publik
 * di-revalidate (maintenance_mode & gate app mengubah seluruh tree publik).
 */
export async function saveFeaturesAction(
  input: unknown
): Promise<{ ok: true; features: Features } | { ok: false; error: string }> {
  await verifyAdmin();
  try {
    const features = await saveFeatures(input);
    await logAudit({
      action: "update",
      entity: "settings",
      entityId: "features",
      detail: describeFeatures(features, "id"),
    });
    // Layout-level: maintenance_mode & gate app mengubah seluruh tree publik.
    revalidatePath("/");
    revalidatePath("/(public)", "layout");
    bustSiteDataCache();
    revalidatePath("/admin/features");
    return { ok: true, features };
  } catch (err) {
    return { ok: false, error: sanitizeError(err) };
  }
}

// ==========================================
// GOD MODE FASE 4: DRAFT, LIVE PREVIEW, & ROLLBACK
// ==========================================

export type GodModeKey = "features" | "ui_strings" | "os_apps" | "profile_cards";

/**
 * Aktifkan Next.js draftMode() untuk admin (memungkinkan pratinjau konfigurasi draft).
 */
export async function enableGodModePreviewAction(): Promise<{ ok: true } | { ok: false; error: string }> {
  await verifyAdmin();
  try {
    const dm = await draftMode();
    dm.enable();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: sanitizeError(err) };
  }
}

/**
 * Nonaktifkan Next.js draftMode() dan kembali ke tampilan normal pengunjung publik.
 */
export async function disableGodModePreviewAction(): Promise<{ ok: true } | { ok: false; error: string }> {
  // Simetris dengan enableGodModePreviewAction: hanya admin yang boleh mengubah
  // status draftMode(). Tanpa ini pengunjung anonim bisa memanggil action ini
  // (Broken Access Control, OWASP A01) — walau dampaknya terbatas ke cookie
  // draft pemanggil, tetap harus konsisten dengan pasangannya.
  await verifyAdmin();
  try {
    const dm = await draftMode();
    dm.disable();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: sanitizeError(err) };
  }
}

/**
 * Simpan konfigurasi sebagai draf tanpa mengubah konfigurasi live publik.
 */
export async function saveGodModeDraftAction(
  key: GodModeKey,
  input: unknown
): Promise<{ ok: true } | { ok: false; error: string }> {
  await verifyAdmin();
  try {
    let normalized: unknown;
    if (key === "features") {
      normalized = validateFeatures(input);
    } else if (key === "ui_strings") {
      normalized = validateUIStrings(input);
    } else if (key === "os_apps") {
      normalized = validateOSApps(input as OSAppConfig[]);
    } else if (key === "profile_cards") {
      if (!input || typeof input !== "object") {
        throw new Error("Input kartu profil tidak valid: bukan object.");
      }
      normalized = sanitizeProfileCards(input);
    } else {
      throw new Error(`Kategori God Mode "${key}" tidak dikenal.`);
    }

    await setSetting(`${key}:draft`, normalized);

    await logAudit({
      action: "draft",
      entity: "settings",
      entityId: `${key}:draft`,
      detail: `Menyimpan draf konfigurasi ${key}`,
    });

    return { ok: true };
  } catch (err) {
    return { ok: false, error: sanitizeError(err) };
  }
}

/**
 * Publikasikan draf ke live (atau simpan langsung ke live sekaligus membuat snapshot riwayat).
 */
export async function publishGodModeAction(
  key: GodModeKey,
  payloadOverride?: unknown
): Promise<{ ok: true } | { ok: false; error: string }> {
  await verifyAdmin();
  try {
    let payload = payloadOverride;
    if (payload === undefined) {
      payload = await getSetting(`${key}:draft`);
      if (payload === null || payload === undefined) {
        throw new Error(`Tidak ada draf untuk "${key}" yang siap dipublikasikan.`);
      }
    }

    const previousLive = await getSetting(key);
    let label = `Publikasi ${key}`;
    if (key === "features") {
      const saved = await saveFeatures(payload);
      label = describeFeatures(saved, "id");
    } else if (key === "ui_strings") {
      await saveUIStrings(payload);
      bustSiteDataCache();
      const resolved = await resolveUIStrings();
      label = describeUIStrings(resolved, "id");
    } else if (key === "os_apps") {
      await saveOSApps(payload as OSAppConfig[]);
      bustSiteDataCache();
      const resolved = await resolveOSApps();
      const activeCount = resolved.apps.filter((a) => a.enabled).length;
      label = `${activeCount}/${resolved.apps.length} app aktif`;
    } else if (key === "profile_cards") {
      const saved = await saveProfileCards(payload);
      label = `${saved.techStack.length} stack, ${saved.careerTimeline.length} riwayat`;
    }

    if (previousLive !== null && previousLive !== undefined) {
      await recordSettingHistory({
        key,
        value: previousLive,
        label: `Snapshot sebelum ${label}`,
      });
    }

    await deleteSetting(`${key}:draft`);

    await logAudit({
      action: "publish",
      entity: "settings",
      entityId: key,
      detail: label,
    });

    bustSiteDataCache();
    revalidatePath("/");
    revalidatePath("/(public)", "layout");
    if (key === "os_apps") revalidatePath("/admin/appearance");
    if (key === "ui_strings") revalidatePath("/admin/strings");
    if (key === "features") revalidatePath("/admin/features");
    if (key === "profile_cards") revalidatePath("/admin/profile");

    return { ok: true };
  } catch (err) {
    return { ok: false, error: sanitizeError(err) };
  }
}

/**
 * Buang draf yang belum dipublikasikan.
 */
export async function discardGodModeDraftAction(
  key: GodModeKey
): Promise<{ ok: true } | { ok: false; error: string }> {
  await verifyAdmin();
  try {
    await deleteSetting(`${key}:draft`);
    await logAudit({
      action: "discard_draft",
      entity: "settings",
      entityId: `${key}:draft`,
      detail: `Membuang draf konfigurasi ${key}`,
    });
    if (key === "os_apps") revalidatePath("/admin/appearance");
    if (key === "ui_strings") revalidatePath("/admin/strings");
    if (key === "features") revalidatePath("/admin/features");
    if (key === "profile_cards") revalidatePath("/admin/profile");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: sanitizeError(err) };
  }
}

/**
 * Kembalikan konfigurasi live ke snapshot riwayat tertentu (Rollback 1-klik).
 */
export async function rollbackGodModeAction(
  historyId: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  await verifyAdmin();
  try {
    const history = await getSettingHistoryById(historyId);
    if (!history) {
      throw new Error(`Data riwayat dengan ID "${historyId}" tidak ditemukan.`);
    }

    const key = history.key as GodModeKey;
    const previousLive = await getSetting(key);

    if (previousLive !== null && previousLive !== undefined) {
      await recordSettingHistory({
        key,
        value: previousLive,
        label: `Snapshot sebelum rollback ke ${history.label ?? history.id}`,
      });
    }

    if (key === "features") {
      await saveFeatures(history.value);
    } else if (key === "ui_strings") {
      await saveUIStrings(history.value);
    } else if (key === "os_apps") {
      await saveOSApps(history.value as OSAppConfig[]);
    } else if (key === "profile_cards") {
      await saveProfileCards(history.value);
    } else {
      await setSetting(key, history.value);
    }

    await logAudit({
      action: "rollback",
      entity: "settings",
      entityId: key,
      detail: `Rollback ke versi ${history.label ?? history.createdAt}`,
    });

    bustSiteDataCache();
    revalidatePath("/");
    revalidatePath("/(public)", "layout");
    if (key === "os_apps") revalidatePath("/admin/appearance");
    if (key === "ui_strings") revalidatePath("/admin/strings");
    if (key === "features") revalidatePath("/admin/features");
    if (key === "profile_cards") revalidatePath("/admin/profile");

    return { ok: true };
  } catch (err) {
    return { ok: false, error: sanitizeError(err) };
  }
}

/**
 * Ambil daftar snapshot riwayat konfigurasi untuk key tertentu.
 */
export async function getGodModeHistoryAction(
  key: GodModeKey
): Promise<{ ok: true; history: SettingHistoryRecord[] } | { ok: false; error: string }> {
  await verifyAdmin();
  try {
    const history = await getSettingHistory(key, 20);
    return { ok: true, history };
  } catch (err) {
    return { ok: false, error: sanitizeError(err) };
  }
}

/**
 * Ambil status draf saat ini (apakah ada draf tersimpan).
 */
export async function getGodModeDraftStatusAction(
  key: GodModeKey
): Promise<{ ok: true; hasDraft: boolean; draftValue: unknown } | { ok: false; error: string }> {
  await verifyAdmin();
  try {
    const draft = await getSetting(`${key}:draft`);
    return { ok: true, hasDraft: draft !== null && draft !== undefined, draftValue: draft };
  } catch (err) {
    return { ok: false, error: sanitizeError(err) };
  }
}

// ==========================================
// REDAKSI — hub penulisan konten (manual + bantuan AI)
// ==========================================
// Rate limit pembuatan draf AI: admin-only, tapi tetap dibatasi agar key Cloud
// AI tidak terkuras oleh klik berulang / loop bug. Lebih longgar dari bot publik.
const REDAKSI_DRAFT_LIMIT = 20;
const REDAKSI_DRAFT_WINDOW_MS = 5 * 60_000;

/**
 * Daftar halaman PUBLIK yang sudah terbit — satu-satunya sumber path internal
 * yang boleh muncul di draf. Dipakai dua tempat: prompt AI (supaya model tidak
 * mengarang tautan) dan analyzer (saran internal link). Satu helper agar
 * keduanya tidak bisa berbeda.
 */
async function listPublishedRelatedLinks(): Promise<{ title: string; href: string }[]> {
  const [articles, projects, products] = await Promise.all([
    getArticles(),
    getProjects(),
    getProducts(),
  ]);
  return [
    ...articles
      .filter((a) => a.published)
      .map((a) => ({ title: a.title, href: `/artikel/${a.slug}` })),
    ...projects
      .filter((p) => p.published)
      .map((p) => ({ title: p.title, href: `/proyek/${p.slug}` })),
    ...products
      .filter(isPublished)
      .map((p) => ({ title: p.title, href: `/toko/${getProductSlug(p)}` })),
  ];
}

/**
 * Buat draf konten via Cloud AI untuk composer Redaksi. verifyAdmin + rate-limit
 * per IP. Hasil sudah divalidasi terhadap schema draf (lihat redaksi-draft.ts)
 * lalu dirapikan agar sesuai aturan SEO+GEO yang sama dengan analyzer
 * (lib/seo-rules.ts). Penyimpanan final tetap lewat action save* dengan
 * validasi schema PENUH.
 */
export async function draftContentWithAIAction(
  type: string,
  brief: string,
  lang: "id" | "en" = "id"
): Promise<
  | { ok: true; draft: unknown; seoReport: DraftSeoReport }
  | { ok: false; error: string }
> {
  await verifyAdmin();
  if (!isRedaksiContentType(type)) {
    return { ok: false, error: "Tipe konten tidak dikenal." };
  }
  const ip = await aibotIp();
  const rl = rateLimit(`redaksi:${ip}`, REDAKSI_DRAFT_LIMIT, REDAKSI_DRAFT_WINDOW_MS);
  cleanupRateLimits();
  if (!rl.allowed) {
    return {
      ok: false,
      error: `Batas pembuatan draf tercapai (${REDAKSI_DRAFT_LIMIT}/5 menit). Tunggu sebentar lalu coba lagi.`,
    };
  }

  try {
    // Konteks profil PUBLIK disuntikkan ke prompt (nama/headline/keahlian).
    const profile = await getProfile();
    const publicCtx: DraftPublicContext = {
      name: profile.name,
      headline: profile.headline,
      skills: profile.skills || [],
    };
    // Halaman terbit = satu-satunya sumber path internal yang BOLEH ditautkan
    // di draf. Model tidak pernah mengarang path; daftar ini yang diberikan.
    const related = await listPublishedRelatedLinks();
    const result = await draftContentWithAI(type, brief, lang, publicCtx, related);
    if (!result.ok) return { ok: false, error: result.error };
    await logAudit({
      action: "create",
      entity: "redaksi_draft",
      entityId: type,
      detail: `brief=${brief.trim().slice(0, 80)} seoFixes=${result.seoReport.applied.length}`,
    });
    return { ok: true, draft: result.draft.data, seoReport: result.seoReport };
  } catch (err) {
    return { ok: false, error: sanitizeError(err) };
  }
}

/**
 * Buat gambar cover via AI lalu simpan ke tabel `media`.
 *
 * Alur: prompt disusun dari isi konten yang sedang ditulis → Gemini image
 * model (fallback berurutan, lihat src/lib/ai-image.ts) → MIME diverifikasi
 * ulang lewat magic bytes → `putMedia()` → balik URL `/api/media/<id>`.
 * Gambar langsung disimpan ke DB, bukan file sementara, supaya tetap valid
 * setelah pindah host dan tidak ikut hilang seperti upload lokal dulu.
 *
 * Rate limit terpisah dari draf teks: satu klik = satu panggilan berbayar,
 * jadi batasnya lebih ketat per jendela.
 */
const REDAKSI_IMAGE_LIMIT = 10;
const REDAKSI_IMAGE_WINDOW_MS = 5 * 60_000;

export async function generateRedaksiImageAction(input: {
  type: string;
  title?: string | null;
  description?: string | null;
  body?: string | null;
}): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  await verifyAdmin();
  if (!isRedaksiContentType(input.type)) {
    return { ok: false, error: "Tipe konten tidak dikenal." };
  }
  // Hanya tipe yang punya field imageUrl di composer.
  if (input.type !== "article" && input.type !== "project" && input.type !== "product") {
    return { ok: false, error: "Fitur gambar hanya untuk artikel, proyek, dan produk." };
  }

  const ip = await aibotIp();
  const rl = rateLimit(`redaksi-img:${ip}`, REDAKSI_IMAGE_LIMIT, REDAKSI_IMAGE_WINDOW_MS);
  cleanupRateLimits();
  if (!rl.allowed) {
    return {
      ok: false,
      error: `Batas pembuatan gambar tercapai (${REDAKSI_IMAGE_LIMIT}/5 menit). Tunggu sebentar lalu coba lagi.`,
    };
  }

  // Kunci Gemini: pakai key admin bila provider aktif Gemini, kalau tidak
  // jatuh ke env. Model gambar hanya ada di Gemini, jadi provider lain
  // (mis. relay OpenAI-compatible) tidak bisa melayani fitur ini.
  const cfg = await resolveCloudAIConfig();
  const apiKey =
    cfg.provider === "gemini" ? cfg.apiKey : (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) {
    return {
      ok: false,
      error:
        "Belum ada Gemini API key. Set provider Gemini di /admin/cloud-ai, atau isi env GEMINI_API_KEY.",
    };
  }

  const prompt = buildCoverImagePrompt({
    title: (input.title || "").slice(0, 200),
    description: (input.description || "").slice(0, 400),
    // Potong lebih ketat dari prompt builder: cuplikan 4 KB sudah lebih dari
    // cukup menentukan visual, dan pengiriman prompt pendek = biaya kecil.
    body: (input.body || "").slice(0, 4000),
    contentType: input.type,
  });

  const result = await generateCoverImage({
    apiKey,
    model: process.env.GEMINI_IMAGE_MODEL,
    prompt,
  });
  if (!result.ok) return { ok: false, error: result.error };

  const buffer = result.image.buffer;
  // MIME dari provider TIDAK dipercaya: cek ulang magic bytes (whitelist yang
  // sama dengan jalur upload manual) supaya tidak ada binary asing masuk DB.
  const verifiedMime = ALLOWED_IMAGE_MIMES.find((mime) => matchesImageSignature(buffer, mime));
  if (!verifiedMime) {
    return { ok: false, error: "Gambar hasil AI tidak dikenali sebagai format gambar yang didukung." };
  }
  if (buffer.length > MAX_IMAGE_SIZE) {
    return { ok: false, error: "Gambar hasil AI melebihi batas ukuran 20 MB." };
  }

  const extension = verifiedMime.split("/")[1] || "png";
  const slugish = (input.title || input.type)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  const stored = await putMedia(`${slugish || "cover"}-ai.${extension}`, buffer, verifiedMime);
  if (!stored.ok) return { ok: false, error: stored.error };

  await logAudit({
    action: "create",
    entity: "redaksi_image",
    entityId: input.type,
    detail: `model=${result.image.model} bytes=${buffer.length} title=${(input.title || "").slice(0, 60)}`,
  });

  return { ok: true, url: `/api/media/${stored.id}` };
}

/**
 * Analisis SEO + saran keyword untuk konten yang sedang ditulis.
 *
 * Sengaja TIDAK memanggil LLM: analyzer-nya deterministik (lihat
 * seo-keywords.ts) sehingga tetap jalan meski kuota Cloud AI habis, dan
 * hasilnya bisa diuji unit. Action ini hanya menambah konteks situs —
 * daftar artikel/proyek/produk terbit — untuk saran internal link, lalu
 * mengembalikan seluruh temuan + saran siap pakai.
 *
 * Tidak ada data volume pencarian di sini; skor keyword hanya frekuensi
 * frasa di dalam konten itu sendiri.
 */
const REDAKSI_SEO_LIMIT = 30;
const REDAKSI_SEO_WINDOW_MS = 5 * 60_000;

export async function analyzeContentSeoAction(input: {
  type: string;
  title?: string | null;
  slug?: string | null;
  meta?: string | null;
  content?: string | null;
}): Promise<{ ok: true; analysis: SeoAnalysis } | { ok: false; error: string }> {
  await verifyAdmin();
  if (!isRedaksiContentType(input.type)) {
    return { ok: false, error: "Tipe konten tidak dikenal." };
  }

  const ip = await aibotIp();
  const rl = rateLimit(`redaksi-seo:${ip}`, REDAKSI_SEO_LIMIT, REDAKSI_SEO_WINDOW_MS);
  cleanupRateLimits();
  if (!rl.allowed) {
    return {
      ok: false,
      error: `Batas analisis SEO tercapai (${REDAKSI_SEO_LIMIT}/5 menit). Tunggu sebentar lalu coba lagi.`,
    };
  }

  try {
    const related = await listPublishedRelatedLinks();

    // `type` diteruskan ke analyzer supaya aturan yang berlaku mengikuti tipe
    // konten. Tanpa ini, testimoni dan profil (yang memang tidak punya slug dan
    // meta description) tetap dinilai seolah-olah field itu kosong, dan admin
    // melihat tiga temuan kritis yang tidak bisa diperbaiki apa pun.
    const analysis = analyzeSeo({
      type: input.type,
      title: input.title,
      slug: input.slug,
      meta: input.meta,
      content: input.content,
      related,
    });

    await logAudit({
      action: "analyze",
      entity: "redaksi_seo",
      entityId: input.type,
      detail: `findings=${analysis.findings.length} keyword=${analysis.primaryKeyword ?? "-"}`,
    });

    return { ok: true, analysis };
  } catch (err) {
    return { ok: false, error: sanitizeError(err) };
  }
}

/**
 * Simpan pengaturan Otomasi Redaksi dari form /admin/redaksi/otomasi.
 */
export async function saveRedaksiAutomationAction(
  input: unknown
): Promise<{ ok: true } | { ok: false; error: string }> {
  await verifyAdmin();
  try {
    const cfg = await saveRedaksiAutomation(input);
    await logAudit({
      action: "update",
      entity: "settings",
      entityId: "redaksi_auto",
      detail: `enabled=${cfg.enabled} autoUpload=${cfg.autoUpload} mode=${cfg.scheduleMode}`,
    });
    revalidatePath("/admin/redaksi/otomasi");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: sanitizeError(err) };
  }
}

/**
 * Hapus satu draf hasil otomasi yang tertahan (staging).
 */
export async function deleteStagedDraftAction(id: string): Promise<{ ok: true } | { ok: false; error: string }> {
  await verifyAdmin();
  try {
    await deleteStagedDraft(id);
    await logAudit({ action: "delete", entity: "redaksi_staged", entityId: id });
    revalidatePath("/admin/redaksi");
    return { ok: true };
  } catch (err) {
    return { ok: false, error: sanitizeError(err) };
  }
}

/** Ringkasan satu pekerjaan otomasi (untuk ditampilkan ke admin). */
export interface AutomationJobResult {
  type: string;
  topic: string;
  ok: boolean;
  error?: string;
  stagedId?: string;
}

/**
 * Jalankan otomasi redaksi: untuk tiap section aktif yang punya topik (hingga
 * maxPerRun), buat draf via Cloud AI lalu STAGE-kan (settings.redaksi_staging)
 * dengan niat publish sesuai pengaturan (autoUpload / waktu upload).
 *
 * Mengapa staging, bukan langsung tulis ke tabel konten:
 *  1. "Perlu izin": tidak ada konten AI yang tayang tanpa satu kali review
 *     manusia — pembatasan abuse sekaligus kesalahan halus AI.
 *  2. Integritas schema: proyek/produk mewajibkan imageUrl; AI dilarang
 *     mengarang aset, jadi field itu harus diisi admin saat review.
 *  3. Niat publish (published/publishAt) diterapkan saat admin "Terima & Simpan"
 *     lewat composer Redaksi yang memakai action save* biasa — sehingga
 *     validasi schema PENUH, slug-unik, audit, dan revalidatePath tetap jalan.
 */
export async function runRedaksiAutomationAction(): Promise<
  | { ok: true; summary: { total: number; created: number; failed: number; results: AutomationJobResult[] } }
  | { ok: false; error: string }
> {
  await verifyAdmin();
  const cfg = await resolveRedaksiAutomation();
  if (!cfg.enabled) {
    return { ok: false, error: "Otomasi redaksi sedang dimatikan. Nyalakan master switch di pengaturan." };
  }

  // Kumpulkan pekerjaan dari section aktif yang punya topik.
  const jobs: { type: RedaksiContentType; topic: string }[] = [];
  for (const section of AUTOMATION_SECTIONS) {
    if (!cfg.sections[section]) continue;
    for (const topic of cfg.topics[section] || []) jobs.push({ type: section, topic });
  }
  if (!jobs.length) {
    return {
      ok: false,
      error: "Tidak ada section aktif yang memiliki topik. Isi topik pada section yang dinyalakan.",
    };
  }
  const limited = jobs.slice(0, cfg.maxPerRun);

  let profile: Awaited<ReturnType<typeof getProfile>>;
  try {
    profile = await getProfile();
  } catch (err) {
    return { ok: false, error: sanitizeError(err) };
  }
  const publicCtx: DraftPublicContext = {
    name: profile.name,
    headline: profile.headline,
    skills: profile.skills || [],
  };
  const intent = computePublishIntent(cfg);
  // Draf otomatis mendapat perlakuan SEO+GEO yang sama dengan tombol
  // "Bantuan AI": daftar tautan internal disuntikkan SEKALI untuk seluruh
  // pekerjaan di batch ini, bukan diambil ulang per topik.
  let related: { title: string; href: string }[] = [];
  try {
    related = await listPublishedRelatedLinks();
  } catch {
    related = [];
  }

  const results: AutomationJobResult[] = [];
  for (const job of limited) {
    try {
      const r = await draftContentWithAI(job.type, job.topic, "id", publicCtx, related);
      if (!r.ok) {
        results.push({ type: job.type, topic: job.topic, ok: false, error: r.error });
        continue;
      }
      const staged = await stageDraft({
        type: job.type,
        topic: job.topic,
        data: r.draft.data as Record<string, unknown>,
        intendedPublished: intent.intendedPublished,
        intendedPublishAt: intent.intendedPublishAt,
      });
      results.push({ type: job.type, topic: job.topic, ok: true, stagedId: staged.id });
    } catch (err) {
      results.push({ type: job.type, topic: job.topic, ok: false, error: sanitizeError(err) });
    }
  }

  await markAutomationRun();
  const created = results.filter((r) => r.ok).length;
  await logAudit({
    action: "create",
    entity: "redaksi_auto",
    detail: `${created}/${results.length} draf tertahan dibuat`,
  });
  revalidatePath("/admin/redaksi");
  return { ok: true, summary: { total: results.length, created, failed: results.length - created, results } };
}


