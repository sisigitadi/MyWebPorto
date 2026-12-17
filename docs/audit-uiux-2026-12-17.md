# Laporan Audit UI/UX Menyeluruh — 17 Desember 2026

Ruang lingkup: semua halaman publik (beranda/Desktop OS, 12 layanan,
katalog + detail proyek/artikel/toko/sertifikat, order, offline,
sign-in), semua window/dialog/modal, chrome OS, dan admin.
Basis: main `ae62e16` (PR #253). Standar hasil audit:
`docs/UI_UX_RULES.md`.

## Temuan utama (yang memicu audit)

1. **Layanan tanpa tombol kembali ke daftar** — 12 halaman
   layanan/narasumber hanya punya "Kembali ke Desktop OS" melayang
   tanpa bar; tidak ada "Kembali ke Semua Layanan".
2. **Window detail sertifikat terlalu besar** — dialog 672px/92dvh,
   paling besar di situs (dialog lain 512–576px/90dvh), terasa
   memenuhi layar dan tidak sekeluarga dengan detail lain.

## Temuan lain

- Target "semua X" tidak konsisten: proyek ke katalog, artikel ke
  anchor `/#artikel`, toko/order ke anchor `/#produk` padahal katalog
  `/artikel` dan `/toko` ada; label artikel "Daftar Artikel" dan label
  katalog "Kembali ke Menu Desktop"/"Kembali ke Desktop" menyimpang.
- Sticky tidak seragam: proyek bar penuh (benar), layanan tombol
  melayang, artikel/toko/order tidak sticky (tombol hilang saat scroll).
- Anchor beranda di mobile berisiko tidak menggeser scroller dalam
  (`switchApp` saja), sehingga `/#layanan` bisa mendarat di profil.
- Tombol close dialog hanya ikon 16px; beberapa tombol toko/modal
  dan input checkout di bawah 44px di HP.
- Kartu produk: aspek media beranda 16/10 vs katalog 16/9, grid
  katalog `gap-5`, judul kartu katalog lebih kecil dari beranda.
- Tidak ada `not-found.tsx`/`error.tsx`: 404 jatuh ke halaman
  default Next.js tanpa branding dan jalan pulang.
- Start menu mobile menimpa taskbar 4px (`bottom-10` vs taskbar 44px).
- Sisa yang dicatat untuk putaran berikut (tidak diubah sekarang):
  token z-order chrome/modal, dua implementasi Start menu,
  target sentuh admin, label statusline/badge hardcode Inggris,
  eyebrow/address-bar beranda vs katalog.

## Revisi yang dikerjakan

- Satu komponen `DetailBackNav` untuk semua detail (layanan,
  narasumber, proyek, artikel, produk, order, dialog sertifikat):
  dua tombol, bar sticky ber-background, label 3 tingkat,
  aria-label penuh, 44px/36px. Layanan kini punya
  "Kembali ke Semua Layanan" → `/#layanan` + crumb Layanan.
- Target disamakan: artikel `/artikel`, toko/order `/toko`,
  label katalog semua "Kembali ke Desktop OS",
  artikel "Kembali ke Semua Artikel".
- Dialog sertifikat turun ke tier L: `max-w-xl`, `max-h-[90dvh]`,
  gambar 36/40dvh; close dialog 44/36px.
- Scroll anchor mobile diperbaiki eksplisit; Start mobile tidak
  lagi menimpa taskbar.
- Target sentuh <44px diperbaiki (keranjang/tambah-keranjang toko,
  aksi list katalog, salin di modal bagikan produk, input checkout).
- Kartu katalog diseragamkan (aspek produk 16/10, gap, judul
  `base sm:lg`, ringkasan `xs sm:sm`).
- `not-found.tsx` + `error.tsx` bergaya OS satu template halaman
  sistem.
- Aturan tegas ditulis di `docs/UI_UX_RULES.md`, dirujuk dari
  `DESIGN.md` dan `AGENTS.md`, dikunci asersi regresi di
  `tests/landing-pages.test.ts`.
