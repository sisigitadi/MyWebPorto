# QA Report — MyWebPorto (`karya-profil-ku`)

## 1. Ringkasan Eksekutif & Metadata Audit

- **Verdict Keseluruhan (Pasca-Remediasi):** **PASS (Hermetic / Offline Verified)** untuk seluruh perbaikan `QA-01`–`QA-05` dan `SEC-01`–`SEC-07` di atas basis `origin/main` (`15a63a8`), serta **NOT RUN** khusus gerbang database live & runtime produksi (dilewati sesuai cakupan uji offline).
- **Tanggal Audit Awal:** 2026-12-18 (Commit `624c575f739b55a1881b2b168119409ffc48914c`)
- **Tanggal Verifikasi Pasca-Remediasi:** 2026-12-19 (Branch `fix/security-qa-remediation-2026-12-19` berbasis `origin/main` `15a63a8`)
- **Lingkungan Uji:** Windows 11, Node.js, pnpm `12.4.2`, Python `3.12.10`, Chrome (Playwright hermetic `127.0.0.1:3000` & `127.0.0.1:3457` tanpa DB & tanpa Clerk).
- **Baseline & Code Map (Graphify):** Snapshot `graphify-out/graph.json` belum di-refresh permanen (tetap di baseline `02fa8fd`; ditandai di `ACT-11`).
- **Keterbatasan Utama:** Verifikasi tetap mode offline/hermetic (`DATABASE_URL=""`) — database live, Clerk live (`/admin/*`), mailer Brevo live, Cloud AI live, WhatsApp Baileys live, dan domain produksi tidak disentuh.

---

## 2. Ringkasan Hasil Gerbang Otomatis (Pasca-Remediasi)

| Gerbang | Perintah | Exit Code | Hasil Terukur Terbaru |
|---|---|---|---|
| Typecheck | `npx tsc --noEmit` | `0` | **0 error TypeScript** |
| Lint | `pnpm lint` | `0` | **0 error, 0 warning** |
| Docs Drift | `pnpm docs:check` | `0` | **OK:** `14 tabel, 71 berkas / 771 tes, migrasi 0000–0014` |
| Unit & Integration (Offline) | `$env:DATABASE_URL=""; pnpm test` | `0` | **71/71 file lulus**, **770 passed**, **3 skipped** (gate live DB di `database-rls.test.ts` & `media-url-audit.test.ts`) |
| Media URL Audit (Offline, `d113c55`) | `$env:DATABASE_URL=""; pnpm check:media` | `0` | **18 passed**, **1 skipped** (live DB) |
| Production Build (`d113c55`) | `$env:DATABASE_URL=""; pnpm build` | `0` | **Next.js 16.4.6 Turbopack sukses**; 90/90 halaman statis tergenerate; 0 error |
| E2E Publik (Hermetic, `624c575`+fix) | `pnpm test:e2e` | `0` | **10/10 passed** (1.7m, `127.0.0.1:3000`) |
| E2E God Mode (Hermetic, `624c575`+fix) | `pnpm test:e2e:godmode` | `0` | **11/11 passed** (1.7m, `127.0.0.1:3457`, local settings) |
| Dependency Audit (Prod) | `pnpm audit --prod` | `0` | **No known vulnerabilities found** (0 High/Critical di dependensi produksi) |
| DB Short-String Resilience | `$env:DATABASE_URL="off"; pnpm vitest run tests/mini-markdown.test.ts tests/order-security.test.ts` | `0` | **29/29 passed** tanpa crash `Invalid URL` di `src/db/index.ts` |
| Live DB & Prod Checks | `check:prod`, `test:e2e:prod`, live RLS | — | **NOT RUN** (dilewati sesuai batasan offline) |

---

## 3. Inventaris Fitur per Aktor & Entry Point

| Aktor | Entry Point / Rute | Fitur & Jalur Dependensi | Bukti / Pengujian | Status |
|---|---|---|---|---|
| **Pengunjung Publik** | `/`, `/proyek`, `/proyek/[slug]`, `/artikel`, `/artikel/[slug]`, `/sertifikat`, `/narasumber`, 10 landing page layanan SEO | Desktop SigitOS (window manager, 4 tema, EN/ID, Ctrl+K), katalog & detail konten, Share Modal + QR, redirect host alias & section path (`proxy.ts`) | Build 70/70 + `test:e2e` (10/10) + `landing-pages`, `narasumber-content`, `section-redirects` tests | **PASS** (hermetic) |
| **Pengunjung (AI & Kontak)** | `POST /api/retrobot`, `askSigitBot` (Terminal CRT), `POST /api/contact`, `POST /api/visitor-hit` | Bot lokal TF-IDF + fallback Cloud AI, lookup invoice, kirim email Brevo, visitor hit analytics | `ai-engine`, `contact-brevo`, `visitor-analytics`, `mini-markdown`, `audit-remediation-fixes` tests | **PASS** (`SEC-02`, `SEC-03` resolved) |
| **Pelanggan Toko** | `#produk`, `/toko`, `/toko/[slug]`, `CartDialog`, `OrderTrackerModal`, `/order/[invoice]` | Keranjang, Express Checkout, `createOrder` (harga & stok server-side), `getOrderByInvoice`, `uploadPaymentProof` | `order-system`, `order-security`, `cart-stock` tests + kode `cart-dialog`, `order-tracker-modal` | **PASS** (`QA-01`, `QA-02`, `SEC-01`, `SEC-04` resolved) |
| **Admin / Owner** | `/admin/*` (18 sub-halaman), Server Actions, `/api/admin/whatsapp-bot/*`, `/api/indexnow` | CRUD konten, reorder drag-and-drop, Media Library, Kelola Pesanan & Pelanggan, Redaksi AI + SEO Sync, Cloud AI, SEO/IndexNow, God Mode (Draft/Preview/Rollback), WA Bot Baileys | `test:e2e:godmode` (11/11), `reorder-actions` & config tests; UI `/admin` butuh Clerk live | **PARTIAL** (perbaikan `QA-03`, `QA-04`, `SEC-07` selesai & lulus unit/E2E god-mode; E2E `/admin` live **NOT RUN**) |
| **Crawler / SEO / PWA** | `/robots.txt`, `/sitemap.xml`, `/feed.xml`, `/llms.txt`, `/[indexnowKey]`, `/api/og`, `/api/media/[id]`, `/offline`, `/icon`, `/opengraph-image` | Metadata dinamis, JSON-LD `safeJsonLd`, OG cross-origin CORP, PWA fallback | `public.spec.ts`, `og-*`, `json-ld-scope`, `seo*` tests + `pnpm build` | **PASS** (hermetic; live prod **NOT RUN**) |

---

## 4. Coverage Ledger 16 Domain QA

| # | Domain | Status | Ringkasan Bukti & Celah |
|---|---|---|---|
| 1 | **Requirements** | **PARTIAL** | Mayoritas scope `PRD_MyWebPorto.md`, `README.md`, `SECURITY.md`, dan `SEO_GEO_SYNC.md` terpenuhi (14 tabel, 18 sub-halaman admin, 11 landing page layanan/narasumber). Celah: UI lacak invoice (`QA-01`) belum mengikuti pembaruan format 6-karakter, `SECURITY.md` belum sinkron soal SVG (`SEC-07`), dan `PRD`/`README` masih menyebut contoh `INV-DDMMYYYY-XXXX`. |
| 2 | **Development progress** | **PASS** | Seluruh fitur terdeliver rapi; pensiun fitur (FreelanceOps, Gemini Pro 18 Bulan) sudah dibersihkan di katalog & didokumentasikan (`revisi.md`, `public-catalog.ts`). |
| 3 | **Code structure** | **PARTIAL** | Struktur modular baik (`order-detail-dialog`, `slug-guard`, `seo-rules` tunggal). Celah: dua lockfile (`package-lock.json` dan `pnpm-lock.yaml` yg di-gitignore) dan dua file PRD (`PRD_MyWebPorto.md` vs `prd.md`). |
| 4 | **Architecture** | **PARTIAL** | Pemisahan `app/` → `components/` → `lib/` → `db/` rapi; kontrak tunggal `SEO_GEO_SYNC.md` terjaga. Celah: `actions.ts` memutasi array `DUMMY_*` in-place (`QA-04`), rate-limiter & WA Bot state bersifat in-memory per-instance (terbatas di serverless Vercel). |
| 5 | **Business logic** | **FAIL** | Kalkulasi harga/stok server-side (`order-actions.ts`), jadwal `publishAt` (`publish.ts`), dan stok triple-state (`cart-stock.ts`) valid dan teruji unit. Namun **gagal** di integrasi bisnis lacak invoice UI (`QA-01`: regex `{4}` memotong kode 6 char) dan penanganan gagal checkout (`QA-02`). |
| 6 | **Features & functions** | **PARTIAL** | Fitur publik, katalog, God Mode, dan AI lokal lulus unit & E2E hermetic. Celah: `QA-01`, `QA-02`, dan `QA-03` (`POST /api/indexnow` melewatkan `/toko`, `/sertifikat`, `/narasumber`, 10 halaman layanan). |
| 7 | **Workflow** | **PARTIAL** | Alur God Mode (draft → preview → publish → rollback) lulus unit & E2E; transisi status pesanan & pengembalian stok atomik terverifikasi di source. Celah: alur checkout gagal di `CartDialog` tidak membatalkan navigasi/clearCart (`QA-02`), dan `uploadPaymentProof` punya TOCTOU race kecil (`SEC-07`). |
| 8 | **UI/UX** | **PASS** (Publik Hermetic) | E2E desktop & mobile (`1366x900` dan mobile viewport di spec) lulus 21/21 skenario. Perbaikan target sentuh 44px, focus-visible, dan kontras WCAG AA (`624c575`, `3b0ff6c`) terkonfirmasi di source. Layar `/admin/*` di browser live belum diuji (`NOT RUN` tanpa sesi Clerk). |
| 9 | **Database** | **PARTIAL** | Skema 14 tabel di `src/db/schema.ts`, migrasi `0000`–`0014` di `_journal.json`, dan `.enableRLS()` konsisten dan terverifikasi offline (`database-rls.test.ts` offline gate PASS). Gate DB live (`DATABASE_URL` aktual) berstatus **NOT RUN** (offline). `src/db/index.ts` melempar `TypeError: Invalid URL` untuk `DATABASE_URL` pendek non-kosong (`QA-05`). |
| 10 | **API & integration** | **PARTIAL** | Kontrak `/api/contact`, `/api/retrobot`, `/api/media/[id]`, `/api/og`, `/feed.xml`, `/llms.txt` terverifikasi statis & unit. Celah: `/api/media/[id]` tidak menyertakan header `Vary: User-Agent` meski respons berubah ke JPEG untuk crawler sosmed (berisiko mismatch cache CDN), `QA-03` pada `/api/indexnow`, dan error handler `test:e2e:godmode` mencatat `ECONNRESET` pada dev server saat abort request. |
| 11 | **Security & privacy** | **PARTIAL** | Lihat laporan lengkap [SECURITY-OVERVIEW.md](file:///d:/Projects/My%20Web%20Porto/docs/qa/SECURITY-OVERVIEW.md) (`SEC-01` s.d. `SEC-07`). Kontrol inti kuat, namun perlu menutup `SEC-01` (High) dan `SEC-02`–`SEC-05` (Medium). |
| 12 | **Bugs & anomalies** | **FAIL** | Ditemukan bug fungsional terkonfirmasi: `QA-01` (invoice 6-char gagal dilacak dari modal/cart), `QA-02` (error `createOrder` dianggap sukses oleh `CartDialog`), `QA-03` (IndexNow abaikan `/toko` & halaman layanan), `QA-05` (`db/index.ts` crash jika env pendek). |
| 13 | **Performance** | **PASS** (Static & Build) | `data-cache.ts` (cooldown 10s + timeout 8s + `lastGood`), `visitor-analytics.ts` (timeout 3s + cache 30s), pool DB (`max: 4`, `connect_timeout: 4`, co-location `vercel.json` `sin1`), optimasi gambar Sharp/WebP, dan `content-visibility: auto` terverifikasi di source. Pengukuran TTFB/LCP produksi live berstatus **NOT RUN**. |
| 14 | **Infrastructure** | **PARTIAL** | Konfigurasi Vercel (`sin1`, `maxDuration`, `vercel-ignore.mjs`), `Dockerfile` (non-root user `nextjs`), `ecosystem.config.cjs`, dan CI workflow (pinned actions, lint/tsc/test/build/e2e) rapi. Celah: 2 vuln `high` pada dependensi prod `pnpm audit --prod` (`SEC-05`), `VISITOR_SALT` belum ada di `.env.example` (`SEC-06`), dan `check:prod` **NOT RUN** (offline). |
| 15 | **Regression** | **PARTIAL** | Perubahan branch terbaru (`624c575`..`59d0616`: `sin1`, `data-cache` cooldown, guard `/%5C`, tombol `BackToDesktop`, probe DB 6s, CTA 44px) terverifikasi lewat kode & unit test (`data-cache.test.ts`, `audit-remediation-fixes.test.ts`, `landing-pages.test.ts`). Namun perubahan sufiks invoice 6-char sebelumnya (`Iterasi 13`) meninggalkan regresi `QA-01` pada `OrderTrackerModal` & `CartDialog`. |
| 16 | **Maintainability** | **PARTIAL** | `docs:check` hijau dan test coverage unit tinggi (61 berkas / 723 tes). Celah: kode komentar/status minor usang (`system-status.ts`, `db/index.ts`), `graphify-out` berstatus `stale`, serta duplikasi PRD/lockfile (`QA-05`). |

---

## 5. Temuan QA Terprioritas (Bugs, Regresi, & Ketidaksesuaian)

*(Temuan keamanan `SEC-01` s.d. `SEC-07` dirinci pada [SECURITY-OVERVIEW.md](file:///d:/Projects/My%20Web%20Porto/docs/qa/SECURITY-OVERVIEW.md) dan ikut dipetakan aksinya di [QA-RECOMMENDATIONS.md](file:///d:/Projects/My%20Web%20Porto/docs/qa/QA-RECOMMENDATIONS.md)).*

### `QA-01` — Regresi Pencarian & Riwayat Invoice 6-Karakter di UI Toko
- **Status:** **Resolved** (2026-12-19) | **Rekomendasi Terkait:** `ACT-01`.
- **Perbaikan Terverifikasi:** Menambahkan `INVOICE_NUMBER_RE`, `INVOICE_NUMBER_EXACT_RE` (`{4,8}`), dan `extractInvoiceNumber()` di `src/lib/whatsapp-order.ts`, diterapkan di `order-tracker-modal.tsx`, `cart-dialog.tsx`, `wa-knowledge.ts`, dan contoh UI `ai-engine.ts` serta diuji di `tests/order-security.test.ts`.
- **Lokasi:**
  - `src/components/public/order-tracker-modal.tsx:17, 33, 110, 114-115, 189-190, 231`
  - `src/components/public/cart-dialog.tsx:76, 83-84, 400, 545`
  - Pembanding (sumber perubahan): `src/lib/order-actions.ts:300` (`generateInvoiceSuffix(6)`)
- **Trigger:** Pengguna menyelesaikan pesanan (mendapat invoice `INV-DDMMYYYY-XXXXXX`, 6 karakter acak di segmen akhir) lalu mencoba melacaknya via `OrderTrackerModal` atau input lacak di `CartDialog`.
- **Expected vs Observed:**
  - *Expected:* Input menerima sufiks 4–8 karakter (mendukung invoice lama 4-char maupun baru 6-char) secara utuh, dan `recordRecentInvoice()` menyimpan invoice baru ke `localStorage`.
  - *Observed:* Regex `/INV-\d{8}-[A-Z0-9]{4}/` memotong 2 karakter terakhir saat `match()` (mengirimkan `INV-DDMMYYYY-XXXX` sehingga selalu 404/tidak ditemukan), sedangkan `/^INV-\d{8}-[A-Z0-9]{4}$/` pada `recordRecentInvoice` dan `loadRecentInvoices` menolak invoice 6-char sepenuhnya.
- **Rekomendasi Terkait:** `ACT-01`.

---

### `QA-02` — `CartDialog` Mengabaikan Kegagalan `createOrder()` dan Tetap Clear Cart + Redirect Sukses
- **Status:** **Resolved** (2026-12-19) | **Rekomendasi Terkait:** `ACT-02`.
- **Perbaikan Terverifikasi:** `src/components/public/cart-dialog.tsx` kini memeriksa `if (!orderRes.success || !orderRes.invoiceNumber)`, menampilkan `toast.error()`, dan membatalkan `clearCart()` + navigasi saat order gagal (menghapus fallback nomor invoice sintetis).
- **Lokasi:** `src/components/public/cart-dialog.tsx:291-324`
- **Trigger:** Server Action `createOrder()` mengembalikan `{ success: false, error: "..." }` (mis. stok produk baru saja habis dibeli orang lain, produk non-publish, atau rate limit terlampaui).
- **Expected vs Observed:**
  - *Expected:* Tampilkan `toast.error(orderRes.error)`, pertahankan isi keranjang belanja, dan batalkan navigasi.
  - *Observed:* Kode tidak mengecek `orderRes.success`. Karena `orderRes.invoiceNumber` bernilai `undefined`, `const inv = orderRes.invoiceNumber || "INV-" + Date.now().toString().slice(-6)` membuat nomor invoice fiktif, mengosongkan keranjang (`clearCart()`), memutar suara `"success"`, menampilkan toast pesanan berhasil, lalu mengarahkan pembeli ke `/order/INV-...` yang tidak ada di DB (404).
- **Rekomendasi Terkait:** `ACT-02`.

---

### `QA-03` — `POST /api/indexnow` & `deleteProduct` Mengabaikan Rute Publik `/toko`, `/sertifikat`, `/narasumber`, dan 10 Landing Page Layanan
- **Status:** **Resolved** (2026-12-19) | **Rekomendasi Terkait:** `ACT-08`.
- **Perbaikan Terverifikasi:** `src/app/api/indexnow/route.ts` kini menyertakan `/toko`, `/sertifikat`, `/narasumber`, dan seluruh `LANDING_PAGES` dari `src/lib/landing-pages.ts`; `deleteProduct` di `src/lib/actions.ts` juga meming `catalogUrl("toko")`.
- **Lokasi:** `src/app/api/indexnow/route.ts:100-108` & `src/lib/actions.ts:1458-1463`
- **Expected vs Observed:**
  - *Expected:* Saat `POST /api/indexnow` dipanggil tanpa body, daftar URL default selaras dengan `src/app/sitemap.ts` (mencakup `/toko`, `/sertifikat`, `/narasumber`, dan 10 rute layanan). Saat `deleteProduct` dijalankan, `/toko` ikut diping seperti halnya `deleteProject` meming `/proyek` dan `deleteArticle` meming `/artikel`.
  - *Observed:* Kedua lokasi masih mengasumsikan `"Tidak ada katalog /toko"`, padahal `src/app/(public)/toko/page.tsx` dan `src/app/sitemap.ts:108` sudah aktif.
- **Rekomendasi Terkait:** `ACT-07`.

---

### `QA-04` — Mutasi In-Place Array `DUMMY_*` & Ketidaklengkapan Mode Offline pada Checkout/Upload Bukti
- **Status:** **Resolved (Immutability `DUMMY_*`)** (2026-12-19) | **Rekomendasi Terkait:** `ACT-09`.
- **Perbaikan Terverifikasi:** Seluruh mutasi in-place (`unshift`, `push`, `splice`, `sort`, dan mutasi item) pada array `DUMMY_PROJECTS`, `DUMMY_SERVICES`, `DUMMY_PRODUCTS`, `DUMMY_TESTIMONIALS`, dan `DUMMY_ARTICLES` di `src/lib/actions.ts` telah dihapus; seluruh mutasi lokal kini bertumpu pada `local-store.ts` (`tests/reorder-actions.test.ts` lulus 7/7).
- **Lokasi:**
  - `src/lib/actions.ts:708-717, 805-808, 1013-1022, 1356-1365, 1680-1689` (dan `reorder*` `863-871`, `1150-1155`, `1517-1525`, `1817-1825`, `2515-2523`)
  - `src/lib/order-actions.ts:304-310, 939-945`
- **Observed:**
  1. Operasi admin memodifikasi array konstanta `DUMMY_*` di memori (`unshift`, `splice`, mutasi elemen), bukan hanya `local-store.json`, sehingga mencemari data bawaan antar-request/antar-test pada proses yang sama.
  2. Pada mode offline (`!isDbConnected`), `createOrder` sukses mengembalikan `invoiceNumber` tanpa menyimpannya ke `local-store.json` (sehingga `/order/[invoice]` berikutnya mengembalikan 404), dan `uploadPaymentProof` langsung mengembalikan URL Unsplash tanpa menyimpan file via `putMedia` (padahal `putMedia` sudah punya fallback penyimpanan lokal `data/media/`).
- **Rekomendasi Terkait:** `ACT-08`.

---

### `QA-05` — Ketahanan `src/db/index.ts`, Header `Vary` pada `/api/media/[id]`, dan Kebersihan Dokumentasi/Lockfile
- **Status:** **Resolved** (2026-12-19) | **Rekomendasi Terkait:** `ACT-09`, `ACT-10`.
- **Perbaikan Terverifikasi:** `src/db/index.ts` kini memvalidasi `DATABASE_URL` lewat `isValidPostgresUrl()` (lulus uji `DATABASE_URL="off"`), komentar pool disinkronkan (`max: 4`, `idle_timeout: 20`), `/api/media/[id]` menyertakan `Vary: User-Agent`, serta `SECURITY.md`, `system-status.ts` (`0000–0014`, `src/proxy.ts`), `PRD_MyWebPorto.md`, dan `README.md` (`docs:sync`) telah diselaraskan. Item peningkatan opsional `graphify-out/` dan konsolidasi permanen lockfile dicatat di `ACT-11`.
- **Lokasi & Bukti:**
  1. `src/db/index.ts:9-29`: `isDbConnected` menganggap `DATABASE_URL.length <= 5` sebagai non-aktif, tetapi baris `const connectionString = process.env.DATABASE_URL || "postgres://..."` tetap melempar string non-kosong pendek (seperti `"off"`) ke `postgres(connectionString)`, memicu crash `TypeError: Invalid URL` saat modul diimpor (terbukti pada run pertama Vitest dengan `DATABASE_URL="off"`).
  2. `src/app/api/media/[id]/route.ts:60-118`: Mengubah format ke `image/jpeg` hanya berdasarkan header `User-Agent` crawler sosmed (`isSocialCrawler`) dengan `Cache-Control: public, max-age=31536000, immutable` **tanpa header `Vary: User-Agent`** — berisiko menyebabkan CDN menyajikan format yang tertukar (JPEG untuk browser atau WebP untuk scraper WhatsApp tergantung siapa yang lebih dulu hit cache).
  3. Drift Minor: `src/lib/system-status.ts:191,308` menyebut migrasi `0000–0010` dan `src/middleware.ts`; komentar `src/db/index.ts:23-25` menyebut `2 koneksi` / `idle 30 detik` (aktual `4` / `20`); `PRD_MyWebPorto.md` berdampingan dengan `prd.md` lama; dual lockfile (`package-lock.json` & `pnpm-lock.yaml`); `graphify-out/graph.json` berstatus `stale`.
- **Rekomendasi Terkait:** `ACT-09`, `ACT-10`, `ACT-11`.

---

## 6. Sisa Celah Verifikasi (Remaining Gaps)

1. **Verifikasi Database Live (RLS & Media Audit):** Jalankan `pnpm test` dan `pnpm check:media` dengan `DATABASE_URL` terisi pada staging/DB terisolasi untuk mengeksekusi 3 test live yang di-skip saat audit offline ini.
2. **Verifikasi Panel Admin di Browser Nyata:** Seluruh 18 rute `/admin/*` belum diuji via Playwright (karena membutuhkan session Clerk aktif). Uji manual atau siapkan fixture E2E staging terotentikasi.
3. **Verifikasi Produksi Pasca-Deploy:** Jalankan `pnpm check:prod` dan `node scripts/check-clerk-login.mjs` setelah deploy perubahan perbaikan ke Vercel.
