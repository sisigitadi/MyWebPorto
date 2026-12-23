"use client";

import type { ProjectSummary } from "@/lib/project-summary";

/**
 * Kotak ringkasan proyek di bawah intro/CTA: Tentang, Tujuan, Tools,
 * Peran saya (3 poin), Hasil terbukti. Tools diambil dari techStack
 * proyek yang sama dengan kartu katalog dan baris tech stack detail.
 */
export function ProjectSummaryBox({
  summary,
  techStack,
  isEn,
}: {
  summary: ProjectSummary;
  techStack: string[];
  isEn: boolean;
}) {
  const rows: Array<[string, string]> = isEn
    ? [
        ["About", summary.aboutEn],
        ["Goal", summary.goalEn],
      ]
    : [
        ["Tentang", summary.aboutId],
        ["Tujuan", summary.goalId],
      ];
  const role = isEn ? summary.roleEn : summary.roleId;
  return (
    <section
      aria-label={isEn ? "Project summary" : "Ringkasan proyek"}
      className="p-4 vt-card-inset bg-[var(--vt-chrome)] border border-[var(--vt-edge-lo)] rounded-2xs space-y-2"
    >
      <h2 className="text-sm font-bold font-heading text-[var(--vt-ink)]">
        {isEn ? "Project Summary" : "Ringkasan Proyek"}
      </h2>
      <dl className="space-y-1.5">
        {rows.map(([label, text]) => (
          <div key={label} className="grid grid-cols-1 sm:grid-cols-[9rem_1fr] gap-0.5 sm:gap-3">
            <dt className="text-xs font-bold text-[var(--vt-ink)]">{label}</dt>
            <dd className="text-xs leading-relaxed text-muted-foreground">{text}</dd>
          </div>
        ))}
        <div className="grid grid-cols-1 sm:grid-cols-[9rem_1fr] gap-0.5 sm:gap-3">
          <dt className="text-xs font-bold text-[var(--vt-ink)]">Tools</dt>
          <dd className="flex flex-wrap gap-1.5">
            {(techStack || []).map((tech) => (
              <span
                key={tech}
                className="text-[11px] font-mono px-2 py-0.5 rounded bg-background border border-border text-foreground"
              >
                {tech}
              </span>
            ))}
          </dd>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-[9rem_1fr] gap-0.5 sm:gap-3">
          <dt className="text-xs font-bold text-[var(--vt-ink)]">{isEn ? "My role" : "Peran saya"}</dt>
          <dd className="text-xs leading-relaxed text-muted-foreground">
            <ul className="list-disc pl-4 space-y-1">
              {role.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </dd>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-[9rem_1fr] gap-0.5 sm:gap-3">
          <dt className="text-xs font-bold text-[var(--vt-ink)]">
            {isEn ? "Proven result" : "Hasil terbukti"}
          </dt>
          <dd className="text-xs leading-relaxed text-muted-foreground">
            {isEn ? summary.resultEn : summary.resultId}
          </dd>
        </div>
      </dl>
    </section>
  );
}
