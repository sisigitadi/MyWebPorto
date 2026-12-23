"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * Tombol Hubungkan Search Console.
 *
 * Sengaja tautan <a> biasa, BUKAN form: CSP situs memasang
 * `form-action 'self'`, dan browser menegakkannya juga pada rantai
 * redirect hasil submit form — form GET ke /api/admin/gsc-oauth/start
 * yang me-redirect ke accounts.google.com diblokir diam-diam
 * (klik tidak navigasi, tidak ada error tampil; kejadian 23 Des 2026).
 * Navigasi tautan tidak tunduk form-action.
 *
 * Klik menampilkan status memuat; bila sesudah 8 detik halaman masih
 * di sini (navigasi gagal/diblokir), pesan error tampil jelas dengan
 * tautan coba lagi — tidak pernah diam.
 */
export function GscConnectButton() {
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function handleClick() {
    setFailed(false);
    setLoading(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setLoading(false);
      setFailed(true);
    }, 8000);
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <Button asChild variant="outline" size="sm" className="min-h-11">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- route handler yang redirect ke Google; navigasi dokumen penuh wajib, bukan transisi client Link */}
        <a
          href="/api/admin/gsc-oauth/start"
          onClick={handleClick}
          aria-disabled={loading}
          className={loading ? "pointer-events-none opacity-60" : undefined}
        >
          {loading ? "Membuka layar izin Google…" : "Hubungkan Search Console"}
        </a>
      </Button>
      {failed ? (
        <span role="alert" className="w-full font-medium text-destructive">
          Layar izin Google tidak terbuka. Coba klik tombolnya sekali lagi;
          bila tetap diam, muat ulang halaman ini lalu coba lagi.
        </span>
      ) : null}
    </span>
  );
}
