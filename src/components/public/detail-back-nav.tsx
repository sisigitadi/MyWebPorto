import Link from "next/link";
import { ArrowLeft, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * SATU-SATUNYA pola navigasi kembali untuk semua halaman detail publik
 * (layanan, narasumber, proyek, artikel, produk, order, dialog sertifikat).
 * Aturan tegasnya ada di docs/UI_UX_RULES.md — jangan buat salinan inline.
 *
 * Selalu dua tombol:
 *  1. "Kembali ke Desktop OS" -> "/"
 *  2. "Kembali ke Semua {X}"  -> katalog bila ada, anchor beranda bila tidak
 *     (layanan: /#layanan karena tidak ada hub /layanan; sertifikat: tutup dialog).
 *
 * Bar sticky ber-background (pola detail proyek) supaya tombol tidak hilang
 * saat scroll dan konten tidak melintas di belakang tombol. Label 3 tingkat:
 * penuh (md), sedang (sm), pendek (<sm); aria-label selalu label penuh.
 * Target sentuh 44px di HP, 36px mulai md.
 */
export interface DetailBackNavProps {
  isEn: boolean;
  /** Target tombol kedua. Abaikan bila onBack diisi (dialog). */
  backHref?: string;
  /** Label penuh tombol kedua, mis. "Kembali ke Semua Layanan". */
  backLabel: string;
  /** Label sedang (sm), mis. "Semua Layanan". Default: backLabel. */
  backLabelMedium?: string;
  /** Label pendek (<sm), mis. "Layanan". Default: backLabelMedium/backLabel. */
  backLabelShort?: string;
  /** Untuk dialog: tombol kedua menjalankan aksi (menutup), bukan navigasi. */
  onBack?: () => void;
  /** Aksi kanan opsional (Bagikan/Keranjang di detail produk). */
  trailing?: React.ReactNode;
  /** "dialog" = header tetap di dalam dialog, bukan bar sticky halaman. */
  variant?: "page" | "dialog";
}

const BTN =
  "vt-btn vt-btn-chrome min-h-[44px] md:min-h-[36px] px-2 sm:px-3 py-2 font-mono text-xs font-bold gap-1 cursor-pointer shrink-0";

function TieredLabel({
  full,
  medium,
  short,
}: {
  full: string;
  medium: string;
  short: string;
}) {
  return (
    <>
      <span className="hidden md:inline">{full}</span>
      <span className="hidden sm:inline md:hidden">{medium}</span>
      <span className="sm:hidden">{short}</span>
    </>
  );
}

export function DetailBackNav({
  isEn,
  backHref,
  backLabel,
  backLabelMedium,
  backLabelShort,
  onBack,
  trailing,
  variant = "page",
}: DetailBackNavProps) {
  const desktopFull = isEn ? "Back to Desktop OS" : "Kembali ke Desktop OS";
  const medium = backLabelMedium ?? backLabel;
  const short = backLabelShort ?? medium;

  const backInner = (
    <>
      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
      <TieredLabel full={backLabel} medium={medium} short={short} />
    </>
  );

  return (
    <div
      className={
        variant === "dialog"
          ? "shrink-0 px-3 sm:px-4 py-2 pr-14 bg-[var(--vt-paper)] border-b border-border/60 flex items-center justify-between gap-1.5 sm:gap-2"
          : "sticky top-0 z-20 -mx-2 sm:mx-0 px-2 sm:px-0 py-2 bg-[var(--vt-paper)]/95 backdrop-blur border-b border-border/60 flex items-center justify-between gap-1.5 sm:gap-2"
      }
    >
      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
        <Button asChild size="sm" className={BTN}>
          <Link href="/" aria-label={desktopFull}>
            <Monitor className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <TieredLabel full={desktopFull} medium="Desktop OS" short="Desktop" />
          </Link>
        </Button>
        {onBack ? (
          <Button
            type="button"
            size="sm"
            onClick={onBack}
            aria-label={backLabel}
            className={`${BTN} border-primary/30`}
          >
            {backInner}
          </Button>
        ) : (
          <Button asChild size="sm" className={`${BTN} border-primary/30`}>
            <Link href={backHref ?? "/"} aria-label={backLabel}>
              {backInner}
            </Link>
          </Button>
        )}
      </div>
      {trailing ? (
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">{trailing}</div>
      ) : null}
    </div>
  );
}
