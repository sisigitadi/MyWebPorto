"use client";

import React from "react";
import Link from "next/link";
import {
  Cpu,
  Clock,
  Terminal,
  Code,
  Layout,
  Server,
  Shield,
  Database,
  CheckCircle2,
  Briefcase,
  Layers,
  Award,
  ArrowUpRight,
} from "lucide-react";
import { CertificateData } from "@/lib/dummy-data";
import { CERTIFICATE_CATEGORY_META, getVisibleCertificates } from "@/lib/certificates";
import { ProfileCardsConfig, EDUCATION, isPublicCareerItem, isPublicSkillItem } from "@/lib/profile-cards-meta";
import { useTranslation } from "@/lib/i18n";

export interface ProfileCardProps {
  cards: ProfileCardsConfig;
  certificates?: CertificateData[];
}

export function ProfileCard({ cards, certificates = [] }: ProfileCardProps) {
  const { t, language } = useTranslation();
  const isEn = language === "en";
  // Sorotan profil = sertifikat featured (SOROTAN UTAMA di /sertifikat),
  // maksimal 4; bila belum ada yang featured, ambil 4 terbit teratas.
  const visibleCerts = getVisibleCertificates(certificates);
  const featuredCerts = visibleCerts.filter((cert) => cert.featured);
  const highlightCerts = (featuredCerts.length > 0 ? featuredCerts : visibleCerts).slice(0, 4);

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case "layout":
        return <Layout className="h-3 w-3 text-[#0066cc] dark:text-[#38bdf8] shrink-0" />;
      case "server":
        return <Server className="h-3 w-3 text-[#d97706] dark:text-[#fbbf24] shrink-0" />;
      case "shield":
        return <Shield className="h-3 w-3 text-[#059669] dark:text-[#34d399] shrink-0" />;
      case "database":
        return <Database className="h-3 w-3 text-[#7c5cff] shrink-0" />;
      case "cpu":
        return <Cpu className="h-3 w-3 text-[#ec4899] shrink-0" />;
      case "code":
      default:
        return <Code className="h-3 w-3 text-[var(--vt-amber)] shrink-0" />;
    }
  };

  const statusBadge = (
    isEn && cards.workPreferences.statusBadgeEn
      ? cards.workPreferences.statusBadgeEn
      : cards.workPreferences.statusBadge
  ).replace(/—/g, "-");

  const locationTimezone = (
    isEn && cards.workPreferences.locationTimezoneEn
      ? cards.workPreferences.locationTimezoneEn
      : cards.workPreferences.locationTimezone
  ).replace(/—/g, "-");

  const responseTimeSla = (
    isEn && cards.workPreferences.responseTimeSlaEn
      ? cards.workPreferences.responseTimeSlaEn
      : cards.workPreferences.responseTimeSla
  ).replace(/—/g, "-");

  const slaDescription = (
    (isEn && cards.workPreferences.slaDescriptionEn
      ? cards.workPreferences.slaDescriptionEn
      : cards.workPreferences.slaDescription) ||
    (isEn
      ? "Direct consultation with a fast feasibility reply."
      : "Konsultasi langsung, dibalas cepat dengan penilaian kelayakan.")
  ).replace(/—/g, "-");

  return (
    <div className="w-full mt-3 sm:mt-4 pt-2.5 border-t-2 border-[var(--vt-edge-lo-2)]">
      {/* ========================================================
          KARTU PROFIL TUNGGAL (Single Unified System Spec Card)
          Ringkas, Padat, Informatif & Sesuai Konteks Portofolio Web
          ======================================================== */}
      <div className="border-2 border-[var(--vt-edge-hi-2)] bg-[var(--vt-paper)] rounded-xs shadow-inner overflow-hidden font-mono text-xs">
        {/* Header Bar Retro */}
        <div className="flex items-center justify-between border-b-2 border-[var(--vt-edge-lo-2)] bg-[var(--vt-chrome)] px-2.5 py-1 text-[11px] sm:text-xs">
          <div className="flex items-center gap-1.5 font-bold text-[var(--vt-ink)] truncate min-w-0 flex-1">
            <Terminal className="h-3.5 w-3.5 text-primary shrink-0" />
            <span className="truncate">PROFILE_SPECIFICATION.SYS</span>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#064e3b] dark:text-[#a7f3d0] shrink-0">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
            <span>LIVE // READY</span>
          </div>
        </div>

        {/* Konten Kartu Tunggal */}
        <div className="p-3 sm:p-3.5 space-y-3">
          {/* Top Status & SLA Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-2 bg-emerald-500/10 border border-emerald-500/30 rounded-2xs text-[11px]">
            <div className="flex items-center gap-1.5 font-extrabold text-emerald-900 dark:text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
              <span>{statusBadge}</span>
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground text-[10px] font-semibold min-w-0">
              <span>{locationTimezone}</span>
              <span>•</span>
              <span className="font-bold text-primary flex items-center gap-1">
                <Clock className="h-3 w-3" />
                <span>{isEn ? "Response" : "Respon"}: {responseTimeSla}</span>
              </span>
            </div>
          </div>

          {/* Grid 2 baris di desktop: Keahlian|Pengalaman, lalu Bidang Kerja Sama|Pendidikan sejajar */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-0.5">
            {/* Baris 1 kiri: Keahlian Utama */}
            <div className="space-y-2 order-1 min-w-0">
              <div className="flex items-center gap-1.5 pb-1 border-b border-[var(--vt-edge-lo-2)] text-[11px] font-bold text-[var(--vt-ink)]">
                <Layers className="h-3.5 w-3.5 text-primary shrink-0" />
                <span>{isEn ? "CORE SKILLS" : "KEAHLIAN UTAMA"}</span>
              </div>

              <div className="space-y-1.5">
                {cards.techStack.map((category) => {
                  const title = isEn && category.titleEn ? category.titleEn : category.title;
                  return (
                    <div key={category.id} className="text-[10px] leading-tight">
                      <div className="flex items-center gap-1 text-muted-foreground font-semibold uppercase mb-0.5">
                        {getCategoryIcon(category.iconName)}
                        <span>{title}:</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {category.items.filter(isPublicSkillItem).map((tech, idx) => (
                          <span
                            key={idx}
                            className="px-1.5 py-0.5 bg-[var(--vt-chrome)] border border-[var(--vt-edge-lo)] rounded-2xs text-[var(--vt-ink)] font-bold max-w-full break-words"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Baris 2 kiri: Bidang kerja sama, sejajar Pendidikan di kanan */}
            <div className="space-y-2 order-2 md:order-3 min-w-0">
              <div className="flex items-center gap-1.5 pb-1 border-b border-[var(--vt-edge-lo-2)] text-[11px] font-bold text-[var(--vt-ink)]">
                <Briefcase className="h-3.5 w-3.5 text-primary shrink-0" />
                <span>{isEn ? "COLLABORATION SCOPE" : "BIDANG KERJA SAMA"}</span>
              </div>
              <ul className="space-y-1 text-[11px] font-sans">
                {cards.workPreferences.collaborationTypes.map((type, tIdx) => {
                  const title = isEn && type.titleEn ? type.titleEn : type.title;
                  // Frasa kunci (sebelum koma/kurung pertama) di-highlight seperti chip
                  // Keahlian Utama agar cepat ditangkap mata; sisanya teks biasa.
                  const splitAt = title.search(/[,\(]/);
                  const head = (splitAt > 0 ? title.slice(0, splitAt) : title).trim();
                  const tail = splitAt > 0 ? title.slice(splitAt).trim() : "";
                  const scopeHref = /web app|mvp/i.test(title)
                    ? "/pembuatan-web-app"
                    : /integrasi ai|bot otomasi/i.test(title)
                      ? "/integrasi-ai"
                      : /audit keamanan|siem/i.test(title)
                        ? "/audit-keamanan-website"
                        : /performa|seo/i.test(title)
                          ? "/pembuatan-web-app"
                          : null;
                  return (
                    <li key={tIdx} className="flex items-start gap-1.5 text-[var(--vt-ink)] leading-snug">
                      <span className="text-primary font-bold font-mono shrink-0">»</span>
                      <span>
                        {scopeHref ? (
                          <a href={scopeHref} className="inline-block max-w-full px-1 py-px bg-[var(--vt-chrome)] border border-[var(--vt-edge-lo)] rounded-2xs font-bold hover:underline break-words align-top">{head}</a>
                        ) : (
                          <span className="inline-block max-w-full px-1 py-px bg-[var(--vt-chrome)] border border-[var(--vt-edge-lo)] rounded-2xs font-bold break-words align-top">{head}</span>
                        )}
                        {tail ? <span className="font-semibold"> {tail}</span> : null}
                      </span>
                    </li>
                  );
                })}
              </ul>
              {/* Tautan internal ke semua halaman topik layanan (SEO) */}
              <nav aria-label={isEn ? "Service topic pages" : "Halaman topik layanan"} className="pt-1">
                <div className="text-[10px] font-mono font-bold text-muted-foreground pb-1">
                  {isEn ? "SERVICE TOPICS" : "TOPIK LAYANAN"}
                </div>
                <ul className="flex flex-wrap gap-1">
                  {[
                    { href: "/narasumber", id: "Narasumber AI & Cybersecurity", en: "AI & Cybersecurity Speaker" },
                    { href: "/audit-keamanan-website", id: "Audit Keamanan Website", en: "Website Security Audit" },
                    { href: "/ai-trainer", id: "AI Trainer & LLM Evaluator", en: "AI Trainer & LLM Evaluator" },
                    { href: "/integrasi-ai", id: "Integrasi AI untuk Bisnis", en: "AI Integration for Business" },
                    { href: "/pembuatan-web-app", id: "Pembuatan Web App & MVP", en: "Web App & MVP Development" },
                    { href: "/konsultan-wazuh-siem", id: "Konsultan Wazuh SIEM", en: "Wazuh SIEM Consultant" },
                    { href: "/pelatihan-prompt-engineering", id: "Pelatihan Prompt Engineering", en: "Prompt Engineering Training" },
                    { href: "/chatbot-whatsapp-ai", id: "Chatbot WhatsApp AI", en: "WhatsApp AI Chatbot" },
                    { href: "/keamanan-siber-umkm", id: "Keamanan Siber UMKM", en: "Cybersecurity for MSMEs" },
                    { href: "/otomasi-workflow-ai", id: "Otomasi Workflow AI", en: "AI Workflow Automation" },
                    { href: "/jasa-evaluasi-llm", id: "Jasa Evaluasi LLM", en: "LLM Evaluation Services" },
                  ].map((topic) => (
                    <li key={topic.href} className="min-w-0">
                      <Link
                        href={topic.href}
                        className="inline-block max-w-full px-1.5 py-0.5 bg-[var(--vt-chrome)] border border-[var(--vt-edge-lo)] rounded-2xs text-[10px] font-bold text-[var(--vt-ink)] hover:underline hover:border-primary break-words"
                      >
                        {isEn ? topic.en : topic.id}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            {/* Baris 1 kanan: Pengalaman */}
            <div className="space-y-2 order-3 md:order-2 min-w-0">
              {/* Riwayat ringkas: satu baris per peran */}
              {cards.careerTimeline && cards.careerTimeline.length > 0 && (
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 pb-1 border-b border-[var(--vt-edge-lo-2)] text-[11px] font-bold text-[var(--vt-ink)]">
                    <Briefcase className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span>{isEn ? "EXPERIENCE" : "PENGALAMAN"}</span>
                  </div>
                  <ul className="space-y-0.5">
                    {cards.careerTimeline.filter(isPublicCareerItem).map((item, idx) => {
                      const role = isEn && item.roleEn ? item.roleEn : item.role;
                      const company = (isEn && item.companyEn ? item.companyEn : item.company).replace(/—/g, "-");
                      const period = (isEn && item.periodEn ? item.periodEn : item.period).replace(/—/g, "-");
                      return (
                        <li key={item.id || idx} className="text-[11px] leading-tight flex flex-wrap gap-x-1.5">
                          <span className={idx === 0 ? "font-bold text-[var(--vt-ink)]" : "font-semibold text-[var(--vt-ink)]"}>{role}</span>
                          <span className="text-primary font-semibold">@ {company}</span>
                          <span className="text-muted-foreground text-[10px]">({period})</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>

            {/* Baris 2 kanan: Pendidikan, sejajar Bidang Kerja Sama di kiri */}
            <div className="space-y-2 order-4 min-w-0">
              <div className="space-y-1">
                  <div className="flex items-center gap-1.5 pb-1 border-b border-[var(--vt-edge-lo-2)] text-[11px] font-bold text-[var(--vt-ink)]">
                    <Award className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span>{isEn ? "EDUCATION" : "PENDIDIKAN"}</span>
                  </div>
                  <ul className="space-y-0.5">
                    {EDUCATION.map((edu) => (
                      <li key={edu.institution} className="text-[11px] leading-tight flex flex-wrap gap-x-1.5">
                        <span className="font-semibold text-[var(--vt-ink)]">{isEn ? "B.Sc. (S.Kom), Accounting & Computer Science" : edu.degree}</span>
                        <span className="text-primary font-semibold">@ {edu.institution}</span>
                        <span className="text-muted-foreground text-[10px]">({edu.period})</span>
                      </li>
                    ))}
                  </ul>
              </div>
            </div>
          </div>

          {/* Sorotan Kredensial & Sertifikat (hanya tampil jika ada sertifikat terbit) */}
          {highlightCerts.length > 0 && (
            <div className="pt-2.5 border-t border-[var(--vt-edge-lo-2)] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--vt-ink)]">
                  <Award className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span>{t.certs_profile_title}</span>
                </div>
                <Link
                  href="/sertifikat"
                  className="text-[10px] font-mono font-bold text-primary hover:underline inline-flex items-center gap-0.5 shrink-0 min-h-[32px]"
                >
                  <span>{t.certs_profile_cta}</span>
                  <ArrowUpRight className="h-3 w-3 shrink-0" />
                </Link>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                {highlightCerts.map((cert) => {
                  const certTitle = isEn && cert.titleEn ? cert.titleEn : cert.title;
                  const certIssuer = isEn && cert.issuerEn ? cert.issuerEn : cert.issuer;
                  const catMeta = CERTIFICATE_CATEGORY_META[cert.category];
                  return (
                    <Link
                      key={cert.id}
                      href="/sertifikat"
                      aria-label={`${certTitle} - ${certIssuer}`}
                      className="group min-w-0 p-2 vt-card-inset bg-[var(--vt-chrome)] border border-[var(--vt-edge-lo)] rounded-2xs flex flex-col gap-1 hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      {cert.imageUrl ? (
                        <span className="block w-full aspect-[4/3] overflow-hidden rounded-2xs border border-[var(--vt-edge-lo)] bg-white">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={cert.imageUrl}
                            alt={certTitle}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                          />
                        </span>
                      ) : (
                        <span className="flex w-full aspect-[4/3] items-center justify-center rounded-2xs border border-[var(--vt-edge-lo)] bg-[var(--vt-paper)]">
                          <Award className="h-8 w-8 text-primary" />
                        </span>
                      )}
                      <span className="flex items-center justify-between gap-1">
                        <span className="text-[9px] font-mono font-bold uppercase text-primary truncate">
                          {isEn ? catMeta.shortTagEn : catMeta.shortTagId}
                        </span>
                        <span className="text-[9px] font-mono text-muted-foreground shrink-0">
                          {cert.issuedDate}
                        </span>
                      </span>
                      <span className="text-[11px] font-sans font-bold text-[var(--vt-ink)] leading-snug line-clamp-3 min-h-[2.625rem] break-words group-hover:underline">
                        {certTitle}
                      </span>
                      <span className="text-[10px] font-mono text-muted-foreground break-words leading-snug">
                        {certIssuer}
                      </span>
                    </Link>
                  );
                })}
              </div>
              <Link
                href="/narasumber"
                className="text-[10px] font-mono font-bold text-primary hover:underline inline-flex items-center gap-0.5 shrink-0 min-h-[32px]"
              >
                <span>{isEn ? "Invite as AI & cybersecurity speaker" : "Undang sebagai narasumber AI & cybersecurity"}</span>
                <ArrowUpRight className="h-3 w-3 shrink-0" />
              </Link>
            </div>
          )}

          {/* Footer Card: Jaminan Konsultasi & SLA */}
          <div className="pt-2 border-t border-[var(--vt-edge-lo-2)] flex items-center justify-between text-[10px] text-muted-foreground gap-2">
            <div className="flex items-center gap-1 min-w-0 flex-1">
              <CheckCircle2 className="h-3 w-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="break-words">{slaDescription}</span>
            </div>
            <span className="text-primary font-bold shrink-0 hidden sm:inline">
              VERIFIED // READY
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// Alias untuk kompatibilitas import sebelumnya
export const ProfileTabs = ProfileCard;
