"use client";

import { useState, useTransition } from "react";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Loader2,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  analyzeContentSeoAction,
  draftContentWithAIAction,
} from "@/lib/actions";
import { buildCoverImagePrompt } from "@/lib/cover-prompt";
import type { SeoAnalysis } from "@/lib/seo-keywords";
import type { DraftSeoReport } from "@/lib/seo-remediate";
import { SeoAnalyzerPanel } from "@/components/admin/seo-analyzer-panel";

export interface ContentAIDraftPayload {
  title?: string;
  slug?: string;
  summary?: string;
  body?: string;
  items?: string[];
}

interface ContentAIToolbarProps {
  type: "project" | "article";
  title: string;
  slug: string;
  summary: string;
  body: string;
  onApplyDraft: (draft: ContentAIDraftPayload) => void;
  onApplyTitle: (title: string) => void;
  onApplySlug: (slug: string) => void;
  onApplySummary: (summary: string) => void;
}

/**
 * Toolbar AI & SEO+GEO terpadu untuk modal Tambah/Sunting Proyek & Artikel.
 * Memakai server action yang sama dengan Redaksi (`draftContentWithAIAction`
 * dan `analyzeContentSeoAction`) agar tidak ada aturan ganda.
 */
export function ContentAIToolbar({
  type,
  title,
  slug,
  summary,
  body,
  onApplyDraft,
  onApplyTitle,
  onApplySlug,
  onApplySummary,
}: ContentAIToolbarProps) {
  const [openAi, setOpenAi] = useState(false);
  const [brief, setBrief] = useState("");
  const [drafting, startDrafting] = useTransition();
  const [seoBusy, setSeoBusy] = useState(false);
  const [seoReport, setSeoReport] = useState<DraftSeoReport | null>(null);
  const [seoAnalysis, setSeoAnalysis] = useState<SeoAnalysis | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const handleDraft = () => {
    const cleanBrief = brief.trim();
    if (cleanBrief.length < 4) {
      toast.error("Tulis topik, poin utama, atau URL referensi minimal 4 karakter.");
      return;
    }
    startDrafting(async () => {
      const res = await draftContentWithAIAction(type, cleanBrief, "id");
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      const raw = res.draft as Record<string, unknown>;
      const bodyKey = type === "project" ? "description" : "content";
      const listKey = type === "project" ? "techStacks" : "tags";

      onApplyDraft({
        title: typeof raw.title === "string" ? raw.title : undefined,
        slug: typeof raw.slug === "string" ? raw.slug : undefined,
        summary: typeof raw.summary === "string" ? raw.summary : undefined,
        body: typeof raw[bodyKey] === "string" ? (raw[bodyKey] as string) : undefined,
        items: Array.isArray(raw[listKey]) ? (raw[listKey] as string[]) : undefined,
      });

      setSeoReport(res.seoReport);
      setSeoAnalysis(null);

      if (res.seoReport.usedFallback) {
        toast.error(
          `Provider AI gagal: ${res.seoReport.providerError ?? "tidak merespons"}. Dimuat kerangka lokal sebagai dasar penulisan.`
        );
      } else {
        toast.success("Draf AI berhasil dibuat dan disinkronkan dengan aturan SEO+GEO.");
      }
    });
  };

  const handleAnalyzeSeo = () => {
    setSeoBusy(true);
    void (async () => {
      try {
        const res = await analyzeContentSeoAction({
          type,
          title,
          slug,
          meta: summary,
          content: body,
        });
        if (!res.ok) {
          toast.error(res.error);
          return;
        }
        setSeoAnalysis(res.analysis);
      } finally {
        setSeoBusy(false);
      }
    })();
  };

  const handleCopyCoverPrompt = async () => {
    try {
      const prompt = buildCoverImagePrompt({
        title,
        description: summary,
        body,
        contentType: type,
      });
      await navigator.clipboard.writeText(prompt);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 3000);
      toast.success("Prompt cover 16:9 disalin ke clipboard.");
    } catch {
      toast.error("Gagal menyalin prompt. Izinkan akses clipboard di browser.");
    }
  };

  return (
    <div className="space-y-3 rounded-md border border-border/80 bg-muted/20 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={openAi ? "secondary" : "outline"}
            size="sm"
            onClick={() => setOpenAi((prev) => !prev)}
            className="h-8 text-xs gap-1.5"
          >
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>Bantuan AI (Tulis / Elaborasi URL)</span>
            {openAi ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAnalyzeSeo}
            disabled={seoBusy}
            className="h-8 text-xs gap-1.5"
          >
            {seoBusy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <TrendingUp className="h-3.5 w-3.5" />
            )}
            <span>Analisis SEO + GEO</span>
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleCopyCoverPrompt}
            className="h-8 text-xs gap-1.5"
          >
            {copiedPrompt ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copiedPrompt ? "Prompt Disalin" : "Prompt Cover"}</span>
          </Button>
        </div>
      </div>

      {openAi && (
        <div className="space-y-2 border-t border-border/60 pt-2.5">
          <Textarea
            rows={3}
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
            disabled={drafting}
            placeholder={
              type === "project"
                ? "Contoh: elaborasi https://glossary.sigitadi.id/ menjadi studi kasus proyek lengkap sesuai SEO+GEO"
                : "Contoh: elaborasi https://glossary.sigitadi.id/ atau tulis panduan praktis Next.js App Router"
            }
            className="text-xs bg-background"
          />
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <p className="text-[11px] text-muted-foreground">
              Anda dapat menyertakan URL publik di brief agar AI membaca konteks halaman langsung.
            </p>
            <Button
              type="button"
              size="sm"
              onClick={handleDraft}
              disabled={drafting || brief.trim().length < 4}
              className="h-8 text-xs gap-1.5"
            >
              {drafting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              <span>{drafting ? "Menyusun Draf..." : "Buat Draf AI"}</span>
            </Button>
          </div>
        </div>
      )}

      {seoReport && (
        <div className="space-y-1.5 rounded-md border border-border bg-background p-2.5 text-xs">
          {seoReport.usedFallback && (
            <div className="space-y-1 rounded border border-amber-500/60 bg-amber-500/10 p-2">
              <p className="flex items-center gap-1.5 font-semibold text-amber-700 dark:text-amber-400">
                <AlertTriangle className="h-3.5 w-3.5" />
                Menggunakan kerangka lokal (bukan hasil AI)
              </p>
              {seoReport.providerError && (
                <p className="font-mono text-[11px] text-muted-foreground break-words">
                  Alasan: {seoReport.providerError}
                </p>
              )}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold">Hasil Sinkronisasi SEO+GEO:</span>
            {typeof seoReport.score === "number" && (
              <Badge variant="outline">Skor {seoReport.score}/100</Badge>
            )}
            {typeof seoReport.geoScore === "number" && (
              <Badge variant="outline">GEO {seoReport.geoScore}/100</Badge>
            )}
          </div>
          {seoReport.remaining.length > 0 && (
            <ul className="list-disc pl-5 text-[11px] text-muted-foreground space-y-0.5">
              {seoReport.remaining.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {seoAnalysis && (
        <div className="bg-background rounded-md">
          <SeoAnalyzerPanel
            analysis={seoAnalysis}
            metaField="summary"
            onApplyTitle={onApplyTitle}
            onApplySlug={onApplySlug}
            onApplyMeta={onApplySummary}
          />
        </div>
      )}
    </div>
  );
}
