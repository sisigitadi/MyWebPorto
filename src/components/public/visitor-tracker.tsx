"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ANALYTICS_OPTOUT_KEY, hasAnalyticsOptOut } from "@/lib/analytics-optout";
import { isRecordableClick } from "@/lib/click-filter";

/**
 * Pelacak kunjungan publik yang hemat resource (UU PDP Friendly, tanpa cookies).
 * Menggunakan requestIdleCallback dan navigator.sendBeacon agar tidak membebani main thread.
 * Dilengkapi deduplikasi sesi browser agar tidak membebani server saat navigasi berulang.
 */
export default function VisitorTracker() {
  const pathname = usePathname();

  useEffect(() => {
    // Lewati pelacakan pada rute internal admin atau api
    if (!pathname || pathname.startsWith("/admin") || pathname.startsWith("/api")) {
      return;
    }

    // Perangkat pemilik/admin (pernah membuka /admin): jangan catat.
    try {
      if (
        hasAnalyticsOptOut(
          window.localStorage.getItem(ANALYTICS_OPTOUT_KEY),
          document.cookie
        )
      ) {
        return;
      }
    } catch {
      // storage nonaktif: lanjut seperti pengunjung biasa
    }

    // Deduplikasi per sesi browser (10 menit per path)
    const sessionKey = `vtr_hit_${pathname}`;
    try {
      const lastHit = window.sessionStorage.getItem(sessionKey);
      const now = Date.now();
      if (lastHit && now - Number(lastHit) < 10 * 60 * 1000) {
        return;
      }
      window.sessionStorage.setItem(sessionKey, String(now));
    } catch {
      // Abaikan jika storage dinonaktifkan di peramban privat
    }

    const payload = JSON.stringify({
      path: pathname,
      referrer: typeof document !== "undefined" ? document.referrer : "",
      connection:
        typeof navigator !== "undefined" && "connection" in navigator
          ? (navigator as unknown as { connection?: { effectiveType?: string } })?.connection?.effectiveType
          : undefined,
    });

    const sendHit = () => {
      try {
        const blob = new Blob([payload], { type: "application/json" });
        if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
          navigator.sendBeacon("/api/visitor-hit", blob);
        } else {
          fetch("/api/visitor-hit", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: payload,
            keepalive: true,
            credentials: "omit",
          }).catch(() => {});
        }
      } catch {
        // Abaikan kegagalan jaringan di sisi klien
      }
    };

    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      const idleId = (
        window as unknown as {
          requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number;
        }
      ).requestIdleCallback(sendHit, { timeout: 2000 });

      return () => {
        if ("cancelIdleCallback" in window) {
          (window as unknown as { cancelIdleCallback: (id: number) => void }).cancelIdleCallback(idleId);
        }
      };
    } else {
      const timer = setTimeout(sendHit, 1200);
      return () => clearTimeout(timer);
    }
  }, [pathname]);


  // Pencatatan klik berarti: Beli toko, CTA/email layanan, klik keluar
  // artikel, membuka proyek/sertifikat. Server yang menentukan arti klik
  // (classifyClick) agar aturan tidak dobel di klien.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      try {
        const anchor = (event.target as HTMLElement | null)?.closest?.("a[href], [data-analytics-event]");
        if (!anchor) return;
        const href = anchor.getAttribute("href") || window.location.pathname;
        if (!href || href.startsWith("#")) return;
        // Navigasi biasa tidak dikirim: server akan membuangnya juga,
        // tetapi beacon-nya tetap memanggil function (Fluid Active CPU).
        if (
          !isRecordableClick({
            sourcePath: window.location.pathname,
            href,
            dataEvent: anchor.getAttribute("data-analytics-event"),
          })
        ) {
          return;
        }
        if (window.location.pathname.startsWith("/admin")) return;
        if (
          hasAnalyticsOptOut(
            window.localStorage.getItem(ANALYTICS_OPTOUT_KEY),
            document.cookie
          )
        ) {
          return;
        }
        const payload = JSON.stringify({
          sourcePath: window.location.pathname,
          href,
          dataEvent: anchor.getAttribute("data-analytics-event") || undefined,
          dataSection: anchor.getAttribute("data-analytics-section") || undefined,
          dataItem: anchor.getAttribute("data-analytics-item") || undefined,
          itemLabel: anchor.getAttribute("data-analytics-label") || undefined,
        });
        const blob = new Blob([payload], { type: "application/json" });
        if (typeof navigator.sendBeacon === "function") {
          navigator.sendBeacon("/api/analytics-event", blob);
        } else {
          fetch("/api/analytics-event", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: payload,
            keepalive: true,
            credentials: "omit",
          }).catch(() => {});
        }
      } catch {
        // Pencatatan tidak boleh mengganggu klik pengunjung.
      }
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
