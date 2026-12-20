"use client";

import { useEffect } from "react";
import { ANALYTICS_OPTOUT_KEY } from "@/lib/analytics-optout";

/**
 * Memasang penanda opt-out analytics di perangkat yang membuka admin,
 * agar kunjungan pemeriksaan pemilik/cloud browser verifikasi tidak
 * mengotori angka pengunjung publik.
 */
export default function AnalyticsOptOutMarker() {
  useEffect(() => {
    try {
      window.localStorage.setItem(ANALYTICS_OPTOUT_KEY, "1");
    } catch {
      // storage nonaktif: cookie di bawah tetap jadi penanda
    }
    document.cookie = `${ANALYTICS_OPTOUT_KEY}=1; path=/; max-age=${365 * 24 * 60 * 60}; SameSite=Lax`;
  }, []);
  return null;
}
