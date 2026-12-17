# Aturan UI/UX MyWebPorto (Tegas & Mengikat)

Dokumen ini adalah standar tunggal layout/format/UI/UX sigitadi.id.
Setiap halaman, window, dialog, dan komponen baru WAJIB mengikuti aturan
ini. Penyimpangan hanya boleh bila ditulis alasannya di CHANGELOG pada
commit yang sama. Audit terakhir: 17 Desember 2026
(`docs/audit-uiux-2026-12-17.md`).

## 1. Navigasi kembali (detail)

- SATU komponen: `DetailBackNav`
  (`src/components/public/detail-back-nav.tsx`). DILARANG membuat salinan
  inline tombol kembali di halaman detail mana pun.
- Selalu DUA tombol, urutan tetap:
  1. `Kembali ke Desktop OS` → `/` (ikon Monitor)
  2. `Kembali ke Semua {X}` → katalog bila ada, anchor beranda bila tidak:
     proyek `/proyek`, artikel `/artikel`, toko & order `/toko`,
     layanan + narasumber `/#layanan` (tidak ada hub `/layanan`),
     sertifikat menutup dialog.
- Label Inggris sejajar: `Back to Desktop OS`, `Back to All {X}`.
  DILARANG label menyimpang seperti "Kembali ke Menu Desktop",
  "Kembali ke Desktop", atau "Daftar Artikel".
- Label 3 tingkat: penuh (≥md) / sedang (sm) / pendek (<sm:
  Desktop, Layanan, Proyek, Artikel, Toko, Sertifikat).
  `aria-label` SELALU label penuh.
- Bar sticky pola proyek: `sticky top-0 z-20`, background
  `paper/95` + blur + border-b. DILARANG tombol melayang tanpa bar
  (konten melintas di belakangnya) dan dilarang nav tidak sticky di
  halaman detail panjang. Di dialog, header nav berada DI LUAR area
  scroll (`variant="dialog"`), tidak pernah menutupi teks.
- Breadcrumb halaman layanan: Beranda / Layanan / {nama layanan}.
- Anchor beranda (`/#layanan` dll.) WAJIB benar-benar menggeser
  scroller mobile ke section tujuan, bukan hanya membuka app desktop.

## 2. Ukuran window & dialog (tier tetap)

Dialog publik hanya boleh memakai tier ini, semua `max-h-[90dvh]`,
lebar mobile `calc(100vw-1.5rem)` atau lebih sempit:

| Tier | Lebar | Untuk |
|---|---|---|
| S | `max-w-md` (448px) | konfirmasi, halaman sistem |
| M | `max-w-lg` (512px) | share, pelacak order, form pendek |
| L | `max-w-xl` (576px) | konten visual/transaksi: keranjang, detail sertifikat |

- DILARANG dialog publik lebih lebar dari tier L (`max-w-2xl` ke atas)
  dan dilarang `max-h` di atas `90dvh`. Detail sertifikat = tier L,
  gambar maks `36dvh` (mobile) / `40dvh` (sm).
- Header dialog: judul H2 `text-base font-heading`, nav/close tidak
  menutupi isi; body scroll terpisah (`min-h-0 overflow-y-auto`).
- Tombol close dialog minimal 44px (mobile) / 36px (md).

## 3. Tangga container halaman

Tidak boleh ada lebar container baru di luar tangga ini
(semua `px-2 sm:px-6`, wrapper detail `py-4 sm:py-8 md:py-14`):

- Katalog & halaman layanan/narasumber: `max-w-6xl`
- Detail proyek: `max-w-5xl`
- Detail artikel & produk: `max-w-4xl`
- Order: `max-w-3xl`
- Halaman sistem (404/error/offline/sign-in): `max-w-md`

## 4. Target sentuh

- Semua kontrol interaktif publik: minimal **44px** di HP
  (`min-h-[44px]`, ikon saja juga `min-w-[44px]`), minimal **36px**
  mulai md (`md:min-h-[36px]`). DILARANG lantai 32px dan dilarang
  tombol/input/chip tanpa min-height.
- Input form checkout/kontak/modal juga 44px di HP.
- Badge dan tombol: kata tidak boleh terbelah antarbaris.

## 5. Kartu & katalog

- Grid kartu: `1 / sm:2 / lg:3`, `gap-4 sm:gap-6` di mana-mana.
- Media kartu `aspect-[16/10]` (artikel `16/9` sebagai cover
  editorial; sertifikat `object-contain`, lain `object-cover`).
  Entitas yang sama di beranda dan katalog WAJIB aspek yang sama.
- Isi kartu `p-3 sm:p-4`; judul kartu `text-base sm:text-lg
  font-heading` di beranda DAN katalog; ringkasan `text-xs sm:text-sm`
  clamp 2 baris.
- Judul katalog/section: `text-2xl sm:text-3xl md:text-4xl
  font-extrabold font-display`; ritme section beranda `py-8 md:py-14`.
- Address bar katalog satu baris ringkas; tombol kembali katalog
  labelnya `Kembali ke Desktop OS` (lihat §1).

## 6. Tipografi & label

- Heading yang dibaca manusia: Space Grotesk (`font-display`/
  `font-heading`). Silkscreen hanya logo/chrome OS/titlebar.
- Semua label tampil dwibahasa ID/EN; dilarang hardcode satu bahasa
  untuk badge/CTA/status yang terlihat pengunjung.
- POV tulisan: saya/kami (ID), I/we (EN); nama lengkap hanya di
  title/meta/schema/author/llms.txt.

## 7. Halaman sistem

404, error, offline, sign-in satu template: `max-w-md`, `min-h-dvh`,
safe-area bawah, H1 `text-xl sm:text-2xl font-display`, CTA pulang
44px `Kembali ke Desktop OS`. Dilarang jatuh ke halaman default
framework tanpa branding dan jalan pulang.

## 8. Checklist sebelum merge (wajib)

1. Halaman detail baru memakai `DetailBackNav` dua tombol (§1)?
2. Dialog baru masuk tier S/M/L dan ≤90dvh (§2)?
3. Container masuk tangga §3, target sentuh §4, kartu §5?
4. Label ID/EN lengkap, tidak ada label menyimpang (§6)?
5. Dicek di lebar HP ±390px: tidak ada teks tertutup sticky,
   tidak overflow, tombol tidak terbelah.
6. Asersi regresi ditambah ke test konsistensi
   (`tests/landing-pages.test.ts`) dan CHANGELOG diperbarui.
7. Setelah deploy, halaman live dibuka dan titik yang diubah
   diverifikasi terlihat — merged saja tidak cukup.
