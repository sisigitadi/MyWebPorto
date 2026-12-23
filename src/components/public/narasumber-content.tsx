"use client";

import Link from "next/link";
import { Award, Globe, Mail, Mic, MonitorSmartphone, Users } from "lucide-react";
import { useDocumentTitle, useTranslation } from "@/lib/i18n";
import { OSWindow } from "@/components/public/os/os-window";
import { DetailBackNav } from "@/components/public/detail-back-nav";
import { SERVICE_LINKS } from "@/lib/landing-pages";
import { ServiceSummaryBox } from "@/components/public/service-summary-box";
import { SERVICE_SUMMARIES } from "@/lib/service-summary";
import {
  NARASUMBER_AGENCY_URL,
  NARASUMBER_ANSWER_EN,
  NARASUMBER_ANSWER_ID,
  NARASUMBER_PROCESS,
  NARASUMBER_CONTEXTUAL_LINK,
  NARASUMBER_RELATED,
  NARASUMBER_FAQ,
  NARASUMBER_PROOF,
  NARASUMBER_TOPICS,
  NARASUMBER_EMAIL,
} from "@/lib/narasumber-content";

export function NarasumberContent() {
  const { language } = useTranslation();
  useDocumentTitle("Narasumber AI & Cybersecurity Jakarta", "AI & Cybersecurity Speaker in Jakarta");
  const isEn = language === "en";
  const mailHref = `mailto:${NARASUMBER_EMAIL}?subject=${encodeURIComponent(
    isEn ? "Speaker invitation inquiry" : "Pertanyaan undangan narasumber"
  )}`;

  return (
    <div className="py-4 sm:py-8 md:py-14 relative overflow-hidden vt-crt-on">
      <div className="max-w-6xl mx-auto px-2 sm:px-6 space-y-4 sm:space-y-6">
        <DetailBackNav isEn={isEn} backHref="/#layanan" backLabel={isEn ? "Back to All Services" : "Kembali ke Semua Layanan"} backLabelMedium={isEn ? "All Services" : "Semua Layanan"} backLabelShort={isEn ? "Services" : "Layanan"} />
        <OSWindow
          id="narasumber"
          title="SigitOS_Explorer :: https://sigitadi.id/narasumber"
          icon={<Mic className="h-4 w-4 text-amber-300" />}
          statusText={
            isEn
              ? "Speaker profile: AI & cybersecurity | Onsite Jakarta/Tangerang, online via Zoom"
              : "Profil narasumber: AI & cybersecurity | Onsite Jakarta/Tangerang, online via Zoom"
          }
        >
          <div className="space-y-8">
            <nav aria-label="Breadcrumb" className="text-[11px] font-mono text-muted-foreground">
              <Link href="/" className="hover:underline font-bold inline-flex items-center min-h-[44px] sm:min-h-0">{isEn ? "Home" : "Beranda"}</Link>
              {" / "}
              <Link href="/#layanan" className="hover:underline font-bold inline-flex items-center min-h-[44px] sm:min-h-0">{isEn ? "Services" : "Layanan"}</Link>
              {" / "}
              <span aria-current="page">{isEn ? "AI & Cybersecurity Speaker" : "Narasumber AI & Cybersecurity"}</span>
            </nav>
            {/* Pembuka */}
            <section className="space-y-3">
              <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-primary">
                {isEn ? "Speaker // AI & Cybersecurity" : "Narasumber // AI & Cybersecurity"}
              </p>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold font-display tracking-tight break-words text-[var(--vt-ink)] leading-tight">
                {isEn
                  ? "AI & Cybersecurity Speaker in Jakarta, Indonesia"
                  : "Narasumber AI & Cybersecurity di Jakarta, Indonesia"}
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground max-w-3xl">
                {isEn ? NARASUMBER_ANSWER_EN : NARASUMBER_ANSWER_ID}
              </p>
              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 pt-1">
                <a
                  href={mailHref}
                  className="vt-btn vt-btn-chrome w-full sm:w-auto px-4 py-2.5 min-h-[44px] text-sm font-bold inline-flex items-center justify-center gap-1.5 break-all"
                >
                  <Mail className="h-4 w-4" />
                  {isEn ? `Email ${NARASUMBER_EMAIL}` : `Email ${NARASUMBER_EMAIL}`}
                </a>
                <a
                  href={NARASUMBER_AGENCY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="vt-btn vt-btn-pink w-full sm:w-auto px-4 py-2.5 min-h-[44px] text-sm font-bold inline-flex items-center justify-center gap-1.5 order-first"
                >
                  <Globe className="h-4 w-4" />
                  {isEn ? "Invite as Speaker" : "Undang sebagai Narasumber"}
                </a>
              </div>
            </section>

            <ServiceSummaryBox summary={SERVICE_SUMMARIES.narasumber} isEn={isEn} />

            {/* Topik */}
            <section className="space-y-3">
              <h2 className="text-lg font-bold font-heading text-[var(--vt-ink)]">
                {isEn ? "Topics Offered" : "Topik yang Dibawakan"}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {NARASUMBER_TOPICS.map((topic) => (
                  <article
                    key={topic.titleId}
                    className="p-4 vt-card-inset bg-[var(--vt-chrome)] border border-[var(--vt-edge-lo)] rounded-2xs space-y-1.5"
                  >
                    <h3 className="text-sm font-bold text-[var(--vt-ink)] leading-snug">
                      {isEn ? topic.titleEn : topic.titleId}
                    </h3>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {isEn ? topic.descEn : topic.descId}
                    </p>
                  </article>
                ))}
              </div>
            </section>

            {/* Bukti */}
            <section className="space-y-3">
              <h2 className="text-lg font-bold font-heading text-[var(--vt-ink)] flex items-center gap-2">
                <Award className="h-5 w-5 text-primary" />
                {isEn ? "Verified Speaking Record" : "Rekam Jejak Narasumber Terverifikasi"}
              </h2>
              <ul className="space-y-2">
                {NARASUMBER_PROOF.map((proof) => (
                  <li
                    key={proof.titleId}
                    className="p-3 border border-border rounded bg-muted/30 space-y-0.5"
                  >
                    <p className="text-sm font-bold text-[var(--vt-ink)] leading-snug">
                      {isEn ? proof.titleEn : proof.titleId}
                    </p>
                    <p className="text-xs font-mono text-muted-foreground">
                      {proof.issuer} · {isEn ? proof.detailEn : proof.detailId}
                    </p>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-muted-foreground">
                {isEn ? "Full credential list: " : "Daftar kredensial lengkap: "}
                <Link href="/sertifikat" className="font-bold text-primary hover:underline inline-flex items-center min-h-[44px] sm:min-h-0">
                  {isEn ? "Certificates & Credentials" : "Sertifikat & Kredensial"}
                </Link>
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground max-w-3xl">
                {isEn ? NARASUMBER_CONTEXTUAL_LINK.beforeEn : NARASUMBER_CONTEXTUAL_LINK.beforeId}
                <Link href={NARASUMBER_CONTEXTUAL_LINK.href} className="font-bold text-primary underline decoration-2 underline-offset-4 hover:brightness-125">
                  {isEn ? NARASUMBER_CONTEXTUAL_LINK.anchorEn : NARASUMBER_CONTEXTUAL_LINK.anchorId}
                </Link>
                {isEn ? NARASUMBER_CONTEXTUAL_LINK.afterEn : NARASUMBER_CONTEXTUAL_LINK.afterId}
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold font-heading text-[var(--vt-ink)]">
                {isEn ? "How Booking Works" : "Cara Mengundang"}
              </h2>
              <ol className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {NARASUMBER_PROCESS.map((step) => (
                  <li key={step.titleId} className="p-4 border border-border rounded bg-muted/30 space-y-1.5">
                    <h3 className="text-sm font-bold text-[var(--vt-ink)]">{isEn ? step.titleEn : step.titleId}</h3>
                    <p className="text-xs leading-relaxed text-muted-foreground">{isEn ? step.descEn : step.descId}</p>
                  </li>
                ))}
              </ol>
            </section>

            {/* Format & audiens */}
            <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-4 border border-border rounded bg-muted/30 space-y-1.5">
                <h2 className="text-sm font-bold text-[var(--vt-ink)] flex items-center gap-2">
                  <MonitorSmartphone className="h-4 w-4 text-primary" />
                  {isEn ? "Format" : "Format"}
                </h2>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {isEn
                    ? "Onsite in Jakarta and Tangerang, or online via Zoom for other cities. Sessions can run as a seminar, workshop, or multi-day technical guidance (bimtek)."
                    : "Onsite di Jakarta dan Tangerang, atau online via Zoom untuk kota lain. Sesi bisa berbentuk seminar, workshop, atau bimtek beberapa hari."}
                </p>
              </div>
              <div className="p-4 border border-border rounded bg-muted/30 space-y-1.5">
                <h2 className="text-sm font-bold text-[var(--vt-ink)] flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" />
                  {isEn ? "Audience" : "Audiens"}
                </h2>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {isEn
                    ? "Employees who need AI and security awareness, students, and IT teams. Material is adjusted to the audience level — plain language first, technical depth when needed."
                    : "Karyawan yang butuh kesadaran AI dan keamanan, mahasiswa, dan tim IT. Materi disesuaikan level audiens — bahasa sederhana dulu, kedalaman teknis bila dibutuhkan."}
                </p>
              </div>
            </section>

            {/* FAQ */}
            <section className="space-y-3">
              <h2 className="text-lg font-bold font-heading text-[var(--vt-ink)]">
                {isEn ? "Frequently Asked Questions" : "Pertanyaan Umum"}
              </h2>
              <div className="space-y-2">
                {NARASUMBER_FAQ.map((faq) => (
                  <details
                    key={faq.questionId}
                    className="p-3 border border-border rounded bg-muted/30"
                  >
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

            <section className="space-y-3">
              <h2 className="text-lg font-bold font-heading text-[var(--vt-ink)]">
                {isEn ? "Proof & Further Reading" : "Bukti & Bacaan Terkait"}
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {NARASUMBER_RELATED.map((rel) => (
                  <li key={rel.href}>
                    <Link href={rel.href} className="block p-3 border border-border rounded bg-muted/30 hover:border-primary space-y-0.5">
                      <span className="text-sm font-bold text-primary hover:underline">{isEn ? rel.labelEn : rel.labelId}</span>
                      <span className="block text-xs leading-relaxed text-muted-foreground">{isEn ? rel.descEn : rel.descId}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            {/* Layanan lain */}
            <section className="space-y-2">
              <h2 className="text-base font-bold font-heading text-[var(--vt-ink)]">
                {isEn ? "Other Services" : "Layanan Lainnya"}
              </h2>
              <ul className="flex flex-wrap gap-2">
                {SERVICE_LINKS.filter((l) => l.href !== "/narasumber").map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="vt-btn vt-btn-chrome px-3 py-2 min-h-[44px] text-xs font-bold inline-flex items-center justify-center text-center">
                      {isEn ? link.labelEn : link.labelId}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            {/* CTA penutup */}
            <section className="p-4 vt-card-inset bg-[var(--vt-chrome)] border border-[var(--vt-edge-lo)] rounded-2xs space-y-2">
              <h2 className="text-base font-bold font-heading text-[var(--vt-ink)]">
                {isEn ? "Invite Me to Speak" : "Undang Saya sebagai Narasumber"}
              </h2>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {isEn
                  ? "Fees depend on topic, duration, and format — contact for a quote. Mention the topic, date, format, and expected audience size."
                  : "Biaya menyesuaikan topik, durasi, dan format — hubungi untuk penawaran. Sebutkan topik, tanggal, format, dan perkiraan jumlah peserta."}
              </p>
              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2">
                <a
                  href={mailHref}
                  className="vt-btn vt-btn-chrome w-full sm:w-auto px-4 py-2.5 min-h-[44px] text-sm font-bold inline-flex items-center justify-center gap-1.5 break-all"
                >
                  <Mail className="h-4 w-4" />
                  {NARASUMBER_EMAIL}
                </a>
                <a
                  href={NARASUMBER_AGENCY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="vt-btn vt-btn-pink w-full sm:w-auto px-4 py-2.5 min-h-[44px] text-sm font-bold inline-flex items-center justify-center gap-1.5 order-first"
                >
                  <Globe className="h-4 w-4" />
                  {isEn ? "Invite as Speaker" : "Undang sebagai Narasumber"}
                </a>
                <Link
                  href="/"
                  className="vt-btn vt-btn-chrome w-full sm:w-auto px-4 py-2.5 min-h-[44px] text-sm font-bold inline-flex items-center justify-center gap-1.5"
                >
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
