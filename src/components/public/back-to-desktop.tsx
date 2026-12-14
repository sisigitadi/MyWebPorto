import Link from "next/link";
import { Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Tombol kembali ke Desktop OS untuk halaman layanan/offer.
 * Pola sama dengan nav bar detail proyek/artikel (vt-btn-chrome + Monitor),
 * sticky agar tetap terlihat saat halaman panjang di-scroll.
 * Wrapper pointer-events-none supaya area kosongnya tidak menghalangi klik.
 */
export function BackToDesktop({ isEn }: { isEn: boolean }) {
  return (
    <div className="sticky top-2 z-20 flex pointer-events-none">
      <Button
        asChild
        size="sm"
        className="vt-btn vt-btn-chrome min-h-[44px] px-3 py-2 font-mono text-xs font-bold gap-1.5 cursor-pointer shrink-0 pointer-events-auto"
      >
        <Link href="/" aria-label={isEn ? "Back to Desktop OS" : "Kembali ke Desktop OS"}>
          <Monitor className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          <span className="hidden sm:inline">
            {isEn ? "Back to Desktop OS" : "Kembali ke Desktop OS"}
          </span>
          <span className="sm:hidden">Desktop OS</span>
        </Link>
      </Button>
    </div>
  );
}
