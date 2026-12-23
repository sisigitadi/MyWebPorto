"use client";

import Link from "next/link";
import { Mail, ShieldCheck } from "lucide-react";
import { useDocumentTitle, useTranslation } from "@/lib/i18n";
import { OSWindow } from "@/components/public/os/os-window";
import { DetailBackNav } from "@/components/public/detail-back-nav";
import {
  PRIVACY_EMAIL,
  PRIVACY_INTRO_EN,
  PRIVACY_INTRO_ID,
  PRIVACY_SECTIONS,
  PRIVACY_UPDATED_EN,
  PRIVACY_UPDATED_ID,
} from "@/lib/privacy-content";

export function PrivacyContent() {
  const { language } = useTranslation();
  useDocumentTitle("Kebijakan Privasi", "Privacy Policy");
  const isEn = language === "en";

  return (
    <div className="py-4 sm:py-8 md:py-14 relative overflow-hidden vt-crt-on">
      <div className="max-w-6xl mx-auto px-2 sm:px-6 space-y-4 sm:space-y-6">
        <DetailBackNav
          isEn={isEn}
          backHref="/#kontak"
          backLabel={isEn ? "Back to Contact" : "Kembali ke Kontak"}
          backLabelMedium={isEn ? "Contact" : "Kontak"}
          backLabelShort={isEn ? "Contact" : "Kontak"}
        />
        <OSWindow
          id="privasi"
          title="SigitOS_Explorer :: https://sigitadi.id/privasi"
          icon={<ShieldCheck className="h-4 w-4 text-amber-300" />}
          statusText={
            isEn
              ? "Privacy policy | Visitor data is not sold"
              : "Kebijakan privasi | Data pengunjung tidak dijual"
          }
        >
          <div className="space-y-8 max-w-3xl">
            <nav aria-label="Breadcrumb" className="text-[11px] font-mono text-muted-foreground">
              <Link href="/" className="hover:underline font-bold inline-flex items-center min-h-[44px] sm:min-h-0">
                {isEn ? "Home" : "Beranda"}
              </Link>
              {" / "}
              <span aria-current="page">{isEn ? "Privacy Policy" : "Kebijakan Privasi"}</span>
            </nav>

            <section className="space-y-3">
              <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-primary">
                {isEn ? "Privacy // sigitadi.id" : "Privasi // sigitadi.id"}
              </p>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold font-display tracking-tight break-words text-[var(--vt-ink)] leading-tight">
                {isEn ? "Privacy Policy" : "Kebijakan Privasi"}
              </h1>
              <p className="text-xs font-mono text-muted-foreground">
                {isEn
                  ? `Last updated: ${PRIVACY_UPDATED_EN}`
                  : `Terakhir diperbarui: ${PRIVACY_UPDATED_ID}`}
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {isEn ? PRIVACY_INTRO_EN : PRIVACY_INTRO_ID}
              </p>
            </section>

            {PRIVACY_SECTIONS.map((section) => (
              <section key={section.titleId} className="space-y-2">
                <h2 className="text-lg font-bold font-heading text-[var(--vt-ink)]">
                  {isEn ? section.titleEn : section.titleId}
                </h2>
                {(isEn ? section.bodyEn : section.bodyId).map((paragraph) => (
                  <p key={paragraph} className="text-sm leading-relaxed text-muted-foreground">
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}

            <section className="space-y-3">
              <h2 className="text-lg font-bold font-heading text-[var(--vt-ink)]">
                {isEn ? "Contact" : "Kontak"}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {isEn
                  ? "For privacy questions or requests about your data, email me at:"
                  : "Untuk pertanyaan privasi atau permintaan terkait data Anda, email saya di:"}
              </p>
              <a
                href={`mailto:${PRIVACY_EMAIL}?subject=${encodeURIComponent(
                  isEn ? "Privacy question" : "Pertanyaan privasi"
                )}`}
                className="vt-btn vt-btn-chrome px-4 py-2.5 min-h-[44px] text-sm font-bold inline-flex items-center justify-center gap-1.5 break-all"
              >
                <Mail className="h-4 w-4" /> {PRIVACY_EMAIL}
              </a>
            </section>
          </div>
        </OSWindow>
      </div>
    </div>
  );
}
