import Link from "next/link";
import { Monitor } from "lucide-react";

/**
 * 404 bergaya OS — satu template halaman sistem (docs/UI_UX_RULES.md):
 * max-w-md, min-h-dvh, H1 text-xl sm:text-2xl, CTA pulang 44px.
 */
export default function NotFound() {
  return (
    <main className="min-h-dvh flex items-center justify-center p-4 pb-[env(safe-area-inset-bottom,0px)]">
      <div className="vt-window w-full max-w-md p-6 sm:p-8 text-center space-y-4">
        <p className="text-[11px] font-mono font-bold tracking-widest text-muted-foreground">
          SIGIT_OS // 404
        </p>
        <h1 className="text-xl sm:text-2xl font-bold font-display text-[var(--vt-ink)]">
          Halaman tidak ditemukan
        </h1>
        <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground">
          Alamat yang dibuka tidak ada di workstation ini. Kembali ke Desktop
          OS untuk membuka profil, layanan, proyek, artikel, dan sertifikat.
        </p>
        <Link
          href="/"
          className="vt-btn vt-btn-chrome inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 font-mono text-xs font-bold"
        >
          <Monitor className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          Kembali ke Desktop OS
        </Link>
      </div>
    </main>
  );
}
