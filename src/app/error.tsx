"use client";

import Link from "next/link";
import { Monitor, RotateCcw } from "lucide-react";

/**
 * Error boundary bergaya OS — template halaman sistem yang sama dengan
 * 404/offline (docs/UI_UX_RULES.md). Detail error tidak ditampilkan ke
 * pengunjung; cukup jalan pulang dan tombol coba lagi.
 */
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="min-h-dvh flex items-center justify-center p-4 pb-[env(safe-area-inset-bottom,0px)]">
      <div className="vt-window w-full max-w-md p-6 sm:p-8 text-center space-y-4">
        <p className="text-[11px] font-mono font-bold tracking-widest text-muted-foreground">
          SIGIT_OS // ERROR
        </p>
        <h1 className="text-xl sm:text-2xl font-bold font-display text-[var(--vt-ink)]">
          Ada yang gagal dimuat
        </h1>
        <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground">
          Coba muat ulang bagian ini. Kalau masih gagal, kembali ke Desktop OS
          dan buka lagi dari sana.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-2">
          <button
            type="button"
            onClick={reset}
            className="vt-btn vt-btn-pink inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 font-mono text-xs font-bold cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Coba Lagi
          </button>
          <Link
            href="/"
            className="vt-btn vt-btn-chrome inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 font-mono text-xs font-bold"
          >
            <Monitor className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Kembali ke Desktop OS
          </Link>
        </div>
      </div>
    </main>
  );
}
