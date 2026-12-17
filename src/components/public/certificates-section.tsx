"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  Calendar,
  ExternalLink,
  Eye,
  Globe,
  Lock,
  Mic,
  Monitor,
  ShieldCheck,
  BookOpen,
} from "lucide-react";
import { CertificateCategory, CertificateData } from "@/lib/dummy-data";
import {
  CERTIFICATE_CATEGORY_META,
  getCertificateValidityStatus,
  getPublicCredentialId,
  getVisibleCertificates,
} from "@/lib/certificates";
import { useTranslation } from "@/lib/i18n";
import { OSWindow } from "@/components/public/os/os-window";
import { ShareButton } from "@/components/public/share-button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface CertificatesSectionProps {
  certificates: CertificateData[];
  /** Bila true, terapkan padding rapat untuk jendela desktop OS. */
  compact?: boolean;
  /** Bila true, menandakan dirender di halaman katalog mandiri /sertifikat. */
  standalone?: boolean;
}

type CategoryFilter = "all" | CertificateCategory;

function getCategoryIcon(category: CertificateCategory) {
  switch (category) {
    case "speaker":
      return <Mic className="h-3.5 w-3.5 shrink-0" />;
    case "award":
      return <Award className="h-3.5 w-3.5 shrink-0" />;
    case "training":
      return <BookOpen className="h-3.5 w-3.5 shrink-0" />;
    case "competency":
    default:
      return <ShieldCheck className="h-3.5 w-3.5 shrink-0" />;
  }
}

export function CertificatesSection({
  certificates,
  compact = false,
  standalone = false,
}: CertificatesSectionProps) {
  const { t, language } = useTranslation();
  const isEn = language === "en";
  const sectionRef = useRef<HTMLElement>(null);
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all");
  const [selectedCert, setSelectedCert] = useState<CertificateData | null>(null);

  const visibleCerts = useMemo(() => getVisibleCertificates(certificates), [certificates]);

  const featuredCerts = useMemo(
    () => visibleCerts.filter((c) => c.featured),
    [visibleCerts]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      all: visibleCerts.length,
      speaker: 0,
      competency: 0,
      award: 0,
      training: 0,
    };
    for (const cert of visibleCerts) {
      counts[cert.category] = (counts[cert.category] || 0) + 1;
    }
    return counts;
  }, [visibleCerts]);

  const filteredArchiveCerts = useMemo(() => {
    if (activeCategory === "all") {
      // Ketika menampilkan semua di arsip, hindari duplikasi jika sudah tampil di sorotan
      // kecuali jika hanya ada item featured (agar arsip tetap informatif saat filter dipakai).
      const nonFeatured = visibleCerts.filter((c) => !c.featured);
      return nonFeatured.length > 0 ? nonFeatured : visibleCerts;
    }
    return visibleCerts.filter((c) => c.category === activeCategory);
  }, [visibleCerts, activeCategory]);

  // Arsip kronologis: terbaru dulu (issuedDate desc), urutan manual sebagai penentu seri.
  // Sorotan utama di atas tetap mengikuti urutan featured dari getVisibleCertificates.
  const archiveCerts = useMemo(
    () =>
      [...filteredArchiveCerts].sort((a, b) => {
        const dateDiff = (b.issuedDate || "").localeCompare(a.issuedDate || "");
        if (dateDiff !== 0) return dateDiff;
        return (a.order ?? 0) - (b.order ?? 0);
      }),
    [filteredArchiveCerts]
  );

  useGSAP(
    () => {
      if (visibleCerts.length === 0) return;
      gsap.from(".sigit-cert-reveal", {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 85%",
          toggleActions: "play none none none",
        },
        opacity: 0,
        y: 24,
        stagger: 0.08,
        duration: 0.65,
        ease: "power3.out",
        clearProps: "all",
      });
    },
    { scope: sectionRef, dependencies: [visibleCerts.length] }
  );

  const formatValidity = (cert: CertificateData) => {
    const status = getCertificateValidityStatus(cert.expiryDate);
    if (status === "lifetime") {
      // Sertifikat acara/narasumber & penghargaan bukan lisensi berlaku:
      // jangan klaim masa berlaku, cukup sebut jenis sertifikatnya.
      if (cert.category === "speaker" || cert.category === "award") {
        return isEn ? "Event certificate" : "Sertifikat acara";
      }
      return t.certs_expiry_lifetime;
    }
    if (status === "expired") return `${t.certs_expiry_expired} (${cert.expiryDate})`;
    return `${t.certs_expiry_until} ${cert.expiryDate}`;
  };

  const renderCategoryBadge = (category: CertificateCategory) => {
    const meta = CERTIFICATE_CATEGORY_META[category];
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-mono font-bold border rounded-2xs ${meta.badgeClass}`}
      >
        {getCategoryIcon(category)}
        <span>{isEn ? meta.shortTagEn : meta.shortTagId}</span>
      </span>
    );
  };

  const selectedPublicId = selectedCert ? getPublicCredentialId(selectedCert) : null;

  return (
    <section
      ref={sectionRef}
      id="sertifikat"
      className={`relative scroll-mt-14 ${compact ? "py-2 sm:py-4" : standalone ? "py-2" : "py-6 md:py-10"}`}
    >
      <div className={standalone ? "w-full space-y-6" : "max-w-7xl mx-auto px-2 sm:px-4 space-y-6"}>
        {/* Explorer Address Bar Banner */}
        {!standalone && (
          <div className="vt-raised p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <span className="text-xs font-bold text-[var(--vt-ink)] font-pixel shrink-0">
                {isEn ? "ADDRESS:" : "ALAMAT:"}
              </span>
              <div className="vt-card-inset flex-1 min-w-0 px-2.5 py-1 bg-background text-[var(--vt-ink)] font-mono text-xs font-bold truncate select-all flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-primary shrink-0" />
                <span className="truncate">https://sigitadi.id/#sertifikat</span>
              </div>
              <span className="hidden sm:inline-flex px-2.5 py-1 vt-btn vt-btn-chrome text-xs font-bold shrink-0">
                [{visibleCerts.length} {isEn ? "ITEMS" : "ITEM"}]
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <ShareButton
                title={
                  isEn
                    ? "Certificates, Speaking & Credentials: Sigit Adi Irianto"
                    : "Sertifikat Narasumber & Kompetensi: Sigit Adi Irianto"
                }
                url="/sertifikat"
                summary={
                  isEn
                    ? "Verified speaking engagements, competency certifications, and training records of Sigit Adi Irianto."
                    : "Rekam jejak sertifikat narasumber, sertifikasi kompetensi, dan pelatihan Sigit Adi Irianto."
                }
                badge={isEn ? "CERTIFICATES" : "SERTIFIKAT"}
                thumbnailUrl="/sertifikat/opengraph-image"
                buttonText={isEn ? "Share Certificates" : "Bagikan Sertifikat"}
                className="vt-btn vt-btn-chrome text-xs font-mono font-bold min-h-[44px] sm:min-h-0"
              />
            </div>
          </div>
        )}

        {/* Section Heading */}
        <div>
          <div className="flex items-center gap-2 mb-2 font-pixel text-xs text-[var(--vt-blue)]">
            <Award className="h-4 w-4 shrink-0" />
            <span>{t.certs_badge}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold font-display tracking-tight text-[var(--vt-ink)]">
            {t.certs_title}
          </h2>
          <p className="text-xs sm:text-sm font-mono text-[var(--vt-ink)] font-medium mt-1 max-w-2xl">
            {t.certs_subtitle}
          </p>
          <p className="text-xs sm:text-sm font-mono mt-3 flex flex-wrap gap-x-4 gap-y-2">
            <Link href="/narasumber" className="font-bold text-primary hover:underline">{isEn ? "Invite as AI & cybersecurity speaker" : "Undang sebagai narasumber AI & cybersecurity"}</Link>
          </p>
        </div>

        {/* Empty State (Honest, no fabricated claims - Antislop R-38) */}
        {visibleCerts.length === 0 ? (
          <div className="text-center py-12 px-4 vt-card-inset bg-[var(--vt-card)] rounded-xs border border-dashed border-border font-mono text-xs">
            <Award className="h-9 w-9 text-[var(--vt-ink-soft)] mx-auto mb-3" />
            <p className="font-bold text-sm text-[var(--vt-ink)]">{t.certs_empty}</p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* 1. SOROTAN UTAMA (Featured Credentials - Asymmetric Split Layout) */}
            {featuredCerts.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b-2 border-[var(--vt-edge-lo-2)] pb-2">
                  <h3 className="font-heading text-sm sm:text-base font-bold uppercase tracking-wider text-[var(--vt-ink)]">
                    {t.certs_featured_title} ({featuredCerts.length})
                  </h3>
                </div>

                <div className="space-y-4">
                  {featuredCerts.map((cert, index) => {
                    const title = isEn && cert.titleEn ? cert.titleEn : cert.title;
                    const issuer = isEn && cert.issuerEn ? cert.issuerEn : cert.issuer;
                    const role = isEn && cert.roleEn ? cert.roleEn : cert.role;
                    const topic = isEn && cert.topicEn ? cert.topicEn : cert.topic;
                    const eventName = isEn && cert.eventNameEn ? cert.eventNameEn : cert.eventName;
                    const description = isEn && cert.descriptionEn ? cert.descriptionEn : cert.description;
                    const publicId = getPublicCredentialId(cert);

                    return (
                      <div key={cert.id} className="sigit-cert-reveal">
                        <OSWindow
                          title={`Featured_Credential_0${index + 1}.cert`}
                          icon={getCategoryIcon(cert.category)}
                          statusText={`${issuer} // ${cert.issuedDate}`}
                          bodyClassName="p-3 sm:p-4"
                        >
                          <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-4 items-start">
                            {/* Left: Certificate Image Preview (Keyboard & Mouse Lightbox Trigger) */}
                            <button
                              type="button"
                              onClick={() => setSelectedCert(cert)}
                              className="group relative w-full aspect-[4/3] vt-card-inset bg-[var(--vt-chrome)] rounded-xs overflow-hidden flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                              aria-label={`${t.certs_view_btn}: ${title}`}
                            >
                              {cert.imageUrl ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={cert.imageUrl}
                                  alt={title}
                                  loading="lazy"
                                  decoding="async"
                                  className="w-full h-full object-contain bg-white transition-transform duration-300 group-hover:scale-105"
                                />
                              ) : (
                                <div className="flex flex-col items-center justify-center gap-2 p-4 text-center text-[var(--vt-ink-soft)] font-mono">
                                  <Award className="h-10 w-10 text-primary" />
                                  <span className="text-[11px] font-bold">{issuer}</span>
                                  <span className="text-[10px]">{cert.issuedDate}</span>
                                </div>
                              )}
                              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors flex items-center justify-center">
                                <span className="opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity px-2.5 py-1 bg-[var(--vt-paper)] text-[var(--vt-ink)] border border-[var(--vt-edge-lo-2)] rounded-xs font-mono text-[11px] font-bold flex items-center gap-1.5 shadow-md">
                                  <Eye className="h-3.5 w-3.5 text-primary" />
                                  <span>{t.certs_view_btn}</span>
                                </span>
                              </div>
                            </button>

                            {/* Right: Structured Authority Context */}
                            <div className="flex flex-col justify-between space-y-3 min-w-0">
                              <div className="space-y-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  {renderCategoryBadge(cert.category)}
                                  {role && (
                                    <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-[var(--vt-chrome)] border border-[var(--vt-edge-lo-2)] text-[var(--vt-ink)] rounded-2xs">
                                      {role}
                                    </span>
                                  )}
                                  <span className="text-[11px] font-mono font-semibold text-[var(--vt-ink-soft)] flex items-center gap-1 ml-auto">
                                    <Calendar className="h-3 w-3 shrink-0" />
                                    <span>{cert.issuedDate}</span>
                                  </span>
                                </div>

                                <h4 className="text-base sm:text-lg font-extrabold font-display text-[var(--vt-ink)] leading-snug break-words">
                                  {title}
                                </h4>

                                <p className="text-xs font-mono font-bold text-primary break-words">
                                  {issuer}
                                </p>

                                {(topic || eventName) && (
                                  <div className="p-2.5 vt-card-inset bg-[var(--vt-paper)] rounded-xs text-xs font-mono space-y-1">
                                    {eventName && (
                                      <p className="text-[var(--vt-ink)] break-words">
                                        <span className="font-bold text-[var(--vt-ink-soft)]">{t.certs_event_label}:</span>{" "}
                                        {eventName}
                                      </p>
                                    )}
                                    {topic && (
                                      <p className="text-[var(--vt-ink)] break-words">
                                        <span className="font-bold text-[var(--vt-ink-soft)]">{t.certs_topic_label}:</span>{" "}
                                        {topic}
                                      </p>
                                    )}
                                  </div>
                                )}

                                {description && (
                                  <p className="text-xs sm:text-sm font-sans text-[var(--vt-ink)] leading-relaxed break-words">
                                    {description}
                                  </p>
                                )}
                              </div>

                              {/* Metadata Footer & Verification Action */}
                              <div className="pt-2 border-t border-[var(--vt-edge-lo-2)] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                                <div className="flex flex-wrap items-center gap-3 text-[var(--vt-ink-soft)]">
                                  <span>{formatValidity(cert)}</span>
                                  {publicId ? (
                                    <span className="font-bold text-[var(--vt-ink)]">
                                      {t.certs_id_label}: {publicId}
                                    </span>
                                  ) : cert.credentialId ? (
                                    <span className="inline-flex items-center gap-1">
                                      <Lock className="h-3 w-3 shrink-0" />
                                      <span>{t.certs_id_label}: Protected</span>
                                    </span>
                                  ) : null}
                                </div>

                                <div className="grid w-full shrink-0 max-w-full grid-cols-1 gap-2 min-[480px]:w-auto min-[480px]:grid-cols-2">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedCert(cert)}
                                    className="vt-btn vt-btn-chrome w-full min-w-0 px-2.5 py-1.5 min-h-[44px] sm:min-h-[34px] text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                                  >
                                    <Eye className="h-3.5 w-3.5 shrink-0" />
                                    <span>{t.certs_view_btn}</span>
                                  </button>
                                  {cert.credentialUrl && (
                                    <a
                                      href={cert.credentialUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="vt-btn vt-btn-blue w-full min-w-0 px-2.5 py-1.5 min-h-[44px] sm:min-h-[34px] text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1.5"
                                    >
                                      <span>{t.certs_verify_btn}</span>
                                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                                    </a>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </OSWindow>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2. ARSIP TERFILTER (Filtered Credentials Archive) */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-[var(--vt-edge-lo-2)] pb-2">
                <h3 className="font-heading text-sm sm:text-base font-bold uppercase tracking-wider text-[var(--vt-ink)]">
                  {t.certs_archive_title}
                </h3>

                {/* Category Filter Tabs (Min 44px touch target) */}
                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter kategori sertifikat">
                  {(["all", "speaker", "competency", "award", "training"] as CategoryFilter[]).map((cat) => {
                    const count = categoryCounts[cat] || 0;
                    if (cat !== "all" && count === 0) return null;
                    const label =
                      cat === "all"
                        ? t.certs_filter_all
                        : isEn
                          ? CERTIFICATE_CATEGORY_META[cat].labelEn
                          : CERTIFICATE_CATEGORY_META[cat].labelId;
                    const isActive = activeCategory === cat;

                    return (
                      <button
                        key={cat}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setActiveCategory(cat)}
                        className={`px-3 py-1.5 min-h-[44px] sm:min-h-[34px] text-xs font-mono font-bold border rounded-xs cursor-pointer transition-colors ${
                          isActive
                            ? "bg-[var(--vt-blue)] text-white border-[var(--vt-edge-lo-2)]"
                            : "vt-btn-chrome text-[var(--vt-ink)] border-[var(--vt-edge-lo-2)] hover:bg-[var(--vt-card)]"
                        }`}
                      >
                        {label} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              {archiveCerts.length === 0 ? (
                <div className="text-center py-8 px-4 vt-card-inset bg-[var(--vt-card)] rounded-xs border border-dashed border-border font-mono text-xs text-[var(--vt-ink-soft)]">
                  {t.certs_filter_empty}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {archiveCerts.map((cert) => {
                    const title = isEn && cert.titleEn ? cert.titleEn : cert.title;
                    const issuer = isEn && cert.issuerEn ? cert.issuerEn : cert.issuer;
                    const role = isEn && cert.roleEn ? cert.roleEn : cert.role;
                    const topic = isEn && cert.topicEn ? cert.topicEn : cert.topic;
                    const publicId = getPublicCredentialId(cert);

                    return (
                      <article
                        key={cert.id}
                        className="sigit-cert-reveal vt-raised bg-[var(--vt-card)] border-2 border-[var(--vt-edge-lo-2)] rounded-xs p-3 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-2.5">
                          {/* Compact Header Strip */}
                          <div className="flex items-center justify-between gap-2">
                            {renderCategoryBadge(cert.category)}
                            <span className="text-[11px] font-mono font-semibold text-[var(--vt-ink-soft)]">
                              {cert.issuedDate}
                            </span>
                          </div>

                          {/* Thumbnail Preview if available */}
                          {cert.imageUrl && (
                            <button
                              type="button"
                              onClick={() => setSelectedCert(cert)}
                              className="group relative w-full aspect-[4/3] vt-card-inset bg-[var(--vt-chrome)] rounded-xs overflow-hidden block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                              aria-label={`${t.certs_view_btn}: ${title}`}
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={cert.imageUrl}
                                alt={title}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-contain bg-white transition-transform duration-300 group-hover:scale-105"
                              />
                            </button>
                          )}

                          <div className="space-y-1">
                            <h4 className="font-display font-bold text-sm text-[var(--vt-ink)] leading-snug break-words">
                              {title}
                            </h4>
                            <p className="text-xs font-mono font-bold text-primary break-words">
                              {issuer}
                            </p>
                            {role && (
                              <p className="text-[11px] font-mono text-[var(--vt-ink)] break-words">
                                {role}
                              </p>
                            )}
                            {topic && (
                              <p className="text-[11px] font-sans text-[var(--vt-ink-soft)] line-clamp-2 break-words">
                                {topic}
                              </p>
                            )}
                            {publicId && (
                              <p className="text-[10px] font-mono text-[var(--vt-ink-soft)] break-all">
                                {t.certs_id_label}: {publicId}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-[var(--vt-edge-lo-2)] grid grid-cols-1 gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedCert(cert)}
                            className="vt-btn vt-btn-chrome w-full min-w-0 px-2.5 py-1.5 min-h-[44px] sm:min-h-[32px] text-[11px] font-mono font-bold inline-flex items-center gap-1 cursor-pointer justify-center"
                          >
                            <Eye className="h-3 w-3 shrink-0" />
                            <span>{t.certs_view_btn}</span>
                          </button>
                          {cert.credentialUrl && (
                            <a
                              href={cert.credentialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="vt-btn vt-btn-blue w-full min-w-0 px-2.5 py-1.5 min-h-[44px] sm:min-h-[32px] text-[11px] font-mono font-bold inline-flex items-center justify-center gap-1"
                              aria-label={`${t.certs_verify_btn}: ${title}`}
                            >
                              <span>{t.certs_verify_btn}</span>
                              <ExternalLink className="h-3 w-3 shrink-0" />
                            </a>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Lightbox Modal (Radix Dialog: Escape & Tab accessible) */}
      <Dialog open={selectedCert !== null} onOpenChange={(open) => !open && setSelectedCert(null)}>
        <DialogContent className="max-w-3xl vt-window bg-[var(--vt-paper)] text-[var(--vt-ink)] border-2 border-[var(--vt-edge-lo-2)] p-4 sm:p-6 max-h-[90vh] overflow-y-auto">
          {selectedCert && (
            <>
              {/* Nav kembali: pola sama dengan nav bar detail proyek/artikel
                  (Desktop OS + kembali ke daftar), sticky di dalam dialog
                  agar tetap terlihat saat isi sertifikat di-scroll. */}
              <div className="sticky top-0 z-20 -mx-4 sm:-mx-6 -mt-4 sm:-mt-6 px-4 sm:px-6 py-2 bg-[var(--vt-paper)]/95 backdrop-blur border-b border-border/60 flex items-center gap-1.5 sm:gap-2">
                <Link
                  href="/"
                  aria-label={t.certs_catalog_back_desktop}
                  className="vt-btn vt-btn-chrome min-h-[44px] px-2 sm:px-3 py-2 font-mono text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Monitor className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span className="hidden md:inline">{t.certs_catalog_back_desktop}</span>
                  <span className="hidden sm:inline md:hidden">Desktop OS</span>
                  <span className="sm:hidden">Desktop</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setSelectedCert(null)}
                  aria-label={t.certs_detail_back_all}
                  className="vt-btn vt-btn-chrome min-h-[44px] px-2 sm:px-3 py-2 font-mono text-xs font-bold inline-flex items-center gap-1 cursor-pointer border-primary/30 shrink-0"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden md:inline">{t.certs_detail_back_all}</span>
                  <span className="hidden sm:inline md:hidden">{isEn ? "All Certificates" : "Semua Sertifikat"}</span>
                  <span className="sm:hidden">{isEn ? "Certificates" : "Sertifikat"}</span>
                </button>
              </div>
              <DialogHeader className="text-left space-y-2 pr-8">
                <div className="flex flex-wrap items-center gap-2">
                  {renderCategoryBadge(selectedCert.category)}
                  <span className="text-xs font-mono font-semibold text-[var(--vt-ink-soft)]">
                    {selectedCert.issuedDate}
                  </span>
                </div>
                <DialogTitle className="font-display text-lg sm:text-xl font-extrabold text-[var(--vt-ink)] leading-snug">
                  {isEn && selectedCert.titleEn ? selectedCert.titleEn : selectedCert.title}
                </DialogTitle>
                <DialogDescription className="font-mono text-xs font-bold text-primary">
                  {isEn && selectedCert.issuerEn ? selectedCert.issuerEn : selectedCert.issuer}
                </DialogDescription>
              </DialogHeader>

              {selectedCert.imageUrl && (
                <div className="vt-card-inset bg-[var(--vt-chrome)] p-2 rounded-xs border border-[var(--vt-edge-lo-2)] flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedCert.imageUrl}
                    alt={isEn && selectedCert.titleEn ? selectedCert.titleEn : selectedCert.title}
                    className="max-h-[55vh] w-auto object-contain rounded-2xs"
                  />
                </div>
              )}

              <div className="space-y-2 text-xs font-mono bg-[var(--vt-card)] p-3 rounded-xs border border-[var(--vt-edge-lo-2)]">
                {(selectedCert.role || selectedCert.roleEn) && (
                  <p>
                    <span className="font-bold text-[var(--vt-ink-soft)]">Role:</span>{" "}
                    {isEn && selectedCert.roleEn ? selectedCert.roleEn : selectedCert.role}
                  </p>
                )}
                {(selectedCert.eventName || selectedCert.eventNameEn) && (
                  <p>
                    <span className="font-bold text-[var(--vt-ink-soft)]">{t.certs_event_label}:</span>{" "}
                    {isEn && selectedCert.eventNameEn ? selectedCert.eventNameEn : selectedCert.eventName}
                  </p>
                )}
                {(selectedCert.topic || selectedCert.topicEn) && (
                  <p>
                    <span className="font-bold text-[var(--vt-ink-soft)]">{t.certs_topic_label}:</span>{" "}
                    {isEn && selectedCert.topicEn ? selectedCert.topicEn : selectedCert.topic}
                  </p>
                )}
                <p>
                  <span className="font-bold text-[var(--vt-ink-soft)]">{t.certs_issued_label}:</span>{" "}
                  {selectedCert.issuedDate} ({formatValidity(selectedCert)})
                </p>
                {selectedPublicId ? (
                  <p className="break-all">
                    <span className="font-bold text-[var(--vt-ink-soft)]">{t.certs_id_label}:</span>{" "}
                    <span className="font-bold text-[var(--vt-ink)]">{selectedPublicId}</span>
                  </p>
                ) : selectedCert.credentialId ? (
                  <p className="flex items-center gap-1.5 text-[var(--vt-ink-soft)]">
                    <Lock className="h-3.5 w-3.5 shrink-0" />
                    <span>{t.certs_id_hidden}</span>
                  </p>
                ) : null}
                {(selectedCert.description || selectedCert.descriptionEn) && (
                  <p className="pt-2 border-t border-[var(--vt-edge-lo-2)] font-sans text-xs sm:text-sm leading-relaxed">
                    {isEn && selectedCert.descriptionEn
                      ? selectedCert.descriptionEn
                      : selectedCert.description}
                  </p>
                )}
              </div>

              {selectedCert.credentialUrl && (
                <div className="flex justify-end pt-1">
                  <a
                    href={selectedCert.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="vt-btn vt-btn-blue px-4 py-2 min-h-[44px] text-xs font-mono font-bold inline-flex items-center gap-2"
                  >
                    <span>{t.certs_verify_btn}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
