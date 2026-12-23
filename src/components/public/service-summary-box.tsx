"use client";

import type { ServiceSummary } from "@/lib/service-summary";

/** Kotak ringkasan layanan di bawah intro: lima baris tetap ID/EN. */
export function ServiceSummaryBox({ summary, isEn }: { summary: ServiceSummary; isEn: boolean }) {
  const rows: Array<[string, string]> = isEn
    ? [
        ["Problem", summary.problemEn],
        ["What you receive", summary.deliverableEn],
        ["Short process", summary.processEn],
        ["Proof", summary.proofEn],
        ["Limits", summary.limitsEn],
      ]
    : [
        ["Masalah", summary.problemId],
        ["Yang Anda terima", summary.deliverableId],
        ["Proses singkat", summary.processId],
        ["Bukti", summary.proofId],
        ["Batasan", summary.limitsId],
      ];
  return (
    <section
      aria-label={isEn ? "Service summary" : "Ringkasan layanan"}
      className="p-4 vt-card-inset bg-[var(--vt-chrome)] border border-[var(--vt-edge-lo)] rounded-2xs space-y-2"
    >
      <h2 className="text-sm font-bold font-heading text-[var(--vt-ink)]">
        {isEn ? "Service Summary" : "Ringkasan Layanan"}
      </h2>
      <dl className="space-y-1.5">
        {rows.map(([label, text]) => (
          <div key={label} className="grid grid-cols-1 sm:grid-cols-[9rem_1fr] gap-0.5 sm:gap-3">
            <dt className="text-xs font-bold text-[var(--vt-ink)]">{label}</dt>
            <dd className="text-xs leading-relaxed text-muted-foreground">{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
