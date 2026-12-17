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

  // Kartu sertifikat memakai pola yang sama persis dengan kartu katalog proyek:
  // titlebar ITEM, media 16/10, isi p-3, judul text-sm/md:text-base, footer
  // sebaris. Sorotan dan arsip berbagi renderer ini agar ukurannya konsisten.
  const renderCertCard = (cert: CertificateData, index: number) => {
    const title = isEn && cert.titleEn ? cert.titleEn : cert.title;
    const issuer = isEn && cert.issuerEn ? cert.issuerEn : cert.issuer;
    const role = isEn && cert.roleEn ? cert.roleEn : cert.role;
    const topic = isEn && cert.topicEn ? cert.topicEn : cert.topic;
    const description = isEn && cert.descriptionEn ? cert.descriptionEn : cert.description;
    const publicId = getPublicCredentialId(cert);

    return (
      <article
        key={cert.id}
        className="sigit-cert-reveal vt-window flex flex-col group overflow-hidden"
      >
        <div className="vt-titlebar py-1 px-2 text-xs font-bold">
          <span className="truncate">CERT_{String(index + 1).padStart(2, "0")}.DAT</span>
          {cert.featured && (
            <span className="bg-amber-400 text-black text-[10px] font-bold px-1.5 py-0.5 rounded font-mono uppercase shrink-0">
              Featured
            </span>
          )}
        </div>

        <div className="p-3 bg-card flex flex-col flex-1">
          <button
            type="button"
            onClick={() => setSelectedCert(cert)}
            className="group/media relative aspect-[16/10] w-full overflow-hidden rounded border border-border bg-white mb-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label={`${t.certs_view_btn}: ${title}`}
          >
            {cert.imageUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={cert.imageUrl}
                alt={title}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-contain bg-white transition-transform duration-300 group-hover/media:scale-105"
              />
            ) : (
              <span className="flex h-full flex-col items-center justify-center gap-1.5 p-3 text-center text-[var(--vt-ink-soft)] font-mono">
                <Award className="h-8 w-8 text-primary" />
                <span className="text-[11px] font-bold break-words">{issuer}</span>
              </span>
            )}
            <span className="absolute inset-0 bg-black/0 group-hover/media:bg-black/35 transition-colors flex items-center justify-center">
              <span className="opacity-0 group-hover/media:opacity-100 group-focus-visible/media:opacity-100 transition-opacity px-2.5 py-1 bg-[var(--vt-paper)] text-[var(--vt-ink)] border border-[var(--vt-edge-lo-2)] rounded-xs font-mono text-[11px] font-bold flex items-center gap-1.5 shadow-md">
                <Eye className="h-3.5 w-3.5 text-primary" />
                <span>{t.certs_view_btn}</span>
              </span>
            </span>
          </button>

          <div className="space-y-2 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              {renderCategoryBadge(cert.category)}
              {role && (
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-[var(--vt-chrome)] border border-[var(--vt-edge-lo-2)] text-[var(--vt-ink)] rounded-2xs">
                  {role}
                </span>
              )}
              <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-[var(--vt-ink-soft)]">
                <Calendar className="h-3 w-3 shrink-0" />
                {cert.issuedDate}
              </span>
            </div>

            <h4 className="text-base sm:text-lg font-bold font-heading tracking-tight text-[var(--vt-ink)] leading-snug break-words">
              {title}
            </h4>
            <p className="text-xs font-mono font-bold text-primary break-words">{issuer}</p>
            {(topic || description) && (
              <p className="text-xs text-[var(--vt-ink)] font-medium font-mono leading-relaxed line-clamp-2 break-words">
                {topic || description}
              </p>
            )}
            <p className="text-[11px] font-mono text-[var(--vt-ink-soft)] break-all">
              {formatValidity(cert)}
              {publicId ? ` · ${t.certs_id_label}: ${publicId}` : ""}
            </p>
          </div>

          <div className="mt-3 pt-3 border-t border-border/60 flex gap-2">
            <button
              type="button"
              onClick={() => setSelectedCert(cert)}
              className="vt-btn vt-btn-chrome flex-1 min-w-0 px-2.5 py-1.5 min-h-[44px] sm:min-h-[32px] text-[11px] font-mono font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <Eye className="h-3 w-3 shrink-0" />
              <span>{t.certs_view_btn}</span>
            </button>
            {cert.credentialUrl && (
              <a
                href={cert.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="vt-btn vt-btn-blue flex-1 min-w-0 px-2.5 py-1.5 min-h-[44px] sm:min-h-[32px] text-[11px] font-mono font-bold inline-flex items-center justify-center gap-1"
                aria-label={`${t.certs_verify_btn}: ${title}`}
              >
                <span>{t.certs_verify_btn}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <section
      ref={sectionRef}
      id="sertifikat"
      className={`relative scroll-mt-14 ${compact ? "py-2 sm:py-4" : standalone ? "py-2" : "py-8 md:py-14"}`}
    >
      <div className={standalone ? "w-full space-y-6" : `max-w-7xl mx-auto px-2 sm:px-4 ${compact ? "space-y-3 sm:space-y-4" : "space-y-6"}`}>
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
          {standalone ? (
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold font-display tracking-tight text-[var(--vt-ink)]">
              {t.certs_title}
            </h1>
          ) : (
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold font-display tracking-tight text-[var(--vt-ink)]">
              {t.certs_title}
            </h2>
          )}
          <p className="text-xs sm:text-sm font-mono text-[var(--vt-ink)] font-medium mt-1 max-w-2xl">
            {t.certs_subtitle}
          </p>
          <p className="text-xs sm:text-sm font-mono mt-3 flex flex-wrap gap-x-4 gap-y-2">
            <Link href="/narasumber" className="font-bold text-primary hover:underline inline-flex items-center min-h-[44px] sm:min-h-0">{isEn ? "Invite as AI & cybersecurity speaker" : "Undang sebagai narasumber AI & cybersecurity"}</Link>
          </p>
        </div>

        {/* Empty State (Honest, no fabricated claims - Antislop R-38) */}
        {visibleCerts.length === 0 ? (
          <div className="text-center py-10 px-4 vt-card-inset bg-[var(--vt-card)] rounded-xs border border-dashed border-border font-mono text-xs">
            <Award className="h-9 w-9 text-[var(--vt-ink-soft)] mx-auto mb-3" />
            <p className="font-bold text-sm text-[var(--vt-ink)]">{t.certs_empty}</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* 1. SOROTAN UTAMA: grid kartu yang sama dengan katalog proyek */}
            {featuredCerts.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b-2 border-[var(--vt-edge-lo-2)] pb-2">
                  <h3 className="font-heading text-sm sm:text-base font-bold uppercase tracking-wider text-[var(--vt-ink)]">
                    {t.certs_featured_title} ({featuredCerts.length})
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {featuredCerts.map((cert, index) => renderCertCard(cert, index))}
                </div>
              </div>
            )}

            {/* 2. ARSIP TERFILTER (Filtered Credentials Archive) */}
            <div className="space-y-3">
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
                        className={`px-2.5 py-1.5 min-h-[44px] sm:min-h-[32px] text-[11px] sm:text-xs font-mono font-bold border rounded-xs cursor-pointer transition-colors ${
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
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {archiveCerts.map((cert, index) => renderCertCard(cert, index))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Lightbox Modal (Radix Dialog: Escape & Tab accessible) */}
      <Dialog open={selectedCert !== null} onOpenChange={(open) => !open && setSelectedCert(null)}>
        <DialogContent className="vt-window flex w-[calc(100vw-1.5rem)] max-w-2xl sm:max-w-2xl max-h-[92dvh] flex-col gap-0 overflow-hidden bg-[var(--vt-paper)] text-[var(--vt-ink)] border-2 border-[var(--vt-edge-lo-2)] p-0">
          {selectedCert && (
            <>
              {/* Nav kembali sebagai header tetap DI LUAR area scroll:
                  tidak pernah menutupi teks di bawahnya (sticky lama
                  melayang di atas isi saat dialog di-scroll). */}
              <div className="shrink-0 px-3 sm:px-4 py-2 pr-12 bg-[var(--vt-paper)] border-b border-border/60 flex items-center gap-1.5 sm:gap-2">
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
              <div className="min-h-0 overflow-y-auto px-4 sm:px-5 py-4 space-y-3">
              <DialogHeader className="text-left space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  {renderCategoryBadge(selectedCert.category)}
                  <span className="text-xs font-mono font-semibold text-[var(--vt-ink-soft)]">
                    {selectedCert.issuedDate}
                  </span>
                </div>
                <DialogTitle className="font-heading text-base sm:text-lg font-bold text-[var(--vt-ink)] leading-snug">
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
                    className="max-h-[42dvh] sm:max-h-[48dvh] w-auto max-w-full object-contain rounded-2xs"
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
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
