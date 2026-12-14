"use client";

import { useEffect, useState, useTransition, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  Save,
  Sparkles,
  Bot,
  Trash2,
  UploadCloud,
  TrendingUp,
  AlertTriangle,
  Copy,
  Check,
  ExternalLink,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { ContentEditor } from "@/components/admin/content-editor";
import { SeoAnalyzerPanel } from "@/components/admin/seo-analyzer-panel";
import { buildCoverImagePrompt } from "@/lib/cover-prompt";
import { slugifySeo } from "@/lib/content-edit";
import { uploadImageLocal } from "@/lib/local-upload";
import type { SeoAnalysis } from "@/lib/seo-keywords";
import type { DraftSeoReport } from "@/lib/seo-remediate";
import {
  analyzeContentSeoAction,
  draftContentWithAIAction,
  deleteStagedDraftAction,
  generateRedaksiImageAction,
  saveProject,
  saveService,
  saveProduct,
  saveTestimonial,
  saveArticle,
  translateFieldAction,
  updateProfile,
} from "@/lib/actions";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import {
  REDAKSI_TYPES,
  getRedaksiType,
  metaFieldFor,
  seoFieldsFor,
  type RedaksiContentType,
} from "@/lib/redaksi-meta";
import type { StagedDraft } from "@/lib/redaksi-automation";
import type { CloudProvider } from "@/lib/cloud-ai-config";
import type { ProfileData } from "@/lib/dummy-data";
import { AUTOMATION_SECTION_LABELS } from "@/lib/redaksi-automation-meta";

// ============================================================
// DESKRIPSI FIELD — subset editorial per tipe. Validasi PENUH tetap
// dilakukan server-side oleh action save* (schema validations.ts).
// ============================================================
type FieldKind = "text" | "textarea" | "editor" | "chips" | "toggle" | "number" | "datetime";

interface FieldDef {
  key: string;
  label: string;
  kind: FieldKind;
  required?: boolean;
  placeholder?: string;
  maxLength?: number;
  hint?: string;
}

/**
 * Nilai awal form per tipe. Default published=false (draft) — Redaksi adalah
 * alat menulis; konten tayang hanya saat admin sengaja menyalakannya.
 */
function initialFormValues(
  type: RedaksiContentType,
  profile: { name: string; headline: string; bio: string; skills: string[] }
): Record<string, unknown> {
  switch (type) {
    case "article":
      return {
        title: "", titleEn: "", slug: "", summary: "", summaryEn: "",
        content: "", contentEn: "", tags: [], imageUrl: "", featured: false,
        published: false, publishAt: "",
      };
    case "project":
      return {
        title: "", titleEn: "", slug: "", summary: "", summaryEn: "",
        description: "", descriptionEn: "", techStacks: [],
        imageUrl: "", demoUrl: "", repoUrl: "", featured: false,
        published: false, publishAt: "",
      };
    case "service":
      return { title: "", titleEn: "", description: "", descriptionEn: "", published: false };
    case "product":
      return {
        title: "", titleEn: "", slug: "", description: "", descriptionEn: "",
        imageUrl: "", priceLabel: "", category: "", published: false,
      };
    case "testimonial":
      return {
        clientName: "", clientRole: "", clientRoleEn: "",
        content: "", contentEn: "", rating: 5, published: false,
      };
    case "profile":
      // Profil tunggal: prefilled dari data ada; hanya field editorial yang
      // diedit. Field lain (email, socialLinks, dst.) digabung ulang saat simpan.
      return {
        name: profile.name,
        headline: profile.headline,
        bio: profile.bio,
        skills: [...profile.skills],
      };
  }
}

/** Slug kebab-case dari judul (maks 6 kata agar sesuai batas SEO dan Zod regex). */
function slugify(input: string): string {
  return slugifySeo(input, 6);
}

const COMPOSER_FIELDS: Record<RedaksiContentType, FieldDef[]> = {
  article: [
    { key: "title", label: "Judul", kind: "text", required: true, maxLength: 200 },
    { key: "slug", label: "Slug (kosong = otomatis dari judul)", kind: "text", maxLength: 100 },
    { key: "summary", label: "Ringkasan", kind: "textarea", maxLength: 500 },
    { key: "content", label: "Isi Artikel", kind: "editor", required: true },
    { key: "tags", label: "Tag", kind: "chips", hint: "Ketik lalu Enter" },
    // Cover artikel opsional di schema (validations.ts) tapi dipakai sebagai
    // og:image artikel, jadi fieldnya tetap harus bisa diisi di composer.
    // Tanpa field ini tombol "Buat gambar dengan AI" tidak pernah muncul
    // untuk artikel, padahal generateRedaksiImageAction jelas mengizinkan
    // tipe "article".
    { key: "imageUrl", label: "Cover Artikel", kind: "text" },
    { key: "featured", label: "Tandai sebagai unggulan (featured)", kind: "toggle" },
    { key: "published", label: "Langsung tayang (published)", kind: "toggle" },
    { key: "publishAt", label: "Jadwal tayang (kosong = ikut published)", kind: "datetime" },
  ],
  project: [
    { key: "title", label: "Judul Proyek", kind: "text", required: true, maxLength: 150 },
    { key: "slug", label: "Slug", kind: "text", maxLength: 100 },
    { key: "summary", label: "Ringkasan", kind: "textarea", maxLength: 500 },
    { key: "description", label: "Deskripsi Proyek", kind: "editor", required: true },
    { key: "techStacks", label: "Tech Stack", kind: "chips" },
    { key: "imageUrl", label: "URL Gambar (wajib)", kind: "text", required: true },
    { key: "demoUrl", label: "URL Demo", kind: "text" },
    { key: "repoUrl", label: "URL Repository", kind: "text" },
    { key: "featured", label: "Tandai sebagai unggulan (featured)", kind: "toggle" },
    { key: "published", label: "Langsung tayang (published)", kind: "toggle" },
    { key: "publishAt", label: "Jadwal tayang", kind: "datetime" },
  ],
  service: [
    { key: "title", label: "Nama Layanan", kind: "text", required: true, maxLength: 150 },
    { key: "description", label: "Deskripsi Layanan", kind: "editor", required: true },
    { key: "published", label: "Langsung tayang (published)", kind: "toggle" },
  ],
  product: [
    { key: "title", label: "Nama Produk", kind: "text", required: true, maxLength: 150 },
    { key: "slug", label: "Slug", kind: "text", maxLength: 100 },
    { key: "description", label: "Deskripsi Produk", kind: "editor", required: true },
    { key: "imageUrl", label: "URL Gambar (wajib)", kind: "text", required: true },
    { key: "priceLabel", label: "Label Harga", kind: "text", maxLength: 100 },
    { key: "category", label: "Kategori", kind: "text", maxLength: 60 },
    { key: "published", label: "Langsung tayang (published)", kind: "toggle" },
  ],
  testimonial: [
    { key: "clientName", label: "Nama Klien", kind: "text", required: true, maxLength: 100 },
    { key: "clientRole", label: "Peran Klien", kind: "text", maxLength: 100 },
    { key: "content", label: "Isi Testimoni", kind: "editor", required: true },
    { key: "rating", label: "Rating (1-5)", kind: "number", required: true },
    { key: "published", label: "Langsung tayang (published)", kind: "toggle" },
  ],
  profile: [
    { key: "name", label: "Nama", kind: "text", required: true, maxLength: 100 },
    { key: "headline", label: "Headline", kind: "text", required: true, maxLength: 200 },
    { key: "bio", label: "Bio", kind: "editor", required: true },
    { key: "skills", label: "Keahlian", kind: "chips" },
  ],
};

// ============================================================
// KOMPONEN KECIL
// ============================================================

/** Toggle inline (tidak ada komponen Switch di repo — lihat features-form.tsx). */
function Toggle({
  checked,
  onChange,
  disabled,
  ariaLabel,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  ariaLabel: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-[var(--vt-edge-lo-2)] transition-colors",
        checked ? "bg-[var(--vt-blue)]" : "bg-[var(--vt-edge-lo-2)]",
        disabled && "opacity-50 cursor-not-allowed"
      )}
    >
      <span
        className={cn(
          "pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform",
          checked ? "translate-x-5" : "translate-x-0.5"
        )}
      />
    </button>
  );
}

/** Chip editor sederhana: tambah via Enter/blur, hapus via ×. */
function ChipInput({
  values,
  onChange,
  disabled,
  placeholder,
}: {
  values: string[];
  onChange: (next: string[]) => void;
  disabled?: boolean;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const v = draft.trim();
    if (!v) return;
    if (!values.includes(v)) onChange([...values, v]);
    setDraft("");
  };
  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap gap-1.5">
        {values.map((v) => (
          <Badge key={v} variant="secondary" className="gap-1 text-[11px]">
            {v}
            <button
              type="button"
              aria-label={`Hapus ${v}`}
              disabled={disabled}
              onClick={() => onChange(values.filter((x) => x !== v))}
              className="text-muted-foreground hover:text-destructive disabled:opacity-40 cursor-pointer"
            >
              ×
            </button>
          </Badge>
        ))}
      </div>
      <Input
        value={draft}
        disabled={disabled}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            add();
          }
        }}
        onBlur={add}
        placeholder={placeholder || "Ketik lalu Enter"}
        className="h-8 text-xs"
      />
    </div>
  );
}

// ============================================================
// KOMPOSER UTAMA
// ============================================================

interface RedaksiComposerProps {
  cloudProvider: CloudProvider;
  cloudModel: string;
  cloudHasKey?: boolean;
  staged: StagedDraft[];
  /** Profil penuh (dibutuhkan untuk merge saat menyimpan tipe Profil). */
  profile: ProfileData;
}

type SaveResult = { success: boolean; error?: string };

/** Aksi simpan per tipe — memakai action yang SAMA dengan halaman kelola, jadi
 *  validasi schema penuh, slug-unik, audit, dan revalidatePath tetap berlaku. */
async function saveByType(type: RedaksiContentType, payload: unknown): Promise<SaveResult> {
  switch (type) {
    case "article":
      return saveArticle(payload);
    case "project":
      return saveProject(payload);
    case "service":
      return saveService(payload);
    case "product":
      return saveProduct(payload);
    case "testimonial":
      return saveTestimonial(payload);
    case "profile":
      return updateProfile(payload);
  }
}

export function RedaksiComposer({
  cloudProvider,
  cloudModel,
  cloudHasKey = true,
  staged,
  profile,
}: RedaksiComposerProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [drafting, startDrafting] = useTransition();
  const [translating, setTranslating] = useState(false);
  const [type, setType] = useState<RedaksiContentType>("article");
  const [brief, setBrief] = useState("");
  const [values, setValues] = useState<Record<string, unknown>>(() =>
    initialFormValues("article", profile)
  );
  const [error, setError] = useState("");
  const [stagedList, setStagedList] = useState<StagedDraft[]>(staged);
  // Status generate gambar AI: URL hasil terakhir (untuk pratinjau) + status
  // sibuk. URL disimpan terpisah karena field imageUrl bisa dioleh admin
  // sendiri (mis. ganti ke gambar lain) tanpagusul "Buat ulang".
  const [aiImageUrl, setAiImageUrl] = useState("");
  const [aiImageBusy, setAiImageBusy] = useState(false);
  // Salin prompt untuk Gemini browser (solusi kuota 429) & upload manual
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const coverFileInputRef = useRef<HTMLInputElement>(null);
  // Analisis SEO: null = belum dijalankan. Sengaja TIDAK auto-refresh tiap
  // ketikan — hasil analisis harus merujuk pada draf yang benar-benar dianalisis.
  const [seoAnalysis, setSeoAnalysis] = useState<SeoAnalysis | null>(null);
  const [seoBusy, setSeoBusy] = useState(false);
  // Laporan sinkronisasi SEO+GEO dari draf AI terakhir: apa yang diperbaiki
  // otomatis dan apa yang masih perlu tangan manusia.
  const [seoReport, setSeoReport] = useState<DraftSeoReport | null>(null);
  const [recoverableDraft, setRecoverableDraft] = useState<{
    values: Record<string, unknown>;
    brief: string;
    savedAt: string;
  } | null>(null);

  const tdef = getRedaksiType(type);
  const fields = COMPOSER_FIELDS[type];
  const autosaveKey = `sigitos_redaksi_autosave_v1_${type}`;

  // Guard navigasi (sama dengan 7 form admin lain) — lihat ui-strings-form.tsx.
  const baseline = initialFormValues(type, profile);
  useUnsavedChanges(JSON.stringify(baseline), values);

  // Periksa draf auto-save lokal secara asinkron saat tipe konten berubah / halaman dibuka
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage?.getItem(autosaveKey);
        if (!raw) {
          setRecoverableDraft(null);
          return;
        }
        const parsed = JSON.parse(raw) as {
          values?: Record<string, unknown>;
          brief?: string;
          savedAt?: string;
        };
        if (parsed && parsed.values && typeof parsed.values === "object") {
          setRecoverableDraft({
            values: parsed.values,
            brief: typeof parsed.brief === "string" ? parsed.brief : "",
            savedAt: typeof parsed.savedAt === "string" ? parsed.savedAt : "",
          });
        } else {
          setRecoverableDraft(null);
        }
      } catch {
        setRecoverableDraft(null);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [autosaveKey]);

  // Simpan otomatis ke localStorage secara debounced ketika form berubah dari baseline
  useEffect(() => {
    const baselineJson = JSON.stringify(initialFormValues(type, profile));
    const currentJson = JSON.stringify(values);
    if (currentJson === baselineJson && !brief.trim()) return;

    const timer = setTimeout(() => {
      try {
        window.localStorage?.setItem(
          autosaveKey,
          JSON.stringify({
            values,
            brief,
            savedAt: new Date().toISOString(),
          })
        );
      } catch {
        // Abaikan jika storage penuh / diblokir
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [autosaveKey, brief, profile, type, values]);

  const setField = (key: string, value: unknown): void => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleTypeChange = (next: RedaksiContentType): void => {
    setType(next);
    setValues(initialFormValues(next, profile));
    setBrief("");
    setError("");
    setAiImageUrl("");
    setSeoAnalysis(null);
    setSeoReport(null);
  };

  /** Terjemahkan field utama ID -> EN via translateFieldAction. */
  const handleTranslateEn = async (): Promise<void> => {
    const bodyKey = tdef?.bodyField ?? "content";
    const pairs: Array<{ src: string; dest: string }> =
      type === "testimonial"
        ? [
            { src: "clientRole", dest: "clientRoleEn" },
            { src: "content", dest: "contentEn" },
          ]
        : type === "article" || type === "project"
          ? [
              { src: "title", dest: "titleEn" },
              { src: "summary", dest: "summaryEn" },
              { src: bodyKey, dest: `${bodyKey}En` },
            ]
          : [
              { src: "title", dest: "titleEn" },
              { src: bodyKey, dest: `${bodyKey}En` },
            ];

    const jobs = pairs
      .map((p) => ({ ...p, text: typeof values[p.src] === "string" ? String(values[p.src]).trim() : "" }))
      .filter((p) => p.text.length > 0);

    if (jobs.length === 0) {
      toast.error("Isi konten Bahasa Indonesia terlebih dahulu sebelum menerjemahkan.");
      return;
    }

    setTranslating(true);
    try {
      const results = await Promise.all(
        jobs.map(async (job) => ({
          dest: job.dest,
          res: await translateFieldAction(job.text, "id", "en"),
        }))
      );

      let anyOk = false;
      let errMsg = "";
      setValues((prev) => {
        const next = { ...prev };
        for (const item of results) {
          if (item.res.success && item.res.text) {
            next[item.dest] = item.res.text;
            anyOk = true;
          } else if (item.res.error) {
            errMsg = item.res.error;
          }
        }
        return next;
      });

      if (anyOk && !errMsg) {
        toast.success("Terjemahan English (EN) berhasil dibuat.");
      } else if (anyOk) {
        toast.warning("Sebagian field berhasil diterjemahkan.", { description: errMsg });
      } else {
        toast.error(errMsg || "Gagal menerjemahkan ke Bahasa Inggris.");
      }
    } finally {
      setTranslating(false);
    }
  };

  /** Minta draf AI (server action: verifyAdmin + rate-limit + validasi draf). */
  const handleDraft = (): void => {
    setError("");
    startDrafting(async () => {
      const res = await draftContentWithAIAction(type, brief, "id");
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setSeoReport(res.seoReport);
      setSeoAnalysis(null);
      const draft = res.draft as Record<string, unknown>;
      setValues((prev) => {
        const merged = { ...prev };
        // Timbul field yang dihasilkan AI, tapi hanya bila tidak menghapus isian
        // admin yang sudah ada (array kosong tidak menimpa array berisi).
        for (const [k, v] of Object.entries(draft)) {
          const empty =
            v === undefined ||
            v === null ||
            v === "" ||
            (Array.isArray(v) && v.length === 0);
          if (empty) continue;
          merged[k] = v;
        }
        // Slug otomatis bila masih kosong & ada judul.
        const titleKey = getRedaksiType(type)?.titleField ?? "title";
        if (!merged.slug && typeof merged[titleKey] === "string") {
          merged.slug = slugify(String(merged[titleKey]));
        }
        return merged;
      });
      const fixes = res.seoReport.applied.length;
      if (res.seoReport.usedFallback) {
        // Provider gagal — yang kembali bukan hasil AI. Jangan beri nilai "berhasil".
        toast.error(
          `Provider AI gagal: ${res.seoReport.providerError ?? "tidak merespons"}. Yang dimuat adalah kerangka lokal, bukan hasil AI.`
        );
      } else if (fixes > 0) {
        toast.success(
          `Draf AI dimuat dan ${fixes} masalah SEO/GEO diperbaiki otomatis. Tinjau sebelum menyimpan.`
        );
      } else {
        toast.success("Draf AI berhasil dimuat. Tinjau & lengkapi sebelum menyimpan.");
      }
    });
  };

  /** Susun payload akhir: auto-slug + normalisasi publishAt kosong. */
  const buildPayload = (): Record<string, unknown> => {
    const payload = { ...values };
    const titleKey = tdef?.titleField ?? "title";
    if (!payload.slug && typeof payload[titleKey] === "string") {
      payload.slug = slugify(String(payload[titleKey]));
    } else if (typeof payload.slug === "string" && payload.slug.trim()) {
      payload.slug = slugify(payload.slug);
    }
    if (payload.publishAt === "") payload.publishAt = undefined;
    return payload;
  };

  const handleSave = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    setError("");
    startTransition(async () => {
      let payload = buildPayload();
      // Profil tunggal: gabung field editorial yang diedit dengan data penuh
      // (email, socialLinks, stats, dst.) agar schema lengkap terpenuhi.
      if (type === "profile") {
        payload = { ...profile, ...payload };
      }
      const res = await saveByType(type, payload);
      if (!res.success) {
        const msg = res.error || "Gagal menyimpan. Periksa kembali isian.";
        setError(msg);
        toast.error(msg);
        return;
      }
      toast.success(`${tdef?.label ?? "Konten"} berhasil disimpan.`);
      try {
        window.localStorage?.removeItem(autosaveKey);
      } catch {
        // abaikan
      }
      setRecoverableDraft(null);
      setValues(initialFormValues(type, profile));
      setBrief("");
      router.refresh();
    });
  };

  /** Muat draf hasil otomasi ke form (menerapkan niat publish-nya). */
  const handleLoadStaged = (s: StagedDraft): void => {
    setType(s.type);
    const base = initialFormValues(s.type, profile);
    setValues({
      ...base,
      ...s.data,
      published: s.intendedPublished,
      publishAt: s.intendedPublishAt ?? "",
    });
    setBrief(s.topic);
    setError("");
    toast.info(`Draf "${s.topic}" dimuat untuk direview.`);
  };

  /** Buang draf tertahan. */
  const handleDiscardStaged = (id: string): void => {
    startTransition(async () => {
      const res = await deleteStagedDraftAction(id);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setStagedList((prev) => prev.filter((s) => s.id !== id));
      toast.success("Draf dibuang.");
    });
  };

  /**
   * Buat (atau buat ulang) cover lewat AI. Server action mengembalikan URL
   * `/api/media/<id>`; di sini langsung mengisi field gambar + pratinjau.
   * Prompt disusun server dari judul/deskripsi/isi, jadi admin tidak perlu
   * menulis brief terpisah.
   */
  const handleGenerateImage = (): void => {
    setError("");
    setAiImageBusy(true);
    void (async () => {
      try {
        const bodyField = tdef?.bodyField || "content";
        const res = await generateRedaksiImageAction({
          type,
          title: String(values.title ?? ""),
          description: String(values.summary ?? values.description ?? ""),
          body: String(values[bodyField] ?? ""),
        });
        if (!res.ok) {
          setError(res.error);
          toast.error(res.error);
          return;
        }
        setAiImageUrl(res.url);
        setField("imageUrl", res.url);
        toast.success("Gambar dibuat dan disimpan ke media library.");
      } finally {
        setAiImageBusy(false);
      }
    })();
  };

  /**
   * Salin prompt cover 16:9 untuk ditempel di Gemini Web (gemini.google.com).
   * Solusi saat kuota Gemini API habis (429) tapi user punya akses browser.
   */
  const handleCopyPrompt = async (): Promise<void> => {
    try {
      const bodyField = tdef?.bodyField || "content";
      const prompt = buildCoverImagePrompt({
        title: String(values.title ?? ""),
        description: String(values.summary ?? values.description ?? ""),
        body: String(values[bodyField] ?? ""),
        contentType: type,
      });

      await navigator.clipboard.writeText(prompt);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 3000);
      toast.success(
        "Prompt cover 16:9 disalin! Silakan buka gemini.google.com dan tempel (paste)."
      );
    } catch {
      toast.error("Gagal menyalin prompt ke clipboard. Izinkan akses clipboard di browser.");
    }
  };

  /**
   * Unggah file cover lokal (mis. hasil unduh dari Gemini browser) langsung
   * ke media library server & isi otomatis ke field imageUrl.
   */
  const handleCoverFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ): Promise<void> => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 20 * 1024 * 1024) {
      toast.error("Ukuran file terlalu besar. Maksimum 20 MB.");
      if (coverFileInputRef.current) coverFileInputRef.current.value = "";
      return;
    }

    setUploadingCover(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await uploadImageLocal(formData);
      if (res.success && res.url) {
        setAiImageUrl(res.url);
        setField("imageUrl", res.url);
        toast.success("Gambar cover berhasil diunggah ke media library.");
      } else {
        toast.error(res.error || "Gagal mengunggah gambar cover.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Terjadi kesalahan saat upload.");
    } finally {
      setUploadingCover(false);
      if (coverFileInputRef.current) coverFileInputRef.current.value = "";
    }
  };

  /** Jalankan analyzer SEO deterministik (tanpa LLM, tanpa kuota API). */
  const handleAnalyzeSeo = (): void => {
    setError("");
    setSeoBusy(true);
    void (async () => {
      try {
        // Field diambil lewat seoFieldsFor, helper yang sama dengan sinkronisasi
        // draf AI. Sebelumnya panel selalu mengirim `values.title` dan
        // `values.slug` apa adanya, sehingga testimoni dan profil selalu
        // dilaporkan sebagai "judul kosong", "slug kosong", dan "meta kosong".
        const fields = seoFieldsFor(type, values);
        const res = await analyzeContentSeoAction({
          type,
          title: fields.title,
          slug: fields.slug,
          meta: fields.meta,
          content: fields.body,
        });
        if (!res.ok) {
          setError(res.error);
          toast.error(res.error);
          return;
        }
        setSeoAnalysis(res.analysis);
      } finally {
        setSeoBusy(false);
      }
    })();
  };

  /** Render satu field sesuai kind-nya. */
  const renderField = (f: FieldDef): React.ReactNode => {
    const val = values[f.key];
    const id = `redaksi-${type}-${f.key}`;
    switch (f.kind) {
      case "text":
        return (
          <div key={f.key} className="space-y-1.5">
            <Label htmlFor={id}>
              {f.label}
              {f.required && <span className="text-destructive"> *</span>}
            </Label>
            <Input
              id={id}
              value={typeof val === "string" ? val : ""}
              onChange={(e) => setField(f.key, e.target.value)}
              placeholder={f.placeholder}
              required={f.required}
              disabled={pending}
              maxLength={f.maxLength}
            />
            {f.key === "imageUrl" ? (
              <div className="space-y-2 pt-1">
                <input
                  ref={coverFileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleCoverFileUpload}
                  aria-label="Upload gambar cover lokal"
                />

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleCopyPrompt}
                    disabled={pending}
                    className="gap-1.5 cursor-pointer font-mono text-xs"
                    title="Salin deskripsi prompt cover 16:9 untuk ditempel di Gemini Web"
                  >
                    {copiedPrompt ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copiedPrompt ? "Prompt Tersalin!" : "Salin Prompt Gemini"}
                  </Button>

                  <a
                    href="https://gemini.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      "inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-xs border-2 border-[var(--vt-edge-lo-2)] bg-[var(--vt-paper)] hover:bg-[var(--vt-edge-hi-2)] font-mono font-bold text-[var(--vt-ink)] transition-colors cursor-pointer",
                      pending && "pointer-events-none opacity-50"
                    )}
                    title="Buka Gemini di browser tab baru"
                  >
                    Buka Gemini <ExternalLink className="h-3 w-3" />
                  </a>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => coverFileInputRef.current?.click()}
                    disabled={uploadingCover || pending}
                    className="gap-1.5 cursor-pointer font-mono text-xs"
                    title="Unggah gambar yang diunduh dari Gemini Web atau komputer Anda"
                  >
                    {uploadingCover ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    {uploadingCover ? "Mengunggah..." : "Unggah Gambar"}
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={handleGenerateImage}
                    disabled={aiImageBusy || pending}
                    className="gap-1.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                    title="Coba buat langsung via Gemini API (memerlukan billing/kuota API)"
                  >
                    {aiImageBusy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    {aiImageUrl ? "Coba via API" : "Buat via API"}
                  </Button>
                </div>

                <p className="text-[11px] text-muted-foreground">
                  Tips: Jika kuota API habis (429), klik <strong>Salin Prompt Gemini</strong>, buat gambar di tab <strong>gemini.google.com</strong>, lalu klik <strong>Unggah Gambar</strong>.
                </p>

                {(aiImageUrl || (typeof val === "string" && val.trim().length > 0)) ? (
                  <div className="flex items-start gap-3 pt-1">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={aiImageUrl || String(val)}
                      alt="Pratinjau gambar cover"
                      className="h-24 w-42 border-2 border-[var(--vt-edge-lo-2)] object-cover rounded-xs"
                    />
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                        ✓ Gambar cover siap digunakan
                      </p>
                      <p className="max-w-xs text-[11px] text-muted-foreground break-all font-mono">
                        {aiImageUrl || String(val)}
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        );
      case "textarea":
        return (
          <div key={f.key} className="space-y-1.5">
            <Label htmlFor={id}>
              {f.label}
              {f.required && <span className="text-destructive"> *</span>}
            </Label>
            <Textarea
              id={id}
              value={typeof val === "string" ? val : ""}
              onChange={(e) => setField(f.key, e.target.value)}
              rows={3}
              required={f.required}
              disabled={pending}
              maxLength={f.maxLength}
            />
          </div>
        );
      case "editor":
        return (
          <ContentEditor
            key={f.key}
            id={id}
            label={f.label + (f.required ? " *" : "")}
            value={typeof val === "string" ? val : ""}
            onChange={(v) => setField(f.key, v)}
            rows={10}
            required={f.required}
          />
        );
      case "chips":
        return (
          <div key={f.key} className="space-y-1.5">
            <Label>{f.label}</Label>
            <ChipInput
              values={Array.isArray(val) ? (val as string[]) : []}
              onChange={(v) => setField(f.key, v)}
              disabled={pending}
              placeholder={f.hint}
            />
            {f.hint && <p className="text-[11px] text-muted-foreground">{f.hint}</p>}
          </div>
        );
      case "toggle":
        return (
          <div
            key={f.key}
            className="flex items-center justify-between gap-4 border-2 rounded-md p-3"
            style={{ borderColor: "var(--border)" }}
          >
            <span className="text-sm font-semibold">{f.label}</span>
            <Toggle
              checked={Boolean(val)}
              onChange={(next) => setField(f.key, next)}
              disabled={pending}
              ariaLabel={f.label}
            />
          </div>
        );
      case "number":
        return (
          <div key={f.key} className="space-y-1.5">
            <Label htmlFor={id}>
              {f.label}
              {f.required && <span className="text-destructive"> *</span>}
            </Label>
            <Input
              id={id}
              type="number"
              min={1}
              max={5}
              value={typeof val === "number" ? val : typeof val === "string" ? val : ""}
              onChange={(e) => setField(f.key, e.target.valueAsNumber)}
              required={f.required}
              disabled={pending}
            />
          </div>
        );
      case "datetime":
        return (
          <div key={f.key} className="space-y-1.5">
            <Label htmlFor={id}>{f.label}</Label>
            <Input
              id={id}
              type="datetime-local"
              value={typeof val === "string" ? val : ""}
              onChange={(e) => setField(f.key, e.target.value)}
              disabled={pending}
            />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Draf hasil otomasi yang menunggu review */}
      {stagedList.length > 0 && (
        <div className="space-y-2 border-2 border-dashed rounded-md p-3" style={{ borderColor: "var(--border)" }}>
          <h3 className="text-sm font-bold flex items-center gap-2">
            <Bot className="h-4 w-4 text-primary" />
            Draf hasil otomasi menunggu review ({stagedList.length})
          </h3>
          <p className="text-[11px] text-muted-foreground">
            Draf dibuat otomatis sesuai pengaturan Otomasi Redaksi, tetap perlu
            ditinjau &amp; disimpan agar tayang (niat publish sudah diterapkan).
          </p>
          <div className="space-y-1.5">
            {stagedList.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between gap-3 border border-border rounded p-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">
                    {AUTOMATION_SECTION_LABELS[s.type]?.label ?? s.type}: {s.topic}
                  </p>
                  <p className="text-[10px] font-mono text-muted-foreground">
                    {new Date(s.createdAt).toLocaleString("id-ID")}
                    {s.intendedPublished
                      ? s.intendedPublishAt
                        ? ` · terjadwal ${new Date(s.intendedPublishAt).toLocaleString("id-ID")}`
                        : " · langsung tayang saat disimpan"
                      : " · tersimpan sebagai draft"}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 text-[11px] gap-1"
                    onClick={() => handleLoadStaged(s)}
                    disabled={pending || drafting}
                  >
                    <UploadCloud className="h-3 w-3" /> Muat
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-7 text-[11px] gap-1 hover:text-destructive"
                    onClick={() => handleDiscardStaged(s.id)}
                    disabled={pending || drafting}
                  >
                    <Trash2 className="h-3 w-3" /> Buang
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pemilih jenis konten */}
      <div className="space-y-2">
        <Label>Jenis konten</Label>
        <div className="flex flex-wrap gap-2">
          {REDAKSI_TYPES.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => handleTypeChange(t.key)}
              className={cn(
                "px-3 py-1.5 rounded-xs text-xs font-mono font-bold border-2 transition-colors cursor-pointer",
                type === t.key
                  ? "bg-[var(--vt-blue)] text-white border-[var(--vt-blue)]"
                  : "text-[var(--vt-ink)] border-[var(--vt-edge-lo-2)] hover:bg-[var(--vt-edge-hi-2)]"
              )}
              aria-pressed={type === t.key}
            >
              {t.short}
            </button>
          ))}
        </div>
        {tdef && <p className="text-[11px] text-muted-foreground">{tdef.description}</p>}
      </div>

      {recoverableDraft && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-sky-500/40 bg-sky-500/10 p-3 text-xs">
          <div>
            <p className="font-semibold text-foreground">
              Draf auto-save lokal tersedia ({tdef?.label ?? type})
            </p>
            <p className="text-[11px] text-muted-foreground">
              Disimpan otomatis di browser pada{" "}
              {recoverableDraft.savedAt
                ? new Date(recoverableDraft.savedAt).toLocaleString("id-ID")
                : "sesi sebelumnya"}
              .
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setValues(recoverableDraft.values);
                setBrief(recoverableDraft.brief);
                setRecoverableDraft(null);
                toast.info("Draf auto-save dipulihkan.");
              }}
              className="h-8 text-xs"
            >
              Pulihkan Draf
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                try {
                  window.localStorage?.removeItem(autosaveKey);
                } catch { }
                setRecoverableDraft(null);
              }}
              className="h-8 text-xs text-muted-foreground hover:text-destructive"
            >
              Abaikan
            </Button>
          </div>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4">
        {/* Brief + bantuan AI */}
        <div className="space-y-1.5 border-2 rounded-md p-3" style={{ borderColor: "var(--border)" }}>
          <Label htmlFor="redaksi-brief" className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" /> Brief untuk AI (opsional)
          </Label>
          <Textarea
            id="redaksi-brief"
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
            rows={3}
            disabled={drafting || pending}
            placeholder="Contoh: elaborasi https://glossary.sigitadi.id/ atau tulis artikel tentang optimasi gambar di Next.js."
          />
          <div className="flex items-center gap-3 flex-wrap">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDraft}
              disabled={drafting || pending || cloudProvider === "off" || !cloudHasKey}
              className="h-8 gap-1.5"
            >
              {drafting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              Bantuan AI
            </Button>
            <span className="text-[11px] text-muted-foreground">
              {cloudProvider === "off"
                ? "Cloud AI OFF. Aktifkan di Kecerdasan & Bot -> Pengaturan Cloud AI."
                : !cloudHasKey
                  ? `Provider ${cloudProvider} dipilih, tetapi API Key belum diisi di Pengaturan Cloud AI.`
                  : `Provider: ${cloudProvider} · model: ${cloudModel}`}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAnalyzeSeo}
              disabled={seoBusy || pending}
              className="h-8 gap-1.5"
              title="Analisis SEO + saran keyword. Tidak memakai AI, jadi tetap jalan meski Cloud AI mati."
            >
              {seoBusy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <TrendingUp className="h-3.5 w-3.5" />
              )}
              Analisis SEO
            </Button>
          </div>
        </div>

        {fields.map(renderField)}

        {type !== "profile" && (
          <div className="space-y-3 border-2 rounded-md p-3" style={{ borderColor: "var(--border)" }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold">Versi English (Opsional / Dwibahasa)</p>
                <p className="text-[11px] text-muted-foreground">
                  Isi manual atau gunakan Auto Translate (ID ke EN) sebelum menyimpan.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleTranslateEn}
                disabled={translating || pending}
                className="h-8 text-xs gap-1.5"
              >
                {translating ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                {translating ? "Menerjemahkan..." : "Auto Translate (ID -> EN)"}
              </Button>
            </div>

            {type === "testimonial" ? (
              <div className="space-y-1.5">
                <Label htmlFor={`redaksi-${type}-clientRoleEn`}>Peran Klien (EN)</Label>
                <Input
                  id={`redaksi-${type}-clientRoleEn`}
                  value={typeof values.clientRoleEn === "string" ? values.clientRoleEn : ""}
                  onChange={(e) => setField("clientRoleEn", e.target.value)}
                  disabled={pending}
                  maxLength={100}
                />
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor={`redaksi-${type}-titleEn`}>Judul (EN)</Label>
                <Input
                  id={`redaksi-${type}-titleEn`}
                  value={typeof values.titleEn === "string" ? values.titleEn : ""}
                  onChange={(e) => setField("titleEn", e.target.value)}
                  disabled={pending}
                  maxLength={200}
                />
              </div>
            )}

            {(type === "article" || type === "project") && (
              <div className="space-y-1.5">
                <Label htmlFor={`redaksi-${type}-summaryEn`}>Ringkasan (EN)</Label>
                <Textarea
                  id={`redaksi-${type}-summaryEn`}
                  value={typeof values.summaryEn === "string" ? values.summaryEn : ""}
                  onChange={(e) => setField("summaryEn", e.target.value)}
                  rows={2}
                  disabled={pending}
                  maxLength={500}
                />
              </div>
            )}

            <ContentEditor
              id={`redaksi-${type}-${tdef?.bodyField ?? "content"}En`}
              label="Isi Lengkap (EN)"
              value={
                typeof values[`${tdef?.bodyField ?? "content"}En`] === "string"
                  ? String(values[`${tdef?.bodyField ?? "content"}En`])
                  : ""
              }
              onChange={(v) => setField(`${tdef?.bodyField ?? "content"}En`, v)}
              rows={6}
            />
          </div>
        )}

        {seoReport ? (
          <div
            className="space-y-1.5 border-2 rounded-md p-3"
            style={{ borderColor: "var(--border)" }}
          >
            {seoReport.usedFallback ? (
              <div className="space-y-1 rounded-md border border-amber-500 bg-amber-500/10 p-2">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Ini kerangka lokal, bukan hasil AI
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Provider AI tidak merespons, jadi yang dimuat hanyalah kerangka
                  berisi, bukan tulisan AI. Struktur SEO/GEO sudah disiapkan,
                  tetapi isi dan faktanya wajib Anda tulis sendiri.
                </p>
                {seoReport.providerError ? (
                  <p className="rounded border border-destructive/40 bg-destructive/5 p-2 font-mono text-[11px] break-words">
                    <span className="font-sans font-semibold">Alasan:</span>{" "}
                    {seoReport.providerError}
                  </p>
                ) : null}
              </div>
            ) : null}
            <p className="flex items-center gap-1.5 text-sm font-semibold">
              <Sparkles className="h-4 w-4 text-primary" />
              Sinkronisasi SEO + GEO draf AI
            </p>
            {/* Skor dihitung analyzer yang sama dengan tombol "Analisis SEO",
                jadi kedua angka ini boleh dibandingkan langsung. */}
            {typeof seoReport.score === "number" ? (
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" title="Sisa masalah teknis, bukan prediksi peringkat">
                  Skor {seoReport.score}/100
                </Badge>
                <Badge
                  variant="outline"
                  title="Kesiapan untuk mesin answer (ChatGPT, Gemini, Perplexity)"
                  className={seoReport.geoScore && seoReport.geoScore >= 80 ? "border-emerald-700 text-emerald-800 dark:text-emerald-300" : ""}
                >
                  GEO {seoReport.geoScore}/100
                </Badge>
              </div>
            ) : null}
            {seoReport.applied.length > 0 ? (
              <ul className="list-disc space-y-0.5 pl-5 text-[11px] text-emerald-700 dark:text-emerald-400">
                {seoReport.applied.map((fix) => (
                  <li key={fix}>{fix}</li>
                ))}
              </ul>
            ) : (
              <p className="text-[11px] text-muted-foreground">
                Tidak ada perbaikan otomatis yang perlu dijalankan pada draf ini.
              </p>
            )}
            {seoReport.remaining.length > 0 ? (
              <>
                <p className="text-[11px] font-semibold">Masih perlu tanganmu:</p>
                <ul className="list-disc space-y-0.5 pl-5 text-[11px] text-muted-foreground">
                  {seoReport.remaining.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </>
            ) : null}
            <p className="text-[10px] text-muted-foreground">
              Sisa masalah di atas adalah temuan Analisis SEO untuk draf ini, jadi
              angkanya sama dengan yang akan muncul saat kamu menekan tombol itu.
            </p>
          </div>
        ) : null}

        {seoAnalysis ? (
          <SeoAnalyzerPanel
            analysis={seoAnalysis}
            metaField={metaFieldFor(type)}
            onApplyTitle={(value) => {
              // Judul untuk testimoni adalah nama klien, untuk profil adalah
              // nama pemilik; menyalinnya ke `title` tidak mengubah apa pun.
              setField(tdef?.titleField ?? "title", value);
              toast.success("Judul diganti dengan saran.");
            }}
            onApplySlug={(value) => {
              setField("slug", value);
              toast.success("Slug diganti dengan saran.");
            }}
            onApplyMeta={(value) => {
              const key = metaFieldFor(type);
              if (!key) return;
              setField(key, value);
              toast.success("Deskripsi diganti dengan saran.");
            }}
          />
        ) : null}

        {error && <p className="text-xs text-destructive font-medium">{error}</p>}

        <div className="flex items-center gap-3">
          <Button type="submit" disabled={pending}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Simpan {tdef?.label ?? "Konten"}
          </Button>
          <span className="text-[11px] text-muted-foreground">
            Disimpan lewat action yang sama dengan halaman kelola (validasi
            penuh, slug unik, &amp; audit log berlaku).
          </span>
        </div>
      </form>
    </div>
  );
}





