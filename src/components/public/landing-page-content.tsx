"use client";

import Link from "next/link";
import { Award, Globe, Mail, MonitorSmartphone, Users } from "lucide-react";
import { useDocumentTitle, useTranslation } from "@/lib/i18n";
import { OSWindow } from "@/components/public/os/os-window";
import { DetailBackNav } from "@/components/public/detail-back-nav";
import { ServiceSummaryBox } from "@/components/public/service-summary-box";
import {
  agencyUrlForService,
  inviteLabelForService,
  LANDING_CONTACT_EMAIL,
  SERVICE_LINKS,
  type LandingPage,
} from "@/lib/landing-pages";

export function LandingPageContent({ page }: { page: LandingPage }) {
  const { language } = useTranslation();
  const isEn = language === "en";
  useDocumentTitle(page.metaTitle, page.metaTitleEn);
  const mailSubject = encodeURIComponent(
    isEn ? `Inquiry: ${page.serviceNameEn}` : `Pertanyaan: ${page.serviceName}`
  );
  const mailHref = `mailto:${LANDING_CONTACT_EMAIL}?subject=${mailSubject}`;
  const related = SERVICE_LINKS.filter((l) => l.href !== page.path);

  return (
    <div className="py-4 sm:py-8 md:py-14 relative overflow-hidden vt-crt-on">
      <div className="max-w-6xl mx-auto px-2 sm:px-6 space-y-4 sm:space-y-6">
        <DetailBackNav isEn={isEn} backHref="/#layanan" backLabel={isEn ? "Back to All Services" : "Kembali ke Semua Layanan"} backLabelMedium={isEn ? "All Services" : "Semua Layanan"} backLabelShort={isEn ? "Services" : "Layanan"} />
        <OSWindow
          id={page.slug}
          title={`SigitOS_Explorer :: https://sigitadi.id${page.path}`}
          icon={<Globe className="h-4 w-4 text-amber-300" />}
          statusText={isEn ? page.h1En : page.h1Id}
        >
          <div className="space-y-8">
            <nav aria-label="Breadcrumb" className="text-[11px] font-mono text-muted-foreground">
              <Link href="/" className="hover:underline font-bold inline-flex items-center min-h-[44px] sm:min-h-0">{isEn ? "Home" : "Beranda"}</Link>
              {" / "}
              <Link href="/#layanan" className="hover:underline font-bold inline-flex items-center min-h-[44px] sm:min-h-0">{isEn ? "Services" : "Layanan"}</Link>
              {" / "}
              <span aria-current="page">{isEn ? page.serviceNameEn : page.serviceName}</span>
            </nav>
            <section className="space-y-3">
              <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-primary">
                {isEn ? page.eyebrowEn : page.eyebrowId}
              </p>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold font-display tracking-tight text-[var(--vt-ink)] leading-tight break-words">
                {isEn ? page.h1En : page.h1Id}
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground max-w-3xl">
                {isEn ? page.introEn : page.introId}
              </p>
              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 pt-1">
                <a href={mailHref} className="vt-btn vt-btn-chrome w-full sm:w-auto px-4 py-2.5 min-h-[44px] text-sm font-bold inline-flex items-center justify-center gap-1.5 break-all">
                  <Mail className="h-4 w-4" />
                  {isEn ? `Email ${LANDING_CONTACT_EMAIL}` : `Email ${LANDING_CONTACT_EMAIL}`}
                </a>
                <a href={agencyUrlForService(page.agencySlug ?? page.slug)} target="_blank" rel="noopener noreferrer" className="vt-btn vt-btn-pink w-full sm:w-auto px-4 py-2.5 min-h-[44px] text-sm font-bold inline-flex items-center justify-center gap-1.5 order-first">
                  <Globe className="h-4 w-4" />
                  {inviteLabelForService(page.slug, isEn)}
                </a>
              </div>
            </section>

            {page.summary && <ServiceSummaryBox summary={page.summary} isEn={isEn} />}

            <section className="space-y-3">
              <h2 className="text-lg font-bold font-heading text-[var(--vt-ink)]">
                {isEn ? page.topicsHeadingEn : page.topicsHeadingId}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {page.topics.map((topic) => (
                  <article key={topic.titleId} className="p-4 vt-card-inset bg-[var(--vt-chrome)] border border-[var(--vt-edge-lo)] rounded-2xs space-y-1.5">
                    <h3 className="text-sm font-bold text-[var(--vt-ink)] leading-snug">{isEn ? topic.titleEn : topic.titleId}</h3>
                    <p className="text-xs leading-relaxed text-muted-foreground">{isEn ? topic.descEn : topic.descId}</p>
                  </article>
                ))}
              </div>
            </section>

            {[page.contextualLink, ...(page.contextualLinks ?? [])]
              .filter((link) => link !== undefined)
              .map((link) => (
                <p key={link.href} className="text-sm leading-relaxed text-muted-foreground max-w-3xl">
                  {isEn ? link.beforeEn : link.beforeId}
                  <Link href={link.href} className="font-bold text-primary underline decoration-2 underline-offset-4 hover:brightness-125">
                    {isEn ? link.anchorEn : link.anchorId}
                  </Link>
                  {isEn ? link.afterEn : link.afterId}
                </p>
              ))}

            <section className="space-y-3">
              <h2 className="text-lg font-bold font-heading text-[var(--vt-ink)] flex items-center gap-2">
                <Award className="h-5 w-5 text-primary" />
                {isEn ? page.proofHeadingEn : page.proofHeadingId}
              </h2>
              <ul className="space-y-2">
                {page.proof.map((proof) => (
                  <li key={proof.titleId} className="p-3 border border-border rounded bg-muted/30 space-y-0.5">
                    <p className="text-sm font-bold text-[var(--vt-ink)] leading-snug">{isEn ? proof.titleEn : proof.titleId}</p>
                    <p className="text-xs font-mono text-muted-foreground">
                      {proof.issuer} · {isEn ? proof.detailEn : proof.detailId}
                    </p>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-muted-foreground">
                <Link href={page.proofLinkHref} className="font-bold text-primary hover:underline inline-flex items-center min-h-[44px] sm:min-h-0 break-words">
                  {isEn ? page.proofLinkEn : page.proofLinkId}
                </Link>
              </p>
            </section>

            {page.process && page.process.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-lg font-bold font-heading text-[var(--vt-ink)]">
                  {isEn ? "How It Works" : "Cara Kerjanya"}
                </h2>
                <ol className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {page.process.map((step) => (
                    <li key={step.titleId} className="p-4 border border-border rounded bg-muted/30 space-y-1.5">
                      <h3 className="text-sm font-bold text-[var(--vt-ink)]">{isEn ? step.titleEn : step.titleId}</h3>
                      <p className="text-xs leading-relaxed text-muted-foreground">{isEn ? step.descEn : step.descId}</p>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-4 border border-border rounded bg-muted/30 space-y-1.5">
                <h2 className="text-sm font-bold text-[var(--vt-ink)] flex items-center gap-2">
                  <MonitorSmartphone className="h-4 w-4 text-primary" />
                  {isEn ? "Format" : "Format"}
                </h2>
                <p className="text-xs leading-relaxed text-muted-foreground">{isEn ? page.formatEn : page.formatId}</p>
              </div>
              <div className="p-4 border border-border rounded bg-muted/30 space-y-1.5">
                <h2 className="text-sm font-bold text-[var(--vt-ink)] flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" />
                  {isEn ? "Who It Is For" : "Untuk Siapa"}
                </h2>
                <p className="text-xs leading-relaxed text-muted-foreground">{isEn ? page.audienceEn : page.audienceId}</p>
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold font-heading text-[var(--vt-ink)]">
                {isEn ? "Frequently Asked Questions" : "Pertanyaan Umum"}
              </h2>
              <div className="space-y-2">
                {page.faq.map((faq) => (
                  <details key={faq.questionId} className="p-3 border border-border rounded bg-muted/30">
                    <summary className="text-sm font-bold text-[var(--vt-ink)] cursor-pointer min-h-[44px] flex items-center break-words">
                      {isEn ? faq.questionEn : faq.questionId}
                    </summary>
                    <p className="text-xs leading-relaxed text-muted-foreground pt-2">
                      {isEn ? faq.answerEn : faq.answerId}
                    </p>
                  </details>
                ))}
              </div>
            </section>

            {page.related && page.related.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-lg font-bold font-heading text-[var(--vt-ink)]">
                  {isEn ? "Proof & Further Reading" : "Bukti & Bacaan Terkait"}
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {page.related.map((rel) => (
                    <li key={rel.href}>
                      <Link href={rel.href} className="block p-3 border border-border rounded bg-muted/30 hover:border-primary space-y-0.5">
                        <span className="text-sm font-bold text-primary hover:underline">{isEn ? rel.labelEn : rel.labelId}</span>
                        <span className="block text-xs leading-relaxed text-muted-foreground">{isEn ? rel.descEn : rel.descId}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="space-y-2">
              <h2 className="text-base font-bold font-heading text-[var(--vt-ink)]">
                {isEn ? "Other Services" : "Layanan Lainnya"}
              </h2>
              <ul className="flex flex-wrap gap-2">
                {related.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="vt-btn vt-btn-chrome px-3 py-2 min-h-[44px] text-xs font-bold inline-flex items-center justify-center text-center">
                      {isEn ? link.labelEn : link.labelId}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <section className="p-4 vt-card-inset bg-[var(--vt-chrome)] border border-[var(--vt-edge-lo)] rounded-2xs space-y-2">
              <h2 className="text-base font-bold font-heading text-[var(--vt-ink)]">
                {isEn ? page.ctaHeadingEn : page.ctaHeadingId}
              </h2>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {isEn
                  ? `Fees depend on scope — email ${LANDING_CONTACT_EMAIL} for a quote, or use the contact form on the homepage.`
                  : `Biaya menyesuaikan ruang lingkup — kirim email ke ${LANDING_CONTACT_EMAIL} untuk penawaran, atau pakai formulir kontak di beranda.`}
              </p>
              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2">
                <a href={mailHref} className="vt-btn vt-btn-chrome w-full sm:w-auto px-4 py-2.5 min-h-[44px] text-sm font-bold inline-flex items-center justify-center gap-1.5 break-all">
                  <Mail className="h-4 w-4" />
                  {LANDING_CONTACT_EMAIL}
                </a>
                <a href={agencyUrlForService(page.agencySlug ?? page.slug)} target="_blank" rel="noopener noreferrer" className="vt-btn vt-btn-pink w-full sm:w-auto px-4 py-2.5 min-h-[44px] text-sm font-bold inline-flex items-center justify-center gap-1.5 order-first">
                  <Globe className="h-4 w-4" />
                  {inviteLabelForService(page.slug, isEn)}
                </a>
                <Link href="/" className="vt-btn vt-btn-chrome w-full sm:w-auto px-4 py-2.5 min-h-[44px] text-sm font-bold inline-flex items-center justify-center gap-1.5">
                  {isEn ? "Back to Profile" : "Kembali ke Profil"}
                </Link>
              </div>
            </section>
          </div>
        </OSWindow>
      </div>
    </div>
  );
}
