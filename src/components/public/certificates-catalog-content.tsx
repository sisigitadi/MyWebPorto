"use client";

import { useState } from "react";
import Link from "next/link";
import { Award, Check, Copy, Globe, Monitor } from "lucide-react";
import { toast } from "sonner";
import { CertificateData } from "@/lib/dummy-data";
import { useTranslation } from "@/lib/i18n";
import { OSWindow } from "@/components/public/os/os-window";
import { ShareButton } from "@/components/public/share-button";
import { CertificatesSection } from "@/components/public/certificates-section";

interface CertificatesCatalogContentProps {
  certificates: CertificateData[];
}

export function CertificatesCatalogContent({ certificates }: CertificatesCatalogContentProps) {
  const { t, language } = useTranslation();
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
    <div className="py-8 md:py-14 relative overflow-hidden vt-crt-on">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 space-y-6">
        <OSWindow
          id="certificates-catalog"
          title="SigitOS_Explorer :: https://sigitadi.id/sertifikat"
          icon={<Award className="h-4 w-4 text-amber-300" />}
          statusText={`Total records: ${certificates.length} credentials | Directory status: READ_ONLY`}
        >
          {/* Retro Explorer Address Bar & Back to Desktop OS */}
          <div className="mb-6 p-2 rounded bg-muted/40 border border-border flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <span className="text-muted-foreground font-bold shrink-0 hidden sm:inline">
                {isEn ? "ADDRESS:" : "ALAMAT:"}
              </span>
              <div className="flex-1 min-w-0 px-2.5 py-1.5 bg-background border border-border rounded text-[var(--vt-ink)] truncate select-all flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-primary shrink-0" />
                <span className="truncate">{pageAddress}</span>
              </div>
              <button
                type="button"
                onClick={handleCopyAddress}
                className="vt-btn vt-btn-chrome px-2.5 py-1.5 min-h-[44px] sm:min-h-[32px] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                aria-label={isEn ? "Copy URL" : "Salin URL"}
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                <span className="hidden sm:inline">{copied ? "OK" : isEn ? "Copy" : "Salin"}</span>
              </button>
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
                    ? "Verified speaking engagements, competency certifications, and credentials of Sigit Adi Irianto."
                    : "Rekam jejak sertifikat narasumber, sertifikasi kompetensi resmi, dan kredensial Sigit Adi Irianto."
                }
                badge={isEn ? "CERTIFICATES" : "SERTIFIKAT"}
                thumbnailUrl="/sertifikat/opengraph-image"
                buttonText={isEn ? "Share" : "Bagikan"}
                className="vt-btn vt-btn-chrome text-xs font-mono font-bold min-h-[44px] sm:min-h-[32px]"
              />
              <Link
                href="/"
                className="vt-btn vt-btn-chrome px-3 py-1.5 min-h-[44px] sm:min-h-[32px] text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Monitor className="h-3.5 w-3.5 text-primary" />
                <span>{t.certs_catalog_back_desktop}</span>
              </Link>
            </div>
          </div>

          <CertificatesSection certificates={certificates} standalone />
        </OSWindow>
      </div>
    </div>
  );
}
