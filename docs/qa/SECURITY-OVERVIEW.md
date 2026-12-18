# Security Overview — MyWebPorto (`karya-profil-ku`)

- **Tanggal Audit Awal:** 2026-12-18 (Commit baseline `624c575f739b55a1881b2b168119409ffc48914c`)
- **Pembaruan Pasca-Remediasi:** 2026-12-19 (basis `origin/main` `15a63a8`, branch `fix/security-qa-remediation-2026-12-19`) — seluruh temuan `SEC-01` s.d. `SEC-07` telah diperbaiki (`Resolved`) dan diverifikasi ulang via `tsc --noEmit`, `pnpm lint`, `vitest` (`71/71` berkas, `770 passed | 3 skipped`), `pnpm docs:check` (`71 berkas / 771 tes`), serta `pnpm audit --prod` (`0 vulnerabilities`).
- **Metode:** Peninjauan source code & konfigurasi statis berbasis OWASP (`security-assessment`), verifikasi dependensi (`pnpm audit --prod`), pengujian unit/integrasi offline (`vitest`), dan E2E hermetic. Tidak ada trafik uji ke lingkungan produksi maupun database live.
- **Stack Utama:** Next.js 16.4.6 (App Router + `src/proxy.ts`), React 19.3.1, TypeScript 5, Drizzle ORM 0.45.4 + PostgreSQL, Clerk 7.9.25, Zod 4.6.6, `@whiskeysockets/baileys` `7.0.0-rc14`, `sharp` 0.35.5.

---

## 1. Ringkasan Postur Keamanan

Setelah remediasi (`ACT-01`–`ACT-10`), postur keamanan **MyWebPorto** berstatus **Verified Clean (Offline Scope)** dengan kontrol berlapis:
- Seluruh halaman `/admin/*` **dan** rute `/api/admin/*` diproteksi oleh `src/proxy.ts` (`isAdminRoute` fail-closed 404 di produksi untuk non-admin) dan `src/app/admin/layout.tsx`.
- Seluruh Server Actions mutasi (`actions.ts`, `order-actions.ts`, `local-upload.ts`, `system-status.ts`) serta query katalog dengan `{ includeUnpublished: true }` memanggil `verifyAdmin()`; getter katalog publik (`getServices`, `getProducts`, `getTestimonials`, `getCertificates`) menyaring item non-tayang secara default via `isPublished`.
- `src/lib/url-safety.ts` menstandarkan validasi URL pada `CreateOrderInputSchema.paymentProofUrl` (`/api/media/<id>`), `updateOrderStatus` (`projectUrl`), `MiniMarkdown`, `FormattedText`, `OrderDetailDialog`, dan `OrderTrackerClient`.
- Ekstraksi IP klien dipusatkan di `src/lib/client-ip.ts` (`TRUST_CLOUDFLARE_PROXY=true` dibutuhkan sebelum mempercayai `cf-connecting-ip`), `VISITOR_SALT` didokumentasikan di `.env.example` & `src/lib/env.ts`, serta `pnpm audit --prod` bebas kerentanan high/critical (`0` advisories lewat `pnpm-workspace.yaml` & `package.json` overrides).

Seluruh 7 temuan awal (`SEC-01`–`SEC-07`, 1 High, 4 Medium, 2 Low) telah ditutup (`Resolved`).

---

## 2. Peta Permukaan Serangan & Batas Kepercayaan (Trust Boundaries)

| Permukaan / Aset | Titik Masuk | Aktor & Hak Akses | Batas Kepercayaan & Kontrol Pasca-Remediasi |
|---|---|---|---|
| Panel Admin & CMS | `/admin/*`, Server Actions di `actions.ts`, `local-upload.ts`, `system-status.ts` | Owner tunggal (`ADMIN_CLERK_ID`) | Clerk session + `src/proxy.ts` + `verifyAdmin()` (termasuk `{ includeUnpublished: true }`). |
| API Admin WA Bot | `/api/admin/whatsapp-bot/{control,knowledge,simulate,status}` | Owner tunggal | Diproteksi `src/proxy.ts` (`/api/admin` 404 fail-closed di prod) + `verifyAdmin()` di tiap route handler. |
| Checkout & Invoice Publik | `createOrder`, `getOrderByInvoice`, `uploadPaymentProof` (`order-actions.ts`), `/order/[invoice]` | Publik (tanpa login) | Rate limit per IP (`extractClientIp`), stok/harga server-side DB, `paymentProofUrl` ketat `/api/media/<id>`, mask PII penuh (`customerName`, telepon, email, alamat, `adminNotes`), UPDATE `uploadPaymentProof` atomik (`WHERE payment_proof_url IS NULL`). |
| Asisten AI & Kontak | `POST /api/retrobot`, `askSigitBot`, `POST /api/contact` | Publik (tanpa login) | Rate limit IP via `extractClientIp`, gate `enable_terminal`, link markdown disaring `isSafeLinkHref()`, honeypot & sanitasi Brevo. |
| Media & OG Generator | `GET /api/media/[id]`, `GET /api/og` | Publik (tanpa login) | Validasi UUID v4, rate limit transformasi `sharp` (`60/60s/IP`), CSP sandbox SVG, header `Vary: User-Agent`, cache immutable. |
| Analytics Pengunjung | `POST /api/visitor-hit` | Publik (tanpa login) | `extractClientIp` (abaikan `cf-connecting-ip` tanpa `TRUST_CLOUDFLARE_PROXY=true`), salted SHA-256 (`VISITOR_SALT`), debounce & timeout DB 3s. |
| Pengambilan Konteks URL & Egress AI | `url-context.ts`, `cloud-ai-config.ts`, `translate.ts` | Admin-only | Allowlist skema HTTP/HTTPS, blokir IP privat/loopback/CGNAT/link-local, redirect manual maks 2 hop, API key ter-masking di UI. |
| Database PostgreSQL (Supabase/Neon) | Drizzle client (`src/db/index.ts`), PostgREST | Aplikasi (`postgres`) vs Publik (`anon`) | `.enableRLS()` pada 14 tabel + `REVOKE ALL FROM anon, authenticated`; validasi URL Postgres sebelum inisialisasi driver. |

---

## 3. Daftar Temuan Keamanan (Diurutkan Berdasarkan Eksploitabilitas & Dampak)

### `SEC-01` — `paymentProofUrl` pada `createOrder` Tidak Divalidasi Skema/Panjang & Dirender di Admin/Publik
- **Status:** **Resolved** (2026-12-19) | **Severity Awal:** High
- **Perbaikan Terverifikasi:** `src/lib/url-safety.ts` (`isSafeMediaPath`, `isSafePaymentProofUrl`, `isSafeProjectUrl`), `CreateOrderInputSchema.paymentProofUrl` dibatasi `""` atau `/api/media/<id>` (`src/lib/validations.ts`), `updateOrderStatus` memvalidasi `projectUrl` server-side (`src/lib/order-actions.ts`), dan rendering `<img src>`/`<a href>`/`window.open` di `order-detail-dialog.tsx` & `order-tracker-client.tsx` terproteksi + teruji di `tests/order-security.test.ts`.
- **Lokasi:**
  - `src/lib/validations.ts:266` (`CreateOrderInputSchema`)
  - `src/lib/order-actions.ts:390` (`createOrder`)
  - `src/components/admin/orders/order-detail-dialog.tsx:208, 221, 359, 363`
  - `src/app/(public)/order/[invoice]/order-tracker-client.tsx:519, 522, 534`
- **Entry Point & Peran:** Server Action publik `createOrder` (tanpa autentikasi) → dibaca oleh Admin di `/admin/orders` dan pengunjung di `/order/[invoice]`.
- **Trust Boundary:** Input tidak terpercaya dari klien checkout → database `orders.payment_proof_url` → DOM browser admin & publik.
- **Prasyarat:** Database terhubung (`isDbConnected = true`), penyerang memanggil `createOrder` langsung dengan field `paymentProofUrl`.
- **Perilaku Diharapkan vs Teramati:**
  - *Diharapkan:* `createOrder` tidak menerima URL bukti bayar bebas dari klien (bukti bayar wajib diunggah lewat `uploadPaymentProof` yang menghasilkan `/api/media/<uuid>`), atau minimal wajib lolos allowlist path `/api/media/<uuid>` dan batas panjang ketat.
  - *Teramati:* `CreateOrderInputSchema` mendefinisikan `paymentProofUrl: z.string().optional().or(z.literal(""))` tanpa validasi skema maupun batas panjang (`max()`). Nilai arbitrer (mis. `javascript:...`, `data:text/html,...`, atau `https://attacker.example/track.png`) disimpan apa adanya ke `orders.payment_proof_url`. Saat admin membuka detail pesanan, UI merender `<img src={selectedOrder.paymentProofUrl}>` dan `<a href={selectedOrder.paymentProofUrl}>` (memungkinkan external tracking pixel/SSRF sisi-browser terhadap sesi admin, atau injeksi skema URI berbahaya pada klik/lightbox serta mem-bypass toggle `allowPaymentProofUpload: false` dan mencegah pembeli mengunggah bukti asli karena field sudah terisi).
- **Bukti Sumber:** `src/lib/validations.ts:266` (`paymentProofUrl: z.string().optional().or(z.literal(""))`), `src/lib/order-actions.ts:390` (`paymentProofUrl: data.paymentProofUrl?.trim() || null`).
- **Remediasi:** Tolak atau hapus `paymentProofUrl` dari `CreateOrderInputSchema` (paksa alur upload resmi `uploadPaymentProof`), dan terapkan helper validasi skema aman (`/api/media/<uuid>` atau `https://`) sebelum merender `href`/`src` di `OrderDetailDialog` dan `OrderTrackerClient`.
- **Verifikasi Aman:** Tambahkan unit test di `tests/order-security.test.ts` yang memastikan `CreateOrderInputSchema.safeParse` menolak `javascript:alert(1)`, `https://evil.example/a.png`, atau string > 200 char pada `paymentProofUrl`.

---

### `SEC-02` — Bypass Rate Limit & Flood Analytics via Spoofing Header `CF-Connecting-IP` dan `X-Forwarded-For`
- **Status:** **Resolved** (2026-12-19) | **Severity Awal:** Medium
- **Perbaikan Terverifikasi:** Ekstraksi IP disatukan di `src/lib/client-ip.ts` (`extractClientIp` mengabaikan `cf-connecting-ip` kecuali `TRUST_CLOUDFLARE_PROXY === "true"`, memprioritaskan `x-real-ip`), dipakai seluruh rute & server action (`visitor-hit`, `visitor-analytics`, `contact`, `retrobot`, `indexnow`, `media/[id]`, `actions.ts`, `order-actions.ts`), dan teruji di `tests/audit-remediation-fixes.test.ts`.
- **Lokasi:**
  - `src/app/api/visitor-hit/route.ts:7-15` & `src/lib/visitor-analytics.ts:261-268`
  - `src/app/api/contact/route.ts:12-16`, `src/app/api/retrobot/route.ts:31-35`, `src/app/api/media/[id]/route.ts:9-13`, `src/app/api/indexnow/route.ts:21-25`
  - `src/lib/actions.ts:2549-2558`, `src/lib/order-actions.ts:224-233`
- **Entry Point & Peran:** Semua endpoint publik ber-rate-limit (`POST /api/visitor-hit`, `POST /api/contact`, `POST /api/retrobot`, `GET /api/media/[id]`, `createOrder`, `getOrderByInvoice`, `uploadPaymentProof`, `askSigitBot`).
- **Trust Boundary:** HTTP request headers dari internet → ekstraksi identitas IP klien untuk kontrol anti-abuse.
- **Prasyarat:** Deployment di belakang platform yang tidak menghapus/menimpa header yang bersangkutan (khususnya `CF-Connecting-IP` di Vercel yang tidak menggunakan proxy Cloudflare, atau deployment VPS/Docker bila reverse proxy Nginx meng-append `X-Forwarded-For` alih-alih menimpanya).
- **Perilaku Diharapkan vs Teramati:**
  - *Diharapkan:* Ekstraksi IP hanya mempercayai header yang dijamin disetel/ditimpa oleh edge proxy aktif.
  - *Teramati:* `visitor-hit` membaca `cf-connecting-ip` lebih dulu dari `x-real-ip`/`x-forwarded-for`. Pada hosting Vercel murni, klien bebas mengirim `CF-Connecting-IP: <ip-acak>` untuk melewati rate limit `15/60s` dan debounce 2,5s serta menyuntikkan baris sampah ke tabel `visitor_hits` PostgreSQL. Selain itu, seluruh rute lain mengambil `x-forwarded-for.split(",")[0]` (left-most IP) yang pada konfigurasi proxy yang hanya meng-append dapat dipalsukan klien.
- **Dampak Realistis:** Pemborosan kuota/biaya DB & Cloud AI (`/api/retrobot`, `askSigitBot`), spam email Brevo (`/api/contact`), CPU DoS transformasi `sharp` (`/api/media/[id]`), serta polusi analitik/penumbuhan tabel `visitor_hits`.
- **Remediasi:** Prioritaskan `x-real-ip` / `x-vercel-forwarded-for` (atau `cf-connecting-ip` hanya jika env `TRUST_CLOUDFLARE_PROXY=true`), gunakan elemen tepercaya terakhir pada `x-forwarded-for` bila di belakang proxy tepercaya tunggal, dan dokumentasikan header hardening Nginx untuk mode VPS.
- **Verifikasi Aman:** Uji unit pada fungsi ekstraksi IP dengan simulasi kombinasi header `cf-connecting-ip`, `x-real-ip`, dan multi-hop `x-forwarded-for`.

---

### `SEC-03` — Tautan Markdown Tanpa Validasi Skema pada `MiniMarkdown` & `FormattedText`
- **Status:** **Resolved** (2026-12-19) | **Severity Awal:** Medium
- **Perbaikan Terverifikasi:** `isSafeLinkHref()` memblokir skema berbahaya (`javascript:`, `data:`, `vbscript:`, `//`) di `src/lib/mini-markdown.ts`, `src/components/public/mini-markdown.tsx`, dan `src/components/public/formatted-text.tsx`, teruji di `tests/mini-markdown.test.ts`.
- **Lokasi:**
  - `src/lib/mini-markdown.ts:29, 76-82` & `src/components/public/mini-markdown.tsx:40-50`
  - `src/components/public/formatted-text.tsx:8, 17-43`
- **Entry Point & Peran:** Output markdown dari model Cloud AI / FAQ di RetroBot & Terminal CRT (`MiniMarkdown`) serta konten artikel/proyek (`FormattedText`).
- **Trust Boundary:** String respons LLM eksternal (terpapar prompt injection dari input pengunjung/konteks URL) atau markdown admin → elemen `<a href>` di browser.
- **Prasyarat:** Model AI membalas pola `[teks](javascript:...)` atau `[teks](data:text/html,...)` (mis. melalui prompt injection atau data referensi URL), lalu pengguna mengklik tautan.
- **Perilaku Diharapkan vs Teramati:**
  - *Diharapkan:* Hanya skema aman (`https://`, `http://`, `/`, `#`, `mailto:`) yang boleh dirender sebagai `<a href>`.
  - *Teramati:* `LINK_RE` dan `tokenRegex` meneruskan URL mentah apa adanya ke `<a href={...}>` tanpa pengecekan skema. (React 19 memblokir/memperingatkan sebagian `javascript:` URI, namun skema non-http seperti `data:` atau URI kustom tidak disaring di level aplikasi).
- **Remediasi:** Tambahkan validator `isSafeMarkdownHref(url)` pada `mini-markdown.ts` dan `formatted-text.tsx`; URL yang tidak lolos allowlist skema dirender sebagai teks biasa (tanpa tag `<a>`).
- **Verifikasi Aman:** Tambahkan test kasus `[klik](javascript:alert(1))` dan `[klik](data:text/html,<script>1</script>)` di `tests/mini-markdown.test.ts` agar tidak menghasilkan link aktif.

---

### `SEC-04` — Server Actions Publik Mengembalikan Item `published: false` & Nama Pelanggan Penuh di Public Invoice Lookup
- **Status:** **Resolved** (2026-12-19) | **Severity Awal:** Medium
- **Perbaikan Terverifikasi:** `getServices`, `getProducts`, `getTestimonials`, `getCertificates` di `src/lib/actions.ts` kini menyaring `isPublished` secara default kecuali dipanggil dengan `{ includeUnpublished: true }` tervalidasi `verifyAdmin()` (diteruskan di halaman `/admin`, `/admin/services`, `/admin/products`, `/admin/testimonials`, `/admin/certificates`); `maskName()` menyamarkan `customerName` di `maskPublicOrderPii` (`tests/order-security.test.ts` & `tests/reorder-actions.test.ts`).
- **Lokasi:**
  - `src/lib/actions.ts:954` (`getServices`), `1266` (`getProducts`), `1617` (`getTestimonials`), `1918` (`getCertificates`)
  - `src/lib/order-actions.ts:261-269` (`maskPublicOrderPii`), `src/lib/whatsapp-bot/wa-knowledge.ts:172-216` (`detectAndLookupInvoice`)
- **Entry Point & Peran:** Server Actions `"use server"` publik (dapat dipanggil langsung oleh siapa pun sebagai endpoint POST RPC Next.js) serta endpoint AI publik `POST /api/retrobot` & `askSigitBot`.
- **Trust Boundary:** Data draf/privat di database → klien publik tak terotentikasi.
- **Perilaku Diharapkan vs Teramati:**
  - *Diharapkan:* Konsisten dengan `getProjects()` dan `getArticles()`, seluruh getter katalog publik tidak mengembalikan entitas `published: false` kecuali dipanggil admin (`verifyAdmin()`). Untuk pelacakan invoice publik tanpa autentikasi, PII pemesan termasuk nama lengkap sebaiknya ikut disamarkan sebagian.
  - *Teramati:* `getServicesInternal`, `getProductsInternal`, `getTestimonialsInternal`, dan `getCertificatesInternal` mengembalikan seluruh baris database termasuk yang berstatus `published: false` (filter baru dilakukan di komponen UI/halaman). Selain itu, `maskPublicOrderPii` menyamarkan telepon, email, alamat, dan `adminNotes`, namun membiarkan `customerName` utuh baik di `/order/[invoice]` maupun di balasan `detectAndLookupInvoice` (yang dapat dipicu lewat `/api/retrobot` dan `askSigitBot`).
- **Dampak Realistis:** Kebocoran draf produk/harga/sertifikat/layanan yang sengaja disembunyikan admin sebelum rilis, serta eksposur nama lengkap pemesan bila nomor invoice diketahui/ditebak (termitigasi sebagian oleh entropi sufiks 6-karakter dan rate limit `30/5m/IP`).
- **Remediasi:** Tambahkan parameter `{ includeUnpublished?: boolean }` dengan `await verifyAdmin()` pada keempat getter katalog tersebut (dan teruskan flag dari halaman `/admin/*`); pertimbangkan menyamarkan `customerName` (mis. `Si*** A***`) pada `maskPublicOrderPii` dan `detectAndLookupInvoice`.
- **Verifikasi Aman:** Uji pemanggilan `getProducts()` tanpa sesi admin ketika terdapat item `published: false` dan pastikan item tersebut tidak ikut kembali.

---

### `SEC-05` — Kerentanan Dependensi Produksi (`zod`, `ws`) di Rantai `@whiskeysockets/baileys` & 8 Advisory `pnpm audit`
- **Status:** **Resolved** (2026-12-19) | **Severity Awal:** Medium
- **Perbaikan Terverifikasi:** Ditambahkan overrides `ws: ">=8.23.0"` dan `zod: ">=4.6.6"` pada `pnpm-workspace.yaml` (serta `ws` di `package.json` + sinkronisasi lockfile); `pnpm audit --prod` kini keluar dengan **kode `0` (`No known vulnerabilities found`)**.
- **Lokasi:** `package.json`, `pnpm-lock.yaml`, `package-lock.json`
- **Bukti Output `pnpm audit --prod` (exit code 1):**
  1. **`ws` (`>=8.0.0 <8.23.0`, patched `>=8.23.0`, High — GHSA-37g9-w4hg-h9qr):** *Memory exhaustion DoS via unbounded automatic pong responses*. Jalur: `. > @whiskeysockets/baileys > ws`. Relevan bila WhatsApp Bot Baileys diaktifkan pada server Node persisten (VPS/Docker).
  2. **`zod` (`<4.6.6`, patched `>=4.6.6`, High — GHSA-mrhx-c7xc-m3w5):** *Memory exhaustion while validating oversized constrained collections*. Jalur: `. > @whiskeysockets/baileys > jimp > ... > zod`. (Root project sudah menggunakan `zod: ^4.6.6`, namun sub-dependensi `jimp` di bawah `baileys` masih menyelesaikan versi lama di lockfile).
  - *Catatan `pnpm audit` penuh (termasuk devDependencies):* Total **8 advisories** (1 Critical `cross-spawn` `<7.1.0`, 4 High, 3 Moderate) di mana 6 advisory lainnya berada di toolchain dev (`eslint`, `eslint-config-next`, `drizzle-kit` / `esbuild` `<=0.24.2`, `minimatch`).
- **Remediasi:** Tambahkan `"ws": ">=8.23.0"` dan `"zod": ">=4.6.6"` ke `overrides` (dan `pnpm.overrides` jika memakai pnpm) di `package.json`, regenerasi lockfile secara konsisten, dan audit ulang dengan `pnpm audit --prod`.
- **Verifikasi Aman:** Jalankan `pnpm audit --prod` dan pastikan output `0 vulnerabilities found`.

---

### `SEC-06` — `VISITOR_SALT` Hardcoded Fallback & Tidak Terdokumentasi di Konfigurasi Env
- **Status:** **Resolved** (2026-12-19) | **Severity Awal:** Low
- **Perbaikan Terverifikasi:** `VISITOR_SALT` dan `TRUST_CLOUDFLARE_PROXY` ditambahkan ke `.env.example` dan `src/lib/env.ts` (`EnvSchema` + `getEnvIssues()` info notice + warning log satu kali saat produksi memakai fallback di `getVisitorSalt()`).
- **Lokasi:** `src/lib/visitor-analytics.ts:97`, `.env.example`, `src/lib/env.ts`
- **Perilaku Teramati:** `hashIp(ip, salt = process.env.VISITOR_SALT || "mywebporto-vtr-salt-2026")` menggunakan salt publik statis bila `VISITOR_SALT` tidak diset. Karena `VISITOR_SALT` tidak tercantum di `.env.example` maupun dicek di `src/lib/env.ts`, deployment produksi berisiko memakai salt publik ini—memudahkan pembalikan hash IPv4 (ruang alamat hanya ~4,3 miliar) apabila data `visitor_hits` atau log ekspor bocor.
- **Remediasi:** Dokumentasikan `VISITOR_SALT` (string acak rahasia) di `.env.example`, tambahkan pemeriksaan peringatan di `getEnvIssues()` (`src/lib/env.ts`) saat produksi belum mengaturnya, dan siapkan nilai acak di env produksi.
- **Verifikasi Aman:** Periksa `getEnvIssues()` memunculkan peringatan jika `VISITOR_SALT` kosong pada `isProduction()`.

---

### `SEC-07` — Drift Dokumentasi SVG (`SECURITY.md` vs `storage.ts`), Konsistensi Gate `/api/admin/*`, & Race Condition Upload Bukti Bayar
- **Status:** **Resolved** (2026-12-19) | **Severity Awal:** Low
- **Perbaikan Terverifikasi:** `SECURITY.md` disinkronkan (`isSafeSvg` + sandbox CSP + 14 tabel RLS), `src/proxy.ts` memperluas `isAdminRoute` ke `/api/admin`, dan `uploadPaymentProof` (`src/lib/order-actions.ts`) memakai `WHERE status = 'pending' AND (payment_proof_url IS NULL OR payment_proof_url = '')` + `.returning()`.
- **Lokasi:**
  - `SECURITY.md:29, 69` vs `src/lib/storage.ts:48, 81-86, 117-122`
  - `src/proxy.ts:12` vs `src/app/api/admin/whatsapp-bot/*/route.ts`
  - `src/lib/order-actions.ts:995-1001` (`uploadPaymentProof`)
  - `src/lib/url-context.ts:114-217`
- **Detail Temuan:**
  1. **Inkonsistensi SVG:** `SECURITY.md` menyatakan SVG di-blacklist total, padahal `src/lib/storage.ts` mengizinkan `image/svg+xml` melalui filter regex `isSafeSvg()`. Risiko XSS teredam karena upload gambar hanya untuk admin (`verifyAdmin()`), endpoint publik `uploadPaymentProof` hanya mengizinkan JPEG/PNG/WEBP, dan `GET /api/media/[id]` menyajikan SVG dengan header `Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox` serta `X-Content-Type-Options: nosniff`. Namun klaim di `SECURITY.md` tetap harus disinkronkan (atau SVG dinonaktifkan bila tidak dibutuhkan di upload admin).
  2. **Perbedaan respons `/api/admin/*`:** `isAdminRoute` di `src/proxy.ts:12` hanya memeriksa `pathname.startsWith("/admin")`, bukan `/api/admin`. Seluruh 4 route `/api/admin/whatsapp-bot/*` sudah memanggil `verifyAdmin()`, tetapi membalas `401` + pesan `"Akses ditolak..."` alih-alih `404` seperti `/admin/*`, sehingga keberadaan route dapat di-enumerate.
  3. **Race Condition (TOCTOU) pada `uploadPaymentProof`:** Query `UPDATE orders` di `src/lib/order-actions.ts:995-1001` hanya memfilter `eq(schema.orders.id, order.id)` tanpa memastikan `payment_proof_url` masih `NULL`/kosong secara atomik di database. Dua request paralel pada invoice yang sama berpotensi menimpa media ID pertama (meninggalkan orphan row di tabel `media`).
  4. **Catatan Desain Lain (Non-Defect / Defense-in-Depth):**
     - `src/lib/rate-limit.ts` memakai `Map` in-memory per-instance (sudah didokumentasikan di `SECURITY.md §3.4`; tidak persisten lintas instance Vercel serverless).
     - `next.config.ts:173` menyertakan `'unsafe-inline'` pada `script-src` (dibutuhkan Clerk hydration), `img-src https:` dan `report-uri` eksternal.
     - `src/lib/url-context.ts` menerapkan anti-SSRF sangat baik, dengan catatan residual DNS rebinding antara `dns.lookup` dan `fetch()` (dampak rendah karena admin-only).
     - `cloud-ai-config.ts` / `ai-models.ts` mengizinkan `baseUrl` kustom (termasuk `http://localhost:11434/v1` untuk Ollama lokal) khusus untuk admin terotentikasi.

---

## 4. Verifikasi Keamanan yang Telah Lulus (Kontrol Terkonfirmasi)

- **Admin Auth & Fail-Closed:** `src/proxy.ts`, `src/lib/admin-auth.ts`, `src/app/admin/layout.tsx`, seluruh mutasi `actions.ts`, `order-actions.ts`, `local-upload.ts`, `system-status.ts`, dan `/api/indexnow` terverifikasi memanggil `verifyAdmin()` dan fail-closed di produksi. (`src/lib/error-utils.ts` diverifikasi *tidak* memiliki direktif `"use server"`—hanya komentar pengingat).
- **Kerentanan Umum Lainnya:**
  - `POST /api/contact`: Validasi Zod, batas payload 16 KB, honeypot, `sanitizeHeaderText` anti-CRLF, `BREVO_API_KEY` server-only, rate limit `5/10m/IP`.
  - `GET /feed.xml`: Seluruh field di-escape dengan `escapeXml()`.
  - JSON-LD (18+ titik `dangerouslySetInnerHTML`): Seluruhnya dibungkus `safeJsonLd()` (`<` → `\u003c`).
  - Secret Cloud AI & SEO: `maskKey()` & `maskToken()` memastikan key/token mentah tidak dikirim ke client component.
  - Database RLS (Offline Gate): `tests/database-rls.test.ts` lulus verifikasi statis bahwa seluruh 14 tabel di `src/db/schema.ts` memanggil `.enableRLS()` dan migrasi `0013` & `0014` mencabut seluruh hak akses `anon` & `authenticated`.
  - Git Hygiene: `git ls-files .env* deploy_package data/ scratch/` mengonfirmasi hanya `.env.example` yang terlacak git; `.env.local`, `deploy_package/.env`, `data/wa-session/`, dan `data/local-*.json` aman di `.gitignore`.

---

## 5. Cakupan yang Tidak Diperiksa (Limitations)

1. **Live Database RLS & Data Media Audit:** Uji live `DATABASE_URL` pada `tests/database-rls.test.ts` (2 test) dan `tests/media-url-audit.test.ts` (1 test) dilewati (`skipped`) sesuai permintaan audit **offline/hermetic** tanpa menyentuh database live.
2. **Produksi Live (`sigitadi.id`):** Header runtime produksi, sertifikat TLS, perilaku Clerk OAuth live (`pk_live_`), serta isolasi DNS/proxy aktual di Vercel & Cloudflare tidak diuji (`check:prod` dan `test:e2e:prod` tidak dijalankan).
3. **Pengujian Penetrasi Dinamis / Fuzzing Live:** Tidak dilakukan DAST, brute-force, atau pengujian socket Baileys aktif terhadap server berjalan.
