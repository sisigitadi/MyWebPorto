"use client";

import type { ArticleSummary } from "@/lib/article-summary";

/**
 * Kotak "Ringkasnya" di kepala artikel, menggantikan paragraf summary
 * lama untuk artikel yang datanya terisi (summary tetap dipakai meta
 * dan share, jadi tidak ada duplikasi di halaman). Artikel tanpa data
 * ringkasan tetap menampilkan summary apa adanya.
 */
export function ArticleSummaryBox({
  summary,
  isEn,
}: {
  summary: ArticleSummary;
  isEn: boolean;
}) {
  const points = isEn ? summary.pointsEn : summary.pointsId;
  return (
    <section
      aria-label={isEn ? "Article summary" : "Ringkasan artikel"}
      className="p-4 vt-card-inset bg-[var(--vt-chrome)] border border-[var(--vt-edge-lo)] rounded-2xs space-y-2"
    >
      <h2 className="text-sm font-bold font-heading text-[var(--vt-ink)]">
        {isEn ? "In short" : "Ringkasnya"}
      </h2>
      <p className="text-xs sm:text-sm leading-relaxed text-[var(--vt-ink)]">
        {isEn ? summary.answerEn : summary.answerId}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-[9rem_1fr] gap-0.5 sm:gap-3">
        <h3 className="text-xs font-bold text-[var(--vt-ink)]">
          {isEn ? "Key points" : "Poin kunci"}
        </h3>
        <ul className="list-disc pl-4 space-y-1 text-xs leading-relaxed text-muted-foreground">
          {points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-[9rem_1fr] gap-0.5 sm:gap-3">
        <h3 className="text-xs font-bold text-[var(--vt-ink)]">
          {isEn ? "Who it's for" : "Buat siapa"}
        </h3>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {isEn ? summary.audienceEn : summary.audienceId}
        </p>
      </div>
    </section>
  );
}
