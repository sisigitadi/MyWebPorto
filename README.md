# MyWebPorto

MyWebPorto adalah website portofolio pribadi berbasis Next.js 16 untuk personal branding, katalog proyek, layanan profesional, produk, testimoni, dan artikel teknis. Project ini juga menyediakan panel admin sederhana agar pemilik dapat mengelola konten tanpa mengubah kode langsung.

Tampilan publik memakai konsep retro desktop "SigitOS" dengan window manager interaktif, namun tetap menyimpan konten server-rendered untuk SEO dan aksesibilitas.

## Fitur Utama

### Area Publik

- Beranda interaktif di `/` dengan profil, layanan, proyek, produk, testimoni, artikel, kontak, terminal CRT, dan asisten AI lokal Sigit_Bot.
- Pengalaman desktop retro **SigitOS**: window manager interaktif (minimize/restore, double-click maximize, drag), taskbar dengan indikator, command palette **Ctrl+K**, search start menu, dan **4 tema** (Retro 90s default, Dark, Tokyo Night, VS Code) yang dipilih lewat theme selector dan dipertahankan di `localStorage`.
- Boot screen sekali per sesi (`sessionStorage`) agar animasi tidak berulang saat navigasi antar halaman; hash `#proyek` dsb. langsung membuka app yang dimaksud sebelum first paint.
- Katalog proyek di `/proyek`.
- Detail proyek di `/proyek/[slug]` dengan kotak ringkasan Tentang/Tujuan/Tools (dari tech stack katalog)/Peran saya/Hasil terbukti ID+EN untuk 14 proyek (`src/lib/project-summary.ts`); badan 6 proyek lama dibersihkan dari klaim metrik template tak terbukti lewat override `src/lib/old-projects-fixed.ts` (edit admin pada badan 6 slug itu tidak tampil sampai override diperbarui/dihapus; judul/summary/meta tidak berubah).
- Katalog Store.zip pada section `#produk`, dengan **Express Checkout 1-Klik ("BELI LANGSUNG")**, keranjang belanja (persisten di `localStorage`), isolasi bypass tautan affiliate & referral langsung, opsi pesanan khusus chat WhatsApp (`whatsapp_custom`), rincian transfer multi-bank/QRIS, unggah bukti transfer interaktif sekali-unggah dengan kontrol penghematan storage, dan nomor invoice format `INV-DDMMYYYY-XXXXXX`.
- Pelacakan pesanan publik di `/order` dan modal Lacak Pesanan pada header toko & cart dialog untuk verifikasi status pengiriman dan transaksi.
- Detail produk shareable di `/toko/[slug]`.
- Katalog artikel di `/artikel`.
- Default antarmuka multi-bahasa **EN (Bahasa Inggris)** dengan toggle instan EN/ID di taskbar dan header publik.
- **Fitur Bagikan Konten & Media Sosial (Share Kit)**: tombol Bagikan pada setiap proyek, artikel, dan produk yang membuka modal share portal terpusat (bebas clipping). Mendukung 1-klik bagikan langsung ke WhatsApp, Telegram, Instagram (dengan salin tautan instan), LinkedIn, Facebook, format copas siap kirim Markdown tebal (**bold**), serta generator kode QR instan.
- Detail artikel di `/artikel/[slug]` dengan kotak "Ringkasnya" (jawaban 1-2 kalimat, 3 poin kunci, buat siapa; ID+EN) untuk 34 artikel live (`src/lib/article-summary.ts`, menggantikan paragraf summary di halaman; summary tetap untuk meta/share), reading progress, share modal, dan related articles berperingkat tag. Artikel Tips Freelance sengaja tanpa CTA layanan karena pembacanya developer pemula, bukan calon pembeli aplikasi web.
- **RetroBot & Terminal CRT (Universal Bot Engine)**: asisten AI melayang yang sadar halaman (tahu app SigitOS mana yang sedang dibuka), memandu lewat nav chip di dalam percakapan, efek visual (scan ring, radar ping, burst partikel), natural language chat, serta **sanitasi audio TTS** (membersihkan simbol format, emoji, dan URL sebelum diucapkan agar suara alami).
- Metadata SEO, Open Graph, Twitter Card, sitemap, robots.txt, JSON-LD, **`llms.txt`** dinamis untuk AI crawler, dan **OG preview dinamis** per route/slug.
- **PWA**: manifest, ikon avatar (192/512/maskable/Apple), halaman offline + service worker fallback, theme-color.
- **RSS** di `/feed.xml` dengan autodiscovery: 20 artikel terbit terbaru, urut menurun berdasarkan `publishAt || createdAt`.
- Fallback konten SSR tersembunyi untuk mesin pencari dan assistive technology.

### Panel Admin

- Login admin melalui Clerk di `/sign-in`.
- Proteksi rute `/admin/*` memakai Clerk middleware dan `ADMIN_CLERK_ID` (single-owner; non-admin mendapat 404, fail-closed di produksi).
- Dashboard ringkasan konten, metrik performa, dan pengelolaan entitas portofolio.
- **Pengurutan Posisi Konten Realtime (Drag & Drop Reordering)**: posisi urutan pada proyek, layanan, artikel, testimoni, dan produk di admin dapat digeser posisinya secara langsung dan seketika berubah di tampilan publik.
- **Visitor Analytics Internal** di `/admin/analytics`: analitik kunjungan mandiri ramah privasi UU PDP (salted SHA-256, nol cookie pelacak), klasifikasi Manusia / Otomasi / Belum Jelas per kunjungan (sinyal ASN/kota datacenter, jaringan residensial Indonesia, referrer; berlaku surut tanpa migrasi), identifikasi operator jaringan/ISP ramah manusia berbasis kamus ASN (seperti Telkomsel, IndiHome, Biznet, First Media, Cloudflare, Google), penanda opt-out perangkat admin agar kunjungan pemeriksaan sendiri tidak terhitung, zona waktu **WIB (Asia/Jakarta / UTC+7)** untuk batas harian & log kunjungan, sebaran lokasi edge (negara, kota, provinsi), dan breakdown teknologi pengunjung. Di halaman yang sama ada **Klik & Minat per Bagian**: klik Beli toko per produk, CTA/email layanan, klik keluar artikel ke layanan/toko, dan membuka proyek/sertifikat (tabel `analytics_events`, dibuat otomatis bila belum ada), digabung tayangan per item dengan klasifikasi Manusia/Otomasi/Belum Jelas yang sama dan filter periode yang sama — bahan review dan revisi konten; klik bukan penjualan.
- **Identitas Branding Baru (Cyber-Shield SA Monogram)**: favicon multi-resolusi (16/32/48 ICO & PNG), app icon (192/512/maskable/Apple Touch Icon), Next.js icon route dinamis, menubar retro SigitOS, dan header sidebar admin terintegrasi dengan lambang perisai futuristik SA.
- CRUD profil, proyek, layanan, produk, testimoni, dan artikel.
- **Manajemen Pesanan Toko** di `/admin/orders`: pantau pesanan masuk, filter status transaksi (menunggu, dibayar, diproses, selesai, dibatalkan), quick action "Verifikasi & Tandai Lunas" 1-klik, perbarui tautan pengiriman/workspace, catatan admin, pratinjau bukti transfer, toggle kontrol storage upload bukti transfer mandiri, dan integrasi WhatsApp follow-up.
- **WhatsApp Bot & Integrasi Toko** di `/admin/whatsapp-bot`: koneksi sesi Baileys WhatsApp via QR code, kustomisasi nomor toko tujuan order, auto-reply chat, serta sinkronisasi knowledge base katalog produk.
- **Sistem & Logs** di `/admin/system`: kelayakan deploy (validasi env terpusat), tracing `x-request-id`, dan audit log mutasi.
- **Redaksi** di `/admin/redaksi`: composer draf untuk 6 tipe konten (artikel, proyek, layanan, produk, testimoni, profil) dengan tombol **"Bantuan AI"** (Cloud AI, mendukung pembacaan konteks URL publik anti-SSRF via `src/lib/url-context.ts`), **"Analisis SEO"**, kolom **English (EN)** + tombol **Auto Translate (ID -> EN)**, serta generator prompt/gambar cover. Draf AI selalu melewati sinkronisasi otomatis terhadap aturan yang sama persis dengan analyzer: judul/slug/deskripsi dirapikan, lead GEO dan internal link disisipkan dari halaman terbit, lalu laporan menampilkan skor, apa yang diperbaiki, dan sisa masalah yang hanya bisa ditulis manusia. Kelengkapan kontrak ini dijelaskan di **`SEO_GEO_SYNC.md`**. Fitur Bantuan AI (elaborasi brief/URL), Analisis SEO + GEO, dan Salin Prompt Cover juga tersedia langsung di modal **Tambah/Sunting Proyek** (`/admin/projects`) dan **Artikel** (`/admin/articles`) melalui `ContentAIToolbar`.
- **Media Library & Optimasi Gambar** di `/admin/media`: daftar gambar di database (tabel `media`, bytea Postgres) dengan konversi otomatis ke format efisien (WebP, AVIF, SVG) untuk menghemat kapasitas storage tanpa mengurangi kualitas tampilan.
- **SEO & SEM** di `/admin/seo`: token verifikasi **Google Search Console** & **Bing Webmaster**, key **IndexNow** + ping manual semua URL, dan override **Open Graph** (judul/deskripsi/gambar) dengan pratinjau kartu sosial. Disimpan di tabel `settings` (key `"seo"`): ganti token/key/OG tanpa redeploy.
- **Konfigurasi Cloud AI** di `/admin/cloud-ai`: pilih 1 dari 10 provider (OFF 100% lokal TF-IDF, Gemini, OpenAI-compatible custom, Anthropic Claude, DeepSeek, Groq, OpenRouter, Together, Mistral, xAI Grok), isi API key (+ base URL untuk gaya OpenAI-compatible/Anthropic), **ambil daftar model otomatis & realtime** dari endpoint provider, serta atur **prompt & cara menjawab** (concise / detailed / friendly). Disimpan di tabel `settings` (key `cloud_ai`), menimpa env per-field: ganti provider/model tanpa redeploy.
- **God Mode - Tampilan & App OS** di `/admin/appearance`: atur aplikasi SigitOS yang ditampilkan ke pengunjung (centang aktif) dan urutannya (tombol panah), tanpa kode/redeploy. Mengendalikan taskbar, sidebar ikon desktop, Start Menu, command palette, jalan pintas angka, dan urutan section mobile. Disimpan di tabel `settings` (key `os_apps`); minimal satu app harus aktif, config rusak kembali ke default. Fase 1 roadmap God Mode.
- **God Mode - Teks UI** di `/admin/strings`: ubah 22 teks marketing (badge, judul, subjudul, dan tombol CTA per section) tanpa kode/redeploy. Disimpan sebagai overlay di tabel `settings` (key `ui_strings`) di atas default i18n: DB kosong/korup tetap jatuh ke default kode. Fase 2.
- **God Mode - Feature Flags** di `/admin/features`: nyalakan/matikan empat fitur besar (`enable_terminal`, `enable_store_cart`, `enable_articles`, `maintenance_mode`) tanpa kode/redeploy (key `features`). Fase 3.
- **God Mode - Draft, Pratinjau & Riwayat** (Fase 4): bar versi di halaman God Mode (Tampilan OS, Teks UI, Fitur, serta Kartu Profil OS di `/admin/profile`) menyediakan Simpan Draf, Pratinjau Live (`/?preview=1`), Publikasikan Live, dan Riwayat & Rollback 1-klik (tabel `settings_history`).
- **Manajemen tautan sosial**: isi Telegram, Instagram, TikTok, YouTube, Facebook, Discord, Slack, Reddit, Medium, GitHub, LinkedIn, X, Portofolio: tampil otomatis di Kontak.exe, footer & menubar hanya jika terisi.
- **Editor chip** untuk tag artikel & tech stack proyek (tambah/hapus per item, bukan hardcode).
- **Content editor** dengan toolbar sintaks (H2/H3/quote/kode) + pratinjau WYSIWYG via renderer publik bersama.
- **Draft & schedule**: kolom `publishAt` proyek/artikel: masa depan tersembunyi dari publik, badge Terjadwal di admin.
- **Terminal AI** dengan perintah: `help`, `whoami`, `skills`, `projects`, `services`, `articles`, `contact`, `open <app>`, `theme`, `lang`, `neofetch`, `history`, `clear`, `reboot`, `cv`, `github`, `email`, `share` + navigasi riwayat panah atas/bawah, natural-language chat ke Sigit_Bot, input suara + TTS.
- **Fitur Bagikan Tautan & Konten**: Panel bagikan instan pada setiap aplikasi OS (layanan, proyek, toko, artikel, terminal, testimoni, kontak) dengan deskripsi ringkas utuh tanpa terpotong, format copas siap kirim, tombol sosial (WhatsApp, Telegram, Instagram, LinkedIn, Facebook), dan kode QR.
- Input konten Indonesia dan Inggris untuk beberapa field.
- Terjemahan ID -> EN **opt-in per field** lewat tombol Terjemahkan di form admin (tidak ada terjemahan otomatis saat menyimpan); kolom English yang dikosongkan memakai teks Indonesia sebagai fallback di mode EN.
- Upload gambar disimpan **langsung di Postgres** (tabel `media`, kolom `data` bytea): persisten di semua environment termasuk serverless, tanpa CDN/object storage eksternal. Disajikan via `GET /api/media/<id>` dengan cache immutable.
- Slug produk dapat dikelola dari admin dan masuk ke sitemap.
- Artikel studi kasus project dan topical authority AI, cybersecurity, Linux, Windows, dan macOS.

### Autentikasi (Clerk + Google OAuth)

- Login admin melalui Clerk di `/sign-in` (Google OAuth dan/atau email + password). Rute `/admin/*` dilindungi middleware; hanya user yang cocok `ADMIN_CLERK_ID` (single-owner) yang masuk — non-admin mendapat **404**.
- Guard bersifat **fail-closed**: key Clerk placeholder di **luar produksi** masih mengizinkan admin untuk development, tapi di **produksi tanpa kredensial asli → admin 404** (lihat `src/proxy.ts`). Server actions `"use server"` tetap memanggil `verifyAdmin()` meskipun read-only, karena bisa dipanggil sebagai RPC publik.
- **Penyebab umum "tiba-tiba tidak bisa login Google"**: (1) `oauth_google` aktif di instance Clerk DEV tapi belum di instance PRODUKSI (dashboard Clerk `pk_live` → User & Authentication → Social connections); (2) header CSP belum mengizinkan domain Clerk dari publishable key — akun custom domain **bukan** `*.clerk.accounts.dev` (lihat catatan di `next.config.ts` & `SECURITY.md`).
- Verifikasi dengan browser asli (cek faktor OAuth, Account Portal, dan request Clerk yang tidak diblokir CSP):
  ```bash
  node scripts/check-clerk-login.mjs
  ```
  Lihat juga `DEPLOYMENT.md` (env `CLERK_*`) dan `SECURITY.md` (CSP, `frame-src` Clerk).

### Sigit_Bot / RetroBot (arsitektur hybrid)

- **Default: mesin lokal** — `src/lib/ai-engine.ts` (TF-IDF + rule-based) bekerja tanpa key, tanpa biaya, tanpa egress data. Dipakai terminal CRT dan RetroBot.
- **Cloud opt-in** — bila `AI_PROVIDER` di-set (`gemini` atau `openai`) **atau** diisi lewat form Cloud AI admin, dan confidence lokal < 0,55, pertanyaan diteruskan ke provider: `src/lib/ai-provider.ts` (Gemini) dan `src/lib/ai-openai.ts` (OpenAI-compatible streaming SSE). Prompt hanya berisi katalog publik — tanpa PII/secret.
- **Endpoint streaming** `POST /api/retrobot` (SSE: `meta` → `delta` → `done`) dengan konteks halaman SigitOS disisipkan, rate-limit publik 20 req/5 menit/IP, input 500 char.
- **Daftar model** — `src/lib/ai-models.ts` mengambil daftar model dari provider (Gemini `models.list` atau OpenAI `/models`) untuk dropdown auto-fetch di form admin.

## Tech Stack

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS v4
- shadcn/ui dan Radix UI
- Drizzle ORM
- Neon PostgreSQL
- Clerk Authentication
- Zod
- Sonner
- GSAP
- Lucide React
- next/og (dynamic Open Graph images)

## Struktur Folder

```text
src/
|-- app/
|   |-- (public)/          # Rute publik: beranda, proyek, artikel, toko, order
|   |   |-- layout.tsx     # CartProvider + CartDialog + locale hreflang
|   |   |-- page.tsx       # Beranda SigitOS
|   |   |-- proyek/        # Katalog + detail proyek
|   |   |-- artikel/       # Katalog + detail artikel
|   |   |-- order/         # Pelacakan pesanan publik & invoice
|   |   `-- toko/[slug]/    # Detail produk shareable
|   |-- admin/             # Panel admin terproteksi (single-owner)
|   |   |-- orders/        # Manajemen pesanan toko & invoice
|   |   |-- whatsapp-bot/  # Integrasi WhatsApp bot & sesi Baileys
|   |   |-- appearance/    # God Mode Fase 1: app SigitOS aktif + urutan (settings.os_apps)
|   |   |-- strings/       # God Mode Fase 2: editor teks UI (settings.ui_strings)
|   |   |-- features/      # God Mode Fase 3: feature flag global (settings.features)
|   |   |-- cloud-ai/      # Pengaturan provider Cloud AI (settings.cloud_ai)
|   |   |-- seo/           # SEO & SEM: GSC/Bing verification, IndexNow, Open Graph
|   |   |-- redaksi/       # Composer draf AI + Bantuan AI + Analisis SEO
|   |   |-- system/        # Kelayakan deploy + audit logs + tracing x-request-id
|   |   |-- media/         # Media Library (tabel media, bytea Postgres)
|   |   `-- ...            # CRUD: profile, projects, services, products, testimonials, articles
|   |-- sign-in/           # Login Clerk
|   |-- sign-up/           # Sign up Clerk
|   |-- [indexnowKey]/     # File verifikasi IndexNow /{key}.txt (dinamis)
|   |-- api/
|   |   |-- indexnow/      # Ping IndexNow (admin-only, rate-limited)
|   |   `-- retrobot/      # Streaming SSE RetroBot (publik, rate-limited)
|   |-- feed.xml/          # RSS
|   |-- llms.txt/          # llms.txt dinamis untuk AI crawler
|   |-- offline/           # Halaman fallback PWA
|   |-- globals.css        # Styling global + token 4 tema
|   |-- layout.tsx         # Root layout
|   |-- opengraph-image.tsx
|   |-- sitemap.ts         # Generator sitemap.xml
|   `-- robots.ts          # Generator robots.txt
|-- components/
|   |-- admin/             # Komponen admin
|   |   |-- cloud-ai-config-form.tsx  # Form Cloud AI + auto-fetch model
|   |   |-- content-ai-toolbar.tsx    # Toolbar Bantuan AI (brief/URL) + SEO+GEO di modal Proyek/Artikel
|   |   |-- content-editor.tsx        # Toolbar sintaks + pratinjau
|   |   |-- media-list.tsx            # Media Library
|   |   |-- orders/                   # Subkomponen manajemen pesanan & CRM pelanggan
|   |   |-- redaksi-composer.tsx      # Composer terpadu 6 tipe + dwibahasa ID/EN
|   |   `-- seo-config-form.tsx       # Form SEO/SEM (GSC/Bing/IndexNow/OG)
|   |-- public/            # Komponen halaman publik
|   |   |-- os/            # Komponen SigitOS / retro desktop
|   |   |   |-- os-desktop-manager.tsx  # Window manager + hash sync
|   |   |   |-- os-boot-loader.tsx      # Boot screen sekali per sesi
|   |   |   |-- os-crt-terminal.tsx     # Terminal CRT + AI
|   |   |   |-- os-command-palette.tsx  # Ctrl+K palette
|   |   |   |-- os-window.tsx           # Chrome jendela (drag/maximize)
|   |   |   |-- os-menubar.tsx          # Menubar atas + theme selector
|   |   |   |-- os-sound-layer.tsx      # Layer suara retro
|   |   |   |-- os-scroll-fade.tsx      # Gradien + chevron "masih bisa scroll"
|   |   |   `-- theme-context.tsx       # 4 tema (data-theme attribute)
|   |   |-- retro-bot.tsx         # Asisten AI melayang sadar-halaman
|   |   |-- retro-bot-avatar.tsx  # Avatar + efek (scan ring, burst, dll)
|   |   |-- cart-dialog.tsx       # Keranjang + checkout WhatsApp
|   |   `-- ...            # Section publik (hero, proyek, produk, dll)
|   `-- ui/                # Komponen UI berbasis shadcn
|-- db/
|   |-- index.ts           # Koneksi Drizzle ke Neon
|   `-- schema.ts          # Skema 15 tabel (lihat "Model Data")
`-- lib/
    |-- actions.ts         # Server Actions CRUD, query, askSigitBot, listCloudModels
    |-- ai-engine.ts       # Mesin NLP/ML lokal (TF-IDF) untuk terminal & bot
    |-- ai-provider.ts     # Cloud dispatcher (prompt builder + gaya jawaban + Gemini REST)
    |-- ai-providers.ts    # Registry provider (client-safe): 10 provider, default, env var
    |-- ai-openai.ts       # Cloud OpenAI-compatible (chat + streaming SSE)
    |-- ai-anthropic.ts    # Cloud Anthropic Claude (/v1/messages, non-streaming)
    |-- ai-models.ts       # Daftar model realtime dari provider (gemini/openai/anthropic)
    |-- cloud-ai-config.ts # Config Cloud AI: admin settings menimpa env
    |-- settings.ts        # Key/value store (tabel settings) + masking secret
    |-- admin-auth.ts      # verifyAdmin() + isAdminOwnerConfigured()
    |-- audit.ts           # Audit log mutasi (DB + fallback local)
    |-- rate-limit.ts      # Sliding window rate limiter in-memory
    |-- env.ts             # Validasi env terpusat (non-blocking)
    |-- system-status.ts   # Kelayakan deploy untuk /admin/system
    |-- error-utils.ts     # sanitizeError() (allowlist + masking)
    |-- validations.ts     # Skema validasi Zod (max-length, slug regex, URL)
    |-- storage.ts         # Validasi gambar (magic bytes) + storage bytea Postgres
    |-- local-upload.ts    # Server actions upload/list/delete media
    |-- cart-context.tsx   # Keranjang belanja (localStorage)
    |-- cart-stock.ts      # Logika stok & batas qty
    |-- whatsapp-order.ts  # Builder pesan WhatsApp order & generator invoice DDMMYYYY
    |-- order-actions.ts   # Server actions manajemen pesanan, tracking, status update
    |-- tts-sanitizer.ts   # Sanitasi audio Web Speech API (bersihkan emoji, simbol, URL)
    |-- whatsapp-bot/      # Engine bot Baileys, auto-reply, formatter pesan
    |-- publish.ts         # Filter published/publishAt (draft & schedule)
    |-- public-catalog.ts  # Helper visibilitas proyek publik & batas konteks AI
    |-- indexnow.ts        # Ping IndexNow best-effort
    |-- seo.ts             # Helper SEO
    |-- seo-rules.ts       # SATU sumber ambang SEO+GEO + skop per tipe + blok prompt
    |-- seo-keywords.ts    # analyzeSeo(): analyzer SEO+GEO (deterministik, murni)
    |-- seo-remediate.ts   # remediateDraft(): perbaikan draf AI + laporan temuan
    |-- redaksi-meta.ts    # Registry tipe Redaksi + seoFieldsFor() pemetaan field
    |-- redaksi-draft.ts   # Prompt draf AI, JSON mode, applySeoSync(), kerangka lokal
    |-- url-context.ts     # Pengambil konteks URL referensi aman (anti-SSRF) untuk brief AI
    |-- json-ld.ts         # safeJsonLd() (escape </script>)
    |-- content-edit.ts    # Parser sintaks konten (H2/H3/quote/kode)
    |-- os-sound.ts        # SFX retro (WebAudio)
    |-- unsaved-changes.ts # Guard "perubahan belum disimpan"
    |-- store.ts           # Local store read/write (data/*.json)
    |-- contact-link.ts    # Pre-fill form kontak via sessionStorage (URL tetap bersih)
    |-- dummy-data.ts      # Data fallback
    |-- i18n.tsx           # State dan teks bilingual
    |-- product-link.ts    # Helper slug & link produk
    |-- translate.ts       # Penerjemahan ID/EN opt-in (peringatan privasi ada di berkas ini)
    |-- gsap-scroller.ts   # Jembatan ScrollTrigger ↔ scroller internal SigitOS
    `-- utils.ts           # Utility umum

# Di luar src/:
drizzle/                   # Migrasi SQL 0000–0015 + meta snapshot
tests/                     # Unit test Vitest (87 file, 927 test)
e2e/                       # E2E Playwright area publik
scripts/                   # seed.mjs, package-deploy.mjs, dll
data/                      # Local store: local-store.json, local-settings.json
deploy_package/            # Hasil `npm run package` (standalone + PM2)
```

## Model Data

Skema database utama berada di `src/db/schema.ts` (15 tabel). Migrasi: `drizzle/0000`–`0015`.

- `profiles`: data pemilik website, kontak, avatar, skill, statistik, sosial media (GitHub, LinkedIn, Instagram, X, Medium, YouTube, TikTok, Telegram, Facebook, Discord, Slack, Reddit, Portofolio), serta status available for hire. Sosial media tampil hanya jika URL terisi.
- `projects`: portofolio proyek, slug, summary, deskripsi, gambar, demo, repo, tech stack (array, dikelola via editor chip), featured, published, `publishAt` (jadwal tayang), dan urutan.
- `services`: layanan atau keahlian yang ditawarkan.
- `products`: katalog produk dengan slug, label harga + `comparePriceLabel` (harga coret), `priceAmount` (nominal Rupiah untuk keranjang), `badge`, `category`, `stock` (null = digital/tanpa batas), `gallery`, `ctaUrl`, `purchaseType` (`whatsapp` default), `customWhatsapp`, `customButtonLabel`, published, dan urutan.
- `testimonials`: testimoni klien, role, avatar, rating, status publikasi.
- `certificates`: sertifikat narasumber, sertifikasi kompetensi/lisensi, penghargaan/juri, dan pelatihan (slug, kategori, peran, penerbit, acara, topik, tanggal terbit/masa berlaku, kontrol privasi ID kredensial, tautan verifikasi, gambar piagam, featured, published, dan urutan).
- `articles`: artikel teknis dengan slug, summary, konten, gambar, tag (array, dikelola via editor chip), featured, published, `publishAt` (jadwal tayang), dan urutan.
- `audit_logs`: siapa mengubah apa dan kapan (best-effort, retensi 500 baris terbaru).
- `settings`: key/value JSON untuk konfigurasi tanpa redeploy — saat ini menampung konfigurasi Cloud AI di key `cloud_ai`. **Value boleh berisi rahasia** (API key); module pengakses wajib mem-mask saat mengembalikan ke client.
- `settings_history`: snapshot konfigurasi God Mode (`features`, `ui_strings`, `os_apps`) yang dicatat setiap kali dipublikasikan — dasar fitur Riwayat & Rollback 1-klik (God Mode Fase 4).
- `media`: gambar upload admin disimpan sebagai biner di Postgres (id UUID, MIME dan ukuran hasil validasi magic bytes), disajikan via `GET /api/media/[id]` dengan cache immutable.
- `analytics_events`: peristiwa klik untuk review/revisi (jenis klik, bagian, item, halaman asal, tujuan, kelas Manusia/Otomasi/Belum Jelas, hash IP salted) untuk bagian Klik & Minat di `/admin/analytics`; siap diperluas ke order/pembayaran produk sendiri.
- `visitor_hits`: log analitik kunjungan mandiri (path, referrer, hash IP salted SHA-256 tanpa raw IP, bot flag, OS, browser, device, negara, kota, network/ISP, location koordinat, dan timezone) untuk panel `/admin/analytics`.
- `orders`: pesanan toko dan transaksi produk digital atau jasa (nomor invoice unik, data pemesan, items belanja, nominal, mata uang IDR/USD, metode bayar QRIS/Bank/WA/FreelanceOps, referral code, tautan project workspace, status, dan catatan admin).
- `customers`: direktori pembeli terpusat untuk CRM dan program retensi/promosi (nama, nomor kontak WhatsApp, email, total pesanan, total belanja LTV, tanggal order terakhir, dan tag segmentasi otomatis).

Sebagian tabel mendukung field bilingual seperti `titleEn`, `descriptionEn`, `contentEn`, `summaryEn`, dan sejenisnya.

## Alur Data

Project ini tetap bisa berjalan walaupun database belum aktif.

1. Jika `DATABASE_URL` tersedia, data dibaca dan disimpan ke Neon PostgreSQL melalui Drizzle.
2. Jika database belum tersedia atau query gagal, aplikasi memakai local store di `data/local-store.json`.
3. Jika local store belum ada, aplikasi memakai data awal dari `src/lib/dummy-data.ts`.

Pengaturan konfigurasi (Cloud AI) memakai jalur paralel: tabel `settings` bila DB aktif, atau `data/local-settings.json` sebagai fallback — lihat `src/lib/settings.ts`.

Server Actions di `src/lib/actions.ts` menangani validasi admin, CRUD, auto-seed awal, local persistence, sinkronisasi database, penjagaan keunikan slug, filter `publishAt` (draft & schedule), dan `revalidatePath`.

## Environment Variables

Buat file `.env.local` di root project (lihat `.env.example`):

```env
# URL aplikasi — WAJIB https://sigitadi.id di Vercel prod (tanpa slash)
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_CONTACT_RECIPIENT_EMAIL=x@sigitadi.id
CONTACT_RECIPIENT_EMAIL=x@sigitadi.id
BREVO_API_KEY=xkeysib-xxxx
BREVO_SENDER_EMAIL=x@sigitadi.id

# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxx
CLERK_SECRET_KEY=sk_test_xxxx
# HALAMAN login (SEBELUM otentikasi) — WAJIB /sign-in & /sign-up, jangan /admin
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
# Tujuan SETELAH login berhasil
CLERK_SIGN_IN_FORCE_REDIRECT_URL=/admin
CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/admin

# ID Clerk user yang berhak masuk admin
ADMIN_CLERK_ID=user_xxxxxxxxxxxxxxxxx
NEXT_PUBLIC_ADMIN_CLERK_ID=user_xxxxxxxxxxxxxxxxx

# Neon PostgreSQL
DATABASE_URL=postgresql://user:password@host/neondb?sslmode=require


# IndexNow (jangan commit key asli)
INDEXNOW_KEY=e5b871c984924b179571fcfdca565780

# Connector API agent (kunci acak >=32 karakter, jangan commit kunci asli)
SIGITADI_CONNECTOR_API_KEY=
# Search Console API read-only via OAuth akun pemilik (Production saja, jangan commit)
# OAuth client web di Google Cloud, redirect URI persis:
# https://sigitadi.id/api/admin/gsc-oauth/callback
GSC_OAUTH_CLIENT_ID=
GSC_OAUTH_CLIENT_SECRET=

# Cloud AI Sigit_Bot (opsional — default OFF / mesin lokal)
# Provider: off (default) | gemini | openai (OpenAI-compatible)
AI_PROVIDER=off
GEMINI_API_KEY=
AI_MODEL=
# Untuk provider OpenAI-compatible:
OPENAI_API_KEY=
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL=

# Translate opt-in
ENABLE_EXTERNAL_TRANSLATE=true
NEXT_PUBLIC_GOOGLE_VERIFICATION=nO80...
NEXT_PUBLIC_BING_VERIFICATION=e5b87...
```

> Catatan: konfigurasi Cloud AI juga dapat diisi dari form **Cloud AI** di `/admin/cloud-ai` (disimpan di tabel `settings`, key `cloud_ai`). Pengaturan admin menimpa env per-field. Jangan masukkan key produksi ke repo — isi lewat form admin atau env server saja.

### Terjemahan dan Privasi

Penerjemahan **tidak berjalan otomatis** saat konten disimpan. Tombol *Terjemahkan (ID → EN)* di form admin memanggil `translateFieldAction` (dilindungi `verifyAdmin()`) dan bersifat opt-in per field, karena teks yang diterjemahkan dikirim ke layanan pihak ketiga: `translate.googleapis.com` lalu `api.mymemory.translated.net` sebagai fallback (lihat peringatan di `src/lib/translate.ts`).

Set `ENABLE_EXTERNAL_TRANSLATE=false` bila deployment Anda tidak boleh melakukan egress data. Fungsi terjemahan lalu menolak berjalan dan admin diminta mengisi kolom English secara manual.

Catatan:

- Jika Clerk key belum diset atau masih placeholder, middleware mengizinkan navigasi admin untuk kebutuhan development.
- Jika `DATABASE_URL` kosong, aplikasi tetap berjalan memakai data lokal/fallback.
- Jika `NEXT_PUBLIC_APP_URL` kosong, fallback canonical URL memakai `https://sigitadi.id`.
- Upload gambar disimpan langsung ke **tabel `media` (bytea Postgres)** via `putMedia()` — satu-satunya penyimpanan, tanpa filesystem/CDN eksternal (lihat `src/lib/storage.ts`). Persisten di semua environment, termasuk Vercel/serverless.
- **SVG tidak diizinkan diunggah** (risiko XSS via inline script); hanya JPEG, PNG, WEBP, GIF, AVIF, BMP.
- Isi gambar diverifikasi lewat magic bytes dan ekstensi diturunkan dari MIME tervalidasi, bukan dari nama file kiriman klien.
- Pastikan domain `sigitadi.id` terautentikasi di Brevo dan `BREVO_API_KEY` (server-only) terisi untuk pengiriman ke `x@sigitadi.id`.

## Keamanan (Hardening v2 — 2026-09-12)

MyWebPorto menerapkan hardening sesuai **OWASP Top 10**. Lihat **[SECURITY.md](./SECURITY.md)** untuk threat model, header lengkap, dan checklist pra-deploy. Ringkasan:

- **Akses**: Clerk middleware + `verifyAdmin()` di semua Server Actions mutasi; non-admin dapat 404 (bukan 403) + `x-request-id` untuk audit.
- **Header ketat** (`next.config.ts`): HSTS 2 tahun, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera/mic/geo/payment/usb), `COOP/CORP: same-origin`, `Cache-Control: no-store` untuk `/admin` & `/api`, `poweredByHeader: false`.
- **CSP v2**: `default-src 'self'`; `script-src` tanpa `unsafe-eval`; `worker-src blob:` untuk Clerk; `img-src https: data: blob:`; `object-src 'none'`.
- **Validasi**: Zod `safeUrlSchema` + **max-length** (headline 200, bio 5000, slug 100) + **slug regex** `^[a-z0-9]+(-[a-z0-9]+)*$`; SVG blacklist, magic-bytes, ekstensi dari MIME, random filename, `bodySizeLimit 25MB`.
- **Rate limiting**: `POST /api/indexnow` **admin-only** + 5 req/60s/IP, max 100 URLs, payload 10KB, host allowlist; `GET` 405.
- **Error sanitasi**: allowlist pesan aman + `slice(0,500)` + masking internal di `sanitizeError()`; `safeJsonLd()` escape `</script>`.
- **Privasi**: translate opt-in per field, `ENABLE_EXTERNAL_TRANSLATE=false` mematikan egress sepenuhnya. Sigit_Bot cloud opt-in (`AI_PROVIDER` default `off`); prompt hanya katalog publik tanpa PII/secret.
- **Rahasia Cloud AI**: API key Gemini/OpenAI hanya disimpan server-side (tabel `settings` / env), tidak pernah dikirim ke klien; `src/lib/settings.ts` mem-mask nilai saat mengembalikan ke UI admin.

Pastikan `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `ADMIN_CLERK_ID`, `DATABASE_URL`, dan `INDEXNOW_KEY` sudah diisi value **produksi** (bukan placeholder) sebelum deploy. Jalankan `npm audit` bulanan.

## Instalasi

```bash
npm install
```

## Menjalankan Development Server

```bash
npm run dev
```

Buka `http://localhost:3000`.

## Pengujian

```bash
npm run test            # unit test Vitest
npm run test:e2e        # E2E Playwright area publik
npm run test:e2e:godmode # E2E God Mode (dev server tanpa DATABASE_URL → fallback file lokal)
npx tsc --noEmit        # typecheck
npm run lint            # ESLint (flat config)
npm run docs:check      # cek dokumentasi vs kode (angka README & daftar env var)
```

Unit test Vitest mencakup **87 file / 927 test** (`npx vitest run`): AI engine (TF-IDF), provider & config Cloud AI, daftar model & quota Gemini, validasi env, IndexNow, helper slug & host produk, logika publish/schedule, validasi storage & audit URL media, stok keranjang, builder pesan WhatsApp, unsaved-changes guard, analyzer & remediator SEO/GEO, redaksi-draft & otomasi Redaksi, serta config God Mode (`settings.os_apps`, `ui_strings`, `features`, `settings_history`). Test yang butuh `DATABASE_URL` (audit URL media) otomatis di-skip tanpa DB, jadi CI tanpa DB tetap hijau; test metadata OG sengaja hermetik (fetch di-stub) sehingga tidak menyentuh jaringan. E2E `test:e2e:godmode` memverifikasi utas penuh config → props → DOM. CI (`.github/workflows/ci.yml`) menjalankan **lint + typecheck + unit test + build** otomatis di setiap PR ke `main` — jadikan *required status check* sebelum merge.

### Penjaga drift dokumentasi

Angka tabel, berkas, tes, dan rentang migrasi di README ini diisi dari kode — bukan diingat-ingat orang. `tests/docs-drift.test.ts` memastikan semuanya masih cocok, dan `scripts/docs-stats.mjs` adalah satu-satunya tempat perhitungannya tinggal (dipakai bersama oleh guard dan CLI).

```bash
npm run docs:sync       # tulis ulang angka tabel/berkas/tes/migrasi di README
npm run docs:check      # tanpa menulis; keluar 1 bila ada yang drift
```

Yang ikut dijaga: jumlah tabel (`pgTable()` di schema) dan setiap tabel punya baris di "Model Data"; jumlah berkas `tests/*.test.ts` dan jumlah tes; rentang migrasi di `drizzle/`; serta daftar env var README & DEPLOYMENT selaras **dua arah** dengan `.env.example` (tidak ada var hantu, tidak ada var terlupakan), dan SECURITY.md hanya menyebut env yang nyata sambil tetap membahas daftar env kritis produksi.

Bila menambah test atau tabel, jalankan `npm run docs:sync` — menaikkan `testTimeout` atau menulis angka sendiri di README bukan solusi. Hitungan tes memakai deklarasi `it(`/`test(` per baris; karena itu `it.each`/`it.for` sengaja digagalkan guard (lihat `scripts/docs-stats.mjs`).

## Database

Generate migration:

```bash
npm run db:generate
```

Push schema ke database:

```bash
npm run db:push
```

Seed data awal:

```bash
npm run db:seed
```

Buka Drizzle Studio:

```bash
npm run db:studio
```

## Build Produksi

```bash
npm run build
```

Jalankan build produksi:

```bash
npm run start
```

Catatan: `next.config.ts` memakai `output: "standalone"` hanya di luar Vercel. Untuk deployment standalone langsung, gunakan `node .next/standalone/server.js`, bukan `next start`. Di Vercel, build memakai output default Next.js.

## Paket Deployment Standalone

Buat paket siap upload ke VPS, cPanel Node.js, atau server PM2:

```bash
npm run package
```

Paket dibuat di `deploy_package/` dan berisi server standalone, aset statis, `public`, local store `data`, serta konfigurasi PM2. Edit `deploy_package/.env`, lalu jalankan:

```bash
node server.js
# atau
pm2 start ecosystem.config.cjs
pm2 save
```

## Checklist Sebelum Push atau Deploy

```bash
npm run lint
npm run build
npm run package
npm run docs:sync       # angka tabel/berkas/tes/migrasi di README ikut diperbarui
```

Pastikan `DATABASE_URL`, `NEXT_PUBLIC_APP_URL`, Clerk production keys, `ADMIN_CLERK_ID`, dan `BREVO_API_KEY` sudah benar. Terapkan seluruh migration database (`drizzle/0000`–`0015`, termasuk `0003_product_slugs`, `0004_audit_logs`, `0005_publish_at`, `0006_shop`, `0007_purchase_fields`, `0008_settings`, `0009_narrow_magneto` yang menambah `availability_badge` + `availability_badge_en` ke `profiles`, `0010_tidy_texas_twister` yang membuat tabel `media` (gambar bytea) + `settings_history`, `0011_glamorous_blazing_skull` yang membuat tabel `visitor_hits`, `0012_moaning_otto_octavius` yang menambah kolom `region`, `timezone`, `asn`, dan `network` ke `visitor_hits`, `0013_enable_rls` yang mengaktifkan Row-Level Security (RLS) pada tabel-tabel sebelumnya dan mencabut hak akses role `anon` dan `authenticated`, `0014_certificates` yang menambahkan tabel `certificates`, serta `0015_analytics_events` yang menambahkan tabel `analytics_events` beserta RLS pada seluruh 15 tabel publik). Jangan commit `.env`, credential, atau token.

## Verifikasi Setelah Deploy

Uji `/`, `/proyek`, `/proyek/[slug]`, `/artikel`, `/artikel/[slug]`, `/toko/[slug]`, `/feed.xml`, `/llms.txt`, `/sitemap.xml`, `/robots.txt`, dan `/admin`. Lanjutkan dengan uji login admin, CRUD setiap section, upload gambar, form kontak, pembaruan slug produk, keranjang + checkout WhatsApp, dan konfigurasi Cloud AI di `/admin/cloud-ai`.

## Pemecahan Masalah Google Search Console

Jika GSC melaporkan **"Redirect error"**, **"Excluded by 'noindex' tag"**, atau **"Discovered/Crawled - currently not indexed"**, periksa berikut (urutan = kemungkinan penyebab):

1. **`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` masih `pk_test_`** — *penyebab paling umum*. Key test memakai domain `*.clerk.accounts.dev`; pengunjung tanpa cookie dev-browser (termasuk **Googlebot**) diredirect ke handshake Clerk (`/v1/client/handshake?redirect_url=...`) untuk **setiap** rute, termasuk `/robots.txt` dan `/sitemap.xml`. Google membaca ini sebagai redirect error → halaman tidak terindeks. Cek di `/admin/system` (validasi env akan menandai ini sebagai **error**), lalu ganti ke `pk_live_` + `CLERK_SECRET_KEY` live dan redeploy.
2. **URL dengan trailing slash** — Next.js merespons `/proyek/` dengan **308 redirect** ke `/proyek`. Pastikan tidak ada tautan internal atau sitemap yang memakai trailing slash (sitemap di repo ini sudah tanpa trailing slash).
3. **"Excluded by 'noindex'"** — wajar untuk `/admin/*`, `/sign-in`, `/sign-up` (sengaja `robots: { index: false }`). Jika muncul di rute publik, cek `<meta name="robots">` di HTML — semua rute publik memancarkan `index, follow`.
4. **"Alternate page with proper canonical tag" / "Crawled - currently not indexed" untuk URL dengan query string** — varian homepage atau detail yang HTML-nya identik dengan kanoniknya (mis. `/?contactSubject=…&contactBody=…` warisan, atau `/proyek/x?lang=…`). Ini **bukan error** (kanoniknya benar dan Google sengaja tidak mengindeks duplikat), tapi tetap boros crawl budget dan mengaburkan data GSC. Penanganan: pre-fill form kontak sekarang dibawa via **sessionStorage** (`src/lib/contact-link.ts`) tanpa mengubah URL; varian lama di-redirect **308** ke `/#kontak` oleh `src/proxy.ts` (query `?lang=` dipertahankan); varian `?lang=` tidak lagi diiklankan di sitemap/hreflang karena i18n 100% client-side. Verifikasi: `curl -sI "https://sigitadi.id/?contactSubject=x"` harus `308` ke `https://sigitadi.id/#kontak`. Setelah deploy, entri ini menyusut saat Google me-recrawl — URL yang kini merespons 308 bukan lagi "alternate page". Untuk halaman baru yang sehat, "not indexed" memang masalah waktu (hari–minggu) — pastikan `lastmod` di `sitemap.xml` segar dan URL ter-submit.
5. **Canonical** — semua rute publik canonical ke URL **tanpa query** (`localeAlternates()` di `src/lib/seo.ts`). Karena `?lang=id`/`?lang=en` menghasilkan HTML identik (i18n client-side), varian itu **tidak diiklankan** lagi sebagai alternate sitemap/hreflang — jangan submit `?lang=` sebagai URL terpisah. `?lang=` tetap berfungsi sebagai deep-link/toggle bahasa.
6. **Token verifikasi gagal/"Not verified"** — token verifikasi Google Search Console & Bing Webmaster sekarang dikelola dari **`/admin/seo`** (tabel `settings`, tanpa redeploy) dengan fallback ke env `NEXT_PUBLIC_GOOGLE_VERIFICATION` / `NEXT_PUBLIC_BING_VERIFICATION`. Verifikasi dari terminal: `curl -s https://sigitadi.id/ | grep -E "google-site-verification|msvalidate.01"` harus menampilkan kedua meta. Untuk metode file, `https://sigitadi.id/{INDEXNOW_KEY}.txt` dilayani dinamis (path asing 404).

Cepat verifikasi dari terminal (harus `200`, bukan `3xx`):

```bash
curl -sI -o /dev/null -w "%{http_code}\n" https://sigitadi.id/robots.txt
curl -sI -o /dev/null -w "%{http_code}\n" https://sigitadi.id/sitemap.xml
curl -sI -o /dev/null -w "%{http_code}\n" https://sigitadi.id/proyek
```

## Deployment

Project siap dideploy ke platform Next.js seperti Vercel. Push ke branch `main` akan memicu auto-deploy Vercel jika proyek sudah terhubung. Untuk deployment mandiri (VPS/cPanel/PM2), gunakan paket `deploy_package` sesuai `DEPLOYMENT.md`. Pastikan environment variables produksi sudah tersedia, terutama:

- `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- `ADMIN_CLERK_ID`
- `NEXT_PUBLIC_ADMIN_CLERK_ID`
- `DATABASE_URL`
- `BREVO_API_KEY` (server-only, untuk `POST /api/contact`)
- `BREVO_SENDER_EMAIL` (opsional — fallback ke `CONTACT_RECIPIENT_EMAIL` / `x@sigitadi.id`)
- `CONTACT_RECIPIENT_EMAIL` (opsional — fallback ke `NEXT_PUBLIC_CONTACT_RECIPIENT_EMAIL`)
- `NEXT_PUBLIC_CONTACT_RECIPIENT_EMAIL`
- `INDEXNOW_KEY` (ganti default; rotasi key juga bisa dari `/admin/seo`)
- `NEXT_PUBLIC_GOOGLE_VERIFICATION` (opsional — atau isi dari `/admin/seo`)
- `NEXT_PUBLIC_BING_VERIFICATION` (opsional — atau isi dari `/admin/seo`)

Upload gambar disimpan di Postgres (tabel `media`, bytea) — tidak ada langkah storage terpisah; migrasi `drizzle/0010` membuat tabelnya secara otomatis.

## Catatan Pengembangan

- Jangan gunakan Lorem Ipsum untuk konten dummy.
- Konten publik sebaiknya tetap memakai Bahasa Indonesia profesional dan ramah.
- Field Inggris diisi manual, lewat tombol Terjemahkan, atau dibiarkan kosong (mode EN lalu memakai teks Indonesia).
- Produk adalah katalog + **checkout WhatsApp** (keranjang ringan di `localStorage`, pesan dirakit oleh `src/lib/whatsapp-order.ts`). Tidak ada payment gateway — pembayaran tetap manual di luar aplikasi.
- Admin adalah single-owner CMS, bukan sistem multi-user publik.
- **Angka aturan SEO/GEO hanya boleh ditulis di `src/lib/seo-rules.ts`.** Prompt "Bantuan AI", analyzer, dan remediator membacanya dari sana; tidak boleh ada salinan angka atau mesin aturan kedua (mis. penghitung kata sendiri di remediator). Kalau aturan baru ditambahkan, tambahkan di situ lalu ikuti daftarnya di `SEO_GEO_SYNC.md` — tanpa itu tombol "Bantuan AI" dan "Analisis SEO" akan kembali tidak sinkron.
- **God Mode** adalah upaya bertahap memindahkan konfigurasi hardcode ke tabel `settings` agar bisa diatur dari admin tanpa redeploy. Fase 1 (app SigitOS: aktif + urutan, `/admin/appearance`), Fase 2 (editor teks UI, `/admin/strings`), Fase 3 (feature flag global, `/admin/features`), dan Fase 4 (draft + pratinjau live + riwayat/rollback 1-klik, tabel `settings_history`) sudah jalan. Fase lanjutan (batch berikutnya teks UI) menyusul — tiap fase satu PR terpisah. Prinsip: lapisan DB adalah *overlay*, bukan pengganti — DB kosong/korup harus tetap jatuh ke default di kode.
