# QA & Security Recommendations — MyWebPorto

Dokumen ini berisi daftar aksi perbaikan terurut berdasarkan **urgensi, dampak, dependensi, dan risiko implementasi** sebagai tindak lanjut atas temuan pada [SECURITY-OVERVIEW.md](file:///d:/Projects/My%20Web%20Porto/docs/qa/SECURITY-OVERVIEW.md) dan [QA-REPORT.md](file:///d:/Projects/My%20Web%20Porto/docs/qa/QA-REPORT.md).

> **Pembaruan Status (2026-12-19, basis `origin/main` `15a63a8`):** Seluruh aksi **`ACT-01` s.d. `ACT-10`** telah diimplementasikan dan terverifikasi lulus pada suite offline/hermetic (`tsc`, `eslint`, `71/71` berkas `770 passed | 3 skipped` di `vitest`, `docs:check` `71 berkas / 771 tes`, `pnpm audit --prod` `0 vulnerabilities`, `next build` `90/90`). Tersisa **`ACT-11`** untuk jadwal verifikasi live DB / produksi / opsional hygiene.

---

## Kategori Prioritas

1. **Release Blockers (Segera Perbaiki Sebelum Rilis Berikutnya):** `ACT-01` s.d. `ACT-03`
2. **Near-Term Improvements (Perbaikan Jangka Pendek):** `ACT-04` s.d. `ACT-09`
3. **Optional / Hygiene Investments:** `ACT-10` s.d. `ACT-11`

---

## Matriks Aksi Terurut

| ID | Tipe | Temuan Terkait | Modul Terdampak | Alasan Teknis | Hasil yang Diharapkan | Status |
|---|---|---|---|---|---|---|
| **ACT-01** | `Fix` | `QA-01` | `whatsapp-order.ts`, `order-tracker-modal.tsx`, `cart-dialog.tsx`, `wa-knowledge.ts`, `ai-engine.ts` | Regex 4-char memotong invoice 6-char baru dan memblokir `recent_invoices` di `localStorage` | Mendukung format lama (4-char) maupun baru (4–8 char) tanpa 404 | **Done** (`tests/order-security.test.ts`) |
| **ACT-02** | `Fix` | `QA-02` | `src/components/public/cart-dialog.tsx` | `createOrder()` yang gagal diabaikan klien, memicu invoice palsu & `clearCart()` | Error server ditampilkan via `toast.error`, keranjang utuh, batal redirect | **Done** |
| **ACT-03** | `Hardening` | `SEC-01` | `src/lib/url-safety.ts`, `validations.ts`, `order-actions.ts`, `order-detail-dialog.tsx`, `order-tracker-client.tsx` | `paymentProofUrl` pada `createOrder` tidak tervalidasi dan dirender langsung | `createOrder` hanya izinkan `/api/media/<id>`; `projectUrl` & UI tervalidasi aman | **Done** (`tests/order-security.test.ts`) |
| **ACT-04** | `Hardening` | `SEC-05` | `pnpm-workspace.yaml`, `package.json`, `pnpm-lock.yaml`, `package-lock.json` | `pnpm audit --prod` mendeteksi 2 CVE `high` (`ws <8.23.0`, `zod <4.6.6`) | `pnpm audit --prod` keluar kode `0` (`0 vulnerabilities found`) | **Done** (`pnpm audit --prod`) |
| **ACT-05** | `Hardening` | `SEC-03` | `src/lib/url-safety.ts`, `mini-markdown.ts`, `components/public/mini-markdown.tsx`, `formatted-text.tsx` | Tautan markdown `[label](url)` belum menyaring skema berbahaya (`javascript:`, `data:`) | Hanya `http:`, `https:`, `/`, `#`, `mailto:`, `tel:` jadi link `<a>` | **Done** (`tests/mini-markdown.test.ts`) |
| **ACT-06** | `Hardening` | `SEC-04`, `SEC-07` | `src/lib/actions.ts`, `order-actions.ts`, `src/proxy.ts`, `src/app/admin/{,services,products,testimonials,certificates}/page.tsx` | Getter katalog publik me-return item `published: false`; nama penuh di lookup publik; `/api/admin/*` vs 404 | Item `published: false` admin-only; `maskName` aktif; `uploadPaymentProof` atomik; `/api/admin` diproteksi `proxy.ts` | **Done** (`tests/order-security.test.ts`, `tests/reorder-actions.test.ts`) |
| **ACT-07** | `Hardening` | `SEC-02`, `SEC-06` | `src/lib/client-ip.ts`, semua route/action rate-limit, `.env.example`, `src/lib/env.ts` | `cf-connecting-ip` dapat dipalsukan di Vercel; `VISITOR_SALT` tidak ada di `.env.example` | Ekstraksi IP terpusat & `VISITOR_SALT` + `TRUST_CLOUDFLARE_PROXY` terdokumentasi | **Done** (`tests/audit-remediation-fixes.test.ts`) |
| **ACT-08** | `Fix` | `QA-03` | `src/app/api/indexnow/route.ts`, `src/lib/actions.ts` (`deleteProduct`) | Ping IndexNow mengabaikan `/toko`, `/sertifikat`, `/narasumber`, dan 10 halaman layanan | Seluruh rute publik utama ikut tersubmit ke IndexNow | **Done** |
| **ACT-09** | `Revision` | `QA-04`, `QA-05` | `src/db/index.ts`, `src/app/api/media/[id]/route.ts`, `src/lib/actions.ts` | `isDbConnected` crash pada env pendek; media CDN tanpa `Vary`; mutasi `DUMMY_*` in-place | Init DB aman thd `DATABASE_URL="off"`, header `Vary: User-Agent`, dan `DUMMY_*` immutable | **Done** |
| **ACT-10** | `Update` | `SEC-07`, `QA-05` | `SECURITY.md`, `README.md`, `PRD_MyWebPorto.md`, `src/lib/system-status.ts`, `src/db/index.ts` | Drift klaim SVG di `SECURITY.md`, contoh invoice 4-char, migrasi `0000–0010`, referensi `middleware.ts` | Dokumentasi dan `/admin/system` sinkron dengan kode (`pnpm docs:check` lulus) | **Done** |
| **ACT-11** | `Upgrade` | Remaining Gaps | `graphify-out/`, CI/workflow lockfile, suite live DB RLS check | Graphify repo stale; dual lockfile; 3 test live-DB & E2E `/admin` perlu lingkungan live | Jalankan `pnpm test`/`check:media` dgn DB live, `check:prod`, dan opsional refresh `graphify-out` | **Pending (Opsional / Live Env)** |

---

## Detail Rencana Implementasi & Acceptance Test

### `ACT-01` — Perbaiki Regex Invoice 4/6-Karakter di UI Toko
- **Prasyarat:** Tidak ada.
- **Langkah:**
  1. Ekstrak satu konstanta/helper bersama (mis. `INVOICE_CODE_RE = /\bINV-\d{8}-[A-Z0-9]{4,8}\b/i` di `src/lib/whatsapp-order.ts`) agar konsisten dengan `wa-knowledge.ts`.
  2. Pakai helper tersebut di `order-tracker-modal.tsx` (`recordRecentInvoice`, `loadRecentInvoices`, `lookupInvoice`) dan `cart-dialog.tsx` (`handleTrackSubmit`).
  3. Perbarui placeholder/contoh di UI (`INV-DDMMYYYY-XXXXXX`).
- **Risiko & Kompatibilitas:** Rendah; regex `{4,8}` tetap kompatibel dengan invoice lama 4 karakter di database.
- **Acceptance Test:** Tambah unit test pada helper regex invoice untuk 4-char, 6-char, dan format invalid; verifikasi `OrderTrackerModal` & `CartDialog` menerima `INV-18122026-A1B2C3` secara utuh.

### `ACT-02` — Tangani Kegagalan `createOrder()` Secara Eksplisit di `CartDialog`
- **Prasyarat:** Tidak ada.
- **Langkah:**
  1. Di `src/components/public/cart-dialog.tsx` setelah `await createOrder(...)`: periksa `if (!orderRes.success || !orderRes.invoiceNumber)`.
  2. Bila gagal, tampilkan `toast.error(orderRes.error || ...)` dan `return` **sebelum** `clearCart()`, `handleClose()`, dan `router.push()`.
- **Risiko & Kompatibilitas:** Rendah; tidak mengubah skema DB atau API server.
- **Acceptance Test:** Simulasikan `createOrder` mengembalikan `{ success: false, error: "Stok habis" }` → pastikan keranjang tidak kosong dan browser tetap di modal checkout dengan pesan error.

### `ACT-03` — Validasi Ketat `paymentProofUrl` pada Checkout & Rendering Bukti Bayar
- **Prasyarat:** Tidak ada.
- **Langkah:**
  1. Di `src/lib/validations.ts` (`CreateOrderInputSchema`), tolak URL eksternal pada `paymentProofUrl` (wajib kosong atau cocok `/^\/api\/media\/[0-9a-f-]{36}$/i`, atau hapus field dari payload `createOrder`).
  2. Tambahkan sanitasi `isSafeProofUrl` sebelum merender `<a href>` / `<img src>` / `window.open` di `OrderDetailDialog` dan `OrderTrackerClient`.
- **Risiko & Kompatibilitas:** Rendah; cek apakah ada alur checkout yang mengirim `paymentProofUrl` saat pembuatan order (di `CartDialog`, `paymentProofUrl` tidak dikirim saat `createOrder`, selalu diunggah belakangan di `/order/[invoice]`).
- **Acceptance Test:** Tambah kasus uji di `tests/order-security.test.ts` yang memverifikasi penolakan `javascript:alert(1)` dan `https://evil.example/pixel.png`.

### `ACT-04` — Tambal `ws` dan `zod` Sub-Dependensi via Overrides
- **Prasyarat:** Backup lockfile / uji kompatibilitas build & tes setelah update.
- **Langkah:**
  1. Tambahkan/perbarui `overrides` di `package.json`: `"ws": ">=8.23.0"` (dan pastikan `zod` terselesaikan ke `>=4.6.6` di seluruh sub-tree).
  2. Sinkronkan lockfile kanonik (`npm install` / `pnpm install`).
  3. Pastikan `tests/whatsapp-bot-knowledge.test.ts`, `pnpm build`, dan `pnpm test` tetap hijau.
- **Risiko & Kompatibilitas:** Sedang (sub-dependency `ws` di dalam `@whiskeysockets/baileys` `rc14` perlu diuji inisialisasi/import-nya). Rollback mudah dengan mengembalikan `package.json` & lockfile.
- **Acceptance Test:** `pnpm audit --prod` keluar dengan kode `0` (`0 vulnerabilities found`) dan `pnpm build` + `pnpm test` lulus.

### `ACT-05` — Allowlist Skema URL Markdown (`MiniMarkdown` & `FormattedText`)
- **Prasyarat:** Tidak ada.
- **Langkah:**
  1. Tambahkan fungsi `isSafeHref(url: string)` yang hanya mengizinkan `https://`, `http://`, `/`, `#`, atau `mailto:`.
  2. Gunakan pada `parseInline` (`src/lib/mini-markdown.ts`) dan `renderInline` (`src/components/public/formatted-text.tsx`); URL di luar daftar jatuh ke node teks biasa.
- **Risiko & Kompatibilitas:** Sangat rendah.
- **Acceptance Test:** Tambah test unit di `tests/mini-markdown.test.ts` untuk `javascript:`, `vbscript:`, dan `data:text/html`.

### `ACT-06` — Isolasi Data Unpublished di Public Server Actions, Masking Nama, & Guard Atomik Upload Bukti
- **Prasyarat:** Pastikan seluruh caller `/admin/*` meneruskan opsi admin.
- **Langkah:**
  1. Pada `getServices`, `getProducts`, `getTestimonials`, `getCertificates` (`src/lib/actions.ts`), tambahkan `{ includeUnpublished?: boolean }` dengan `verifyAdmin()` dan filter `isPublished` secara default untuk pemanggil publik.
  2. Update `src/app/admin/{services,products,testimonials,certificates}/page.tsx` (atau komponen pemanggilnya) untuk meneruskan `{ includeUnpublished: true }`.
  3. Pada `uploadPaymentProof` (`src/lib/order-actions.ts:995`), tambahkan kondisi `and(eq(schema.orders.id, order.id), or(isNull(schema.orders.paymentProofUrl), eq(schema.orders.paymentProofUrl, "")))` dan cek `.returning()` agar upload paralel tidak menimpa bukti pertama.
  4. Pertimbangkan penyamaran `customerName` pada `maskPublicOrderPii` dan `detectAndLookupInvoice`.
- **Risiko & Kompatibilitas:** Sedang — jika satu komponen admin lupa meneruskan `{ includeUnpublished: true }`, item draf tidak akan terlihat di panel admin. Rollout wajib disertai pengecekan semua pemanggil `getServices`/`getProducts`/`getTestimonials`/`getCertificates`.
- **Acceptance Test:** Tambah unit test yang memanggil 4 getter tanpa argumen saat ada data `published: false` dan memverifikasi data tersebut tersaring.

### `ACT-07` — Hardening Ekstraksi IP Rate-Limit & `VISITOR_SALT`
- **Prasyarat:** Pastikan konfigurasi reverse proxy produksi diketahui (Vercel vs Cloudflare proxy vs VPS Nginx).
- **Langkah:**
  1. Buat satu helper terpusat `getClientIp(headers)` untuk seluruh API routes & Server Actions (menghindari duplikasi 6 copy berbeda).
  2. Di Vercel tanpa Cloudflare di depannya, jangan memprioritaskan `cf-connecting-ip` kecuali `process.env.TRUST_CLOUDFLARE_PROXY === "true"`.
  3. Tambahkan `VISITOR_SALT` ke `.env.example` dan peringatan di `src/lib/env.ts` (`getEnvIssues()`).
- **Risiko & Kompatibilitas:** Rendah; fallback aman ke `"unknown"` bila header tidak ada.
- **Acceptance Test:** Unit test pada `getClientIp` memverifikasi bahwa `cf-connecting-ip` diabaikan ketika `TRUST_CLOUDFLARE_PROXY` tidak aktif.

### `ACT-08` — Sinkronkan URL Default IndexNow (`deleteProduct` & `/api/indexnow`)
- **Prasyarat:** Tidak ada.
- **Langkah:**
  1. Di `src/app/api/indexnow/route.ts:100-108`, tambahkan `${host}/toko`, `${host}/sertifikat`, `${host}/narasumber`, dan 10 rute layanan dari sumber data bersama (`src/lib/landing-pages.ts`).
  2. Di `src/lib/actions.ts:1462` (`deleteProduct`), ikut sertakan `catalogUrl("toko")`.
- **Risiko & Kompatibilitas:** Sangat rendah.
- **Acceptance Test:** Unit test memastikan daftar URL default IndexNow selaras dengan rute statis/katalog utama di `sitemap.ts`.

### `ACT-09` — Perbaiki Guard `src/db/index.ts`, `Vary: User-Agent` di `/api/media/[id]`, & Immutability `DUMMY_*`
- **Prasyarat:** Tidak ada.
- **Langkah:**
  1. Di `src/db/index.ts`: hanya gunakan `process.env.DATABASE_URL` untuk `postgres()` apabila `isDbConnected` (atau format URL valid `postgres(s)://`); jika tidak, gunakan dummy URL aman agar `DATABASE_URL="off"` tidak melempar `TypeError: Invalid URL`.
  2. Di `src/app/api/media/[id]/route.ts`: tambahkan `"Vary": "User-Agent"` saat memilih respons berbasis `isSocialCrawler` (atau pisahkan ke `?fmt=jpeg` di tag `og:image`).
  3. Di `src/lib/actions.ts`: hapus mutasi langsung terhadap array `DUMMY_*` dan baca/tulis lewat `local-store.ts` saja.
- **Risiko & Kompatibilitas:** Rendah; menguji ulang `tests/og-scrape-headers.test.ts` & `tests/database-rls.test.ts`.
- **Acceptance Test:** Menjalankan `DATABASE_URL="off" pnpm test` tidak lagi melempar `TypeError: Invalid URL` di `src/db/index.ts`.

### `ACT-10` — Sinkronkan `SECURITY.md`, `system-status.ts`, Komentar `db/index.ts`, & Docs
- **Prasyarat:** Keputusan pemilik apakah SVG tetap diizinkan (dengan CSP sandbox) atau dinonaktifkan di `storage.ts`.
- **Langkah:**
  1. Perbarui `SECURITY.md §2 & §3.2` agar sesuai perilaku `storage.ts` (atau cabut `image/svg+xml` dari `ALLOWED_IMAGE_MIMES` jika tidak diperlukan).
  2. Perbarui `src/lib/system-status.ts` (migrasi `0000–0014`, `src/proxy.ts`), komentar `src/db/index.ts` (`max: 4`, `idle_timeout: 20`), dan contoh format invoice 6-char di `PRD_MyWebPorto.md` / `README.md`.
- **Risiko & Kompatibilitas:** Nol (hanya dokumentasi dan teks diagnostik).
- **Acceptance Test:** `pnpm docs:check` lulus dan peninjauan silang teks tidak menunjukkan kontradiksi.

### `ACT-11` — Konsolidasi Lockfile, Refresh Graphify, & Jadwal Verifikasi Live DB / Admin
- **Prasyarat:** Akses DB staging/live terisolasi & kredensial test Clerk (jika ingin menjalankan E2E admin).
- **Langkah:**
  1. Tetapkan satu package manager & lockfile kanonik (sekarang CI & `Dockerfile` memakai `npm ci` + `package-lock.json`, sedangkan workspace lokal memakai `pnpm` dengan `pnpm-lock.yaml` yang di-gitignore—selaraskan agar tidak terjadi drift versi).
  2. Perbarui `graphify-out/` proyek setelah perbaikan `ACT-01..ACT-10` selesai.
  3. Jalankan `pnpm test` + `pnpm check:media` dengan `DATABASE_URL` live untuk memverifikasi 3 live DB gate yang ter-skip di audit offline, serta `pnpm check:prod` & `node scripts/check-clerk-login.mjs` setelah deploy.
- **Acceptance Test:** `graph_audit.py` melaporkan status `current`, dan seluruh test live DB + prod health lulus.
