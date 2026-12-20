"use client";

import { useState } from "react";
import Link from "next/link";
import { Award, Check, Copy, Globe, Monitor } from "lucide-react";
import { toast } from "sonner";
import { CertificateData } from "@/lib/dummy-data";
import { useDocumentTitle, useTranslation } from "@/lib/i18n";
import { OSWindow } from "@/components/public/os/os-window";
import { ShareButton } from "@/components/public/share-button";
import { CertificatesSection } from "@/components/public/certificates-section";

interface CertificatesCatalogContentProps {
  certificates: CertificateData[];
}

export function CertificatesCatalogContent({ certificates }: CertificatesCatalogContentProps) {
  const { t, language } = useTranslation();
  useDocumentTitle("Sertifikat Narasumber & Kompetensi", "Speaking & Competency Certificates");
  const isEn = language === "en";
  const [copied, setCopied] = useState(false);
  const pageAddress = "https://sigitadi.id/sertifikat";

  const handleCopyAddress = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(pageAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success(isEn ? "URL address copied to clipboard!" : "Alamat URL berhasil disalin!");
    }
  };

  return (
    <div className="py-4 sm:py-8 md:py-14 relative overflow-hidden vt-crt-on">
      <div className="max-w-6xl mx-auto px-2 sm:px-6 space-y-6">
        <OSWindow
          id="certificates-catalog"
          title="SigitOS_Explorer :: https://sigitadi.id/sertifikat"
          icon={<Award className="h-4 w-4 text-amber-300" />}
          statusText={`Total records: ${certificates.length} credentials | Directory status: READ_ONLY`}
        >
          {/* Address bar satu baris ringkas, pola sama katalog proyek:
              tombol Desktop OS di kiri, alamat hanya tampil di layar lebar,
              Bagikan di kanan. Tidak lagi membungkus jadi dua baris tinggi
              di HP. */}
          <div className="mb-6 p-2 rounded bg-muted/40 border border-border flex items-center justify-between gap-1.5 sm:gap-2 text-xs font-mono">
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <Link
                href="/"
                className="vt-btn vt-btn-chrome px-2 sm:px-3 py-1 min-h-[44px] sm:min-h-[32px] text-xs font-bold inline-flex items-center gap-1 shrink-0"
              >
                <Monitor className="h-3.5 w-3.5 text-primary" />
                <span className="hidden md:inline">{t.certs_catalog_back_desktop}</span>
                <span className="hidden sm:inline md:hidden">Desktop OS</span>
                <span className="sm:hidden">Desktop</span>
              </Link>
              <div className="hidden lg:flex items-center gap-2 min-w-0 max-w-sm">
                <span className="text-[var(--vt-ink)] font-bold">{isEn ? "ADDRESS:" : "ALAMAT:"}</span>
                <div
                  onClick={handleCopyAddress}
                  title={isEn ? "Click to copy address URL" : "Klik untuk menyalin alamat URL"}
                  className="px-2 py-1 bg-background border border-border/80 rounded flex items-center gap-1.5 text-primary font-bold cursor-pointer hover:border-primary/50 transition-colors group select-all min-w-0"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleCopyAddress();
                    }
                  }}
                  aria-label={isEn ? "Copy address URL https://sigitadi.id/sertifikat" : "Salin alamat URL https://sigitadi.id/sertifikat"}
                >
                  <Globe className="h-3.5 w-3.5 shrink-0 text-primary" />
                  <span className="truncate">{pageAddress}</span>
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0 ml-1" />
                  ) : (
                    <Copy className="h-3 w-3 text-muted-foreground group-hover:text-primary shrink-0 ml-1 transition-colors" />
                  )}
                </div>
              </div>
            </div>
            <ShareButton
              title={
                isEn
                  ? "Certificates, Speaking & Credentials: Sigit Adi Irianto"
                  : "Sertifikat Narasumber & Kompetensi: Sigit Adi Irianto"
              }
              url="/sertifikat"
              summary={
                isEn
                  ? "Verified speaking engagements, competency certifications, and credentials of Sigit Adi Irianto."
                  : "Rekam jejak sertifikat narasumber, sertifikasi kompetensi resmi, dan kredensial Sigit Adi Irianto."
              }
              badge={isEn ? "CERTIFICATES" : "SERTIFIKAT"}
              thumbnailUrl="/sertifikat/opengraph-image"
              buttonText={isEn ? "Share" : "Bagikan"}
              className="vt-btn vt-btn-chrome text-xs font-mono font-bold px-2 sm:px-3 py-1 min-h-[44px] sm:min-h-[32px] shrink-0"
            />
          </div>

          <CertificatesSection certificates={certificates} standalone />
        </OSWindow>
      </div>
    </div>
  );
}
