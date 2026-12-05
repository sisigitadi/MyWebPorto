# Rencana Migrasi Hosting — Ekosistem `sigitadi.id` (DewaBiz → HostingMurah)

**Dokumen Acuan & Panduan Operasional (Arsitektur Final Disetujui)**  
**Status Eksekusi (2026-12-06):** **SELESAI & TERVERIFIKASI LIVE** — Cutover Nameserver 7/7 domain ke `ns1/ns2.hostingmurah.co.id`, AutoSSL Wildcard (19/19 host valid hingga `2027-03-05`), migrasi 10 app + MariaDB `apologet_psn` (34 tabel), Maildir `x@sigitadi.id` (119 pesan) + forwarder, autentikasi domain Brevo (`brevo-code`, `brevo1/2._domainkey`, SPF gabungan `6/10` DNS lookup, `_dmarc`), serta migrasi form kontak `sigitadi.id` ke Brevo API v3 (`POST /api/contact`) telah selesai (tanpa menyimpan secret/password di repo).  
**Tanggal Diperbarui:** 2026-12-06  
**Hosting Lama (Sumber):** DirectAdmin — **DewaBiz** (`zilong.dewabiz.com:2222/evo/`, akun `pbwwhlex`, IP `103.153.3.19`, NS `da1.dewabiz.com` / `da2.dewabiz.com`)  
**Hosting Baru (Tujuan):** cPanel — **HostingMurah** (`rinjani.hostingmurah.co.id:2083`, paket `Cloud Lifetime` `#558`, server `Dermaga-1`, akun `apologet`, IP `103.119.237.133`, NS `ns1.hostingmurah.co.id` / `ns2.hostingmurah.co.id`)  
**Status Registrar Domain:** Seluruh 7 domain tetap dikelola di registrar DewaBiz hingga menjelang jatuh tempo (**H-30**); **Nameserver (DNS Zone), 10 aplikasi hosted DewaBiz, 6 domain statis + 1 subdomain, database MariaDB `psn`, dan email `x@sigitadi.id`** dipindahkan ke cPanel HostingMurah. Aplikasi yang sudah berjalan di **Vercel** dan **GitHub Pages** **tetap di platform masing-masing** melalui replikasi DNS record.

---

> [!CAUTION]
> **PERINGATAN ISOLASI KRITIS — AKUN CPANEL `apologet` TIDAK KOSONG!**  
> Akun cPanel HostingMurah (`apologet`, `/home/apologet`) **sudah memiliki Primary Domain aktif**: **`apologetislamindonesia.web.id`** yang menjalankan aplikasi **SIAP APII** di:
> - `/home/apologet/public_html` (`api/`, `database/`, `portal/`, `public/`, `php.ini`)
> - `/home/apologet/siap_apii_vault/`
> - `/home/apologet/siap_apii_config.php`
>
> **ATURAN WAJIB:** **JANGAN PERNAH** menyentuh, menimpa, atau menghapus `/home/apologet/public_html`, `apologetislamindonesia.web.id`, `/home/apologet/siap_apii_vault/`, maupun `/home/apologet/siap_apii_config.php`. Seluruh 7 domain dan 11 subdomain migrasi **wajib dibuat sebagai Addon Domain / Subdomain terisolasi** dengan Document Root terpisah di luar `public_html`.

---

## 1. Ringkasan Infrastruktur & Arsitektur Final

### 1.1 Perbandingan Hosting Lama vs Baru
| Aspek | DewaBiz (DirectAdmin — Lama) | HostingMurah (cPanel — Baru) |
| :--- | :--- | :--- |
| **Panel & Server** | DirectAdmin (`zilong.dewabiz.com:2222/evo/`) | cPanel `138.0.18` Jupiter (`rinjani.hostingmurah.co.id:2083`, `Dermaga-1`, LiteSpeed) |
| **Akun & Home Dir** | `pbwwhlex` (`/home/pbwwhlex`) | `apologet` (`/home/apologet`) |
| **IP Publik** | `103.153.3.19` | `103.119.237.133` |
| **Nameserver** | `da1.dewabiz.com`, `da2.dewabiz.com` | `ns1.hostingmurah.co.id`, `ns2.hostingmurah.co.id` |
| **Kuota Disk & Limit** | `168.7 MB / 5 GB` (`11,069` inodes) | `20 GB` disk (terpakai `3.66 MB`), Unlimited Addon/Subdomain/Email/DB; CloudLinux `3 GB RAM`, `40 Entry Processes`, `60 MB/s I/O`, `120 NPROC` |
| **Runtime** | PHP `8.2`, MariaDB `10.11.19`, tanpa Node.js App Selector | PHP Selector / MultiPHP, MariaDB/MySQL (prefix `apologet_`), PostgreSQL, Setup Node.js App (`20.20.2`, `22.23.4`, `24.22.1`), Setup Python App |
| **Akses CLI** | SSH aktif | **SSH Access** aktif (**Web Terminal tidak tersedia** di cPanel) |

### 1.2 Pembagian Platform (Arsitektur Hybrid — Zero Unnecessary Migration)
| Platform | Hostname yang Dilayani | Tindakan Migrasi |
| :--- | :--- | :--- |
| **HostingMurah cPanel (`103.119.237.133`)** | **7 Addon Domain** (`sigitadi.id` web root kosong + 6 domain statis) + **11 Subdomain aktif** (10 app DewaBiz di bawah `sigitadi.id` termasuk Laravel `api.psn` + `porto.sigitadi.my.id`) + **Email `x@sigitadi.id`** | **Migrasi penuh** (file, MariaDB `apologet_psn`, Maildir `3.13 MB`, forwarder, AutoSSL, DNS Zone). |
| **Vercel (Tetap — Tidak Dipindah)** | `sigitadi.id` (MyWebPorto Next.js 16), `www.sigitadi.id`, `apii.sigitadi.id`, `freelanceops.sigitadi.id`, `psn.sigitadi.id`, `siapii.sigitadi.id`, `socialbiz.sigitadi.id` | **Replikasi DNS saja** (1 `A` record apex + 6 `CNAME`). Jangan buat folder web / Node.js app duplikat di cPanel. |
| **GitHub Pages (Tetap — Tidak Dipindah)** | `glossary.sigitadi.id`, `porto.sigitadi.id`, `prompt.sigitadi.id`, `rtrw.sigitadi.id`, `socops.sigitadi.id`, `trainingwbk.sigitadi.id` | **Replikasi DNS saja** (6 `CNAME` → `sisigitadi.github.io.`). Jangan buat folder web di cPanel. |
| **Layanan Eksternal Lain (Tetap)** | **Supabase PostgreSQL** (`*.pooler.supabase.com:6543`), **Clerk** (`clerk.sigitadi.id` + 4 CNAME lain), **Cloudflare Worker** (`portofolio-visitor-tracker.si-sigitadi.workers.dev`), **Formspree**, **GitHub Actions** (`prod-health.yml`) | **Replikasi 5 CNAME Clerk & TXT verifikasi GSC** secara persis di Zone Editor cPanel. |

---

## 2. Inventaris Lengkap Domain, Aplikasi, Database & Email

### 2.1 Tujuh (7) Addon Domain di cPanel HostingMurah
Seluruh 7 domain dibuat sebagai **Addon Domain** dengan Document Root terisolasi di luar `/home/apologet/public_html`:

| No | Domain | Stack di DewaBiz | Penanganan di cPanel HostingMurah |
| :-: | :--- | :--- | :--- |
| 1 | `sigitadi.id` | `public_html` kosong (apex di Vercel) | Addon Domain (biarkan web root kosong; apex `A` → `216.198.79.1` Vercel; dipakai untuk Zone Editor, Email `x@sigitadi.id`, & induk 10 subdomain). |
| 2 | `digizigi.biz.id` | Static HTML (`index.html`, ~65–115 KB) | Addon Domain terisolasi + salin file statis + AutoSSL. |
| 3 | `digizigi.my.id` | Static HTML (`index.html`, ~65–115 KB) | Addon Domain terisolasi + salin file statis + AutoSSL. |
| 4 | `digizigi.web.id` | Static HTML (`index.html`, ~65–115 KB) | Addon Domain terisolasi + salin file statis + AutoSSL. |
| 5 | `sigitadi.biz.id` | Static HTML (`index.html`, ~65–115 KB) | Addon Domain terisolasi + salin file statis + AutoSSL. |
| 6 | `sigitadi.my.id` | Static HTML (`index.html`, ~65–115 KB) + subdomain `porto.sigitadi.my.id` | Addon Domain terisolasi + subdomain `porto.sigitadi.my.id` (Static HTML) + AutoSSL. |
| 7 | `sigitadi.web.id` | Static HTML (`index.html`, ~65–115 KB) | Addon Domain terisolasi + salin file statis + AutoSSL. |

### 2.2 Sepuluh (10) Aplikasi DewaBiz di Bawah `sigitadi.id` (+ `porto.sigitadi.my.id`)
Semua 11 subdomain aktif berikut dibuat di **cPanel → Domains** dengan Document Root masing-masing (`A 103.119.237.133`):

| No | Subdomain | Stack & Komponen | Catatan Khusus Migrasi |
| :-: | :--- | :--- | :--- |
| 1 | `api.psn.sigitadi.id` | **Laravel PHP 8.2 Backend** (`artisan`, `composer.json`, `.env`, `.env.production`, `.htaccess`, `vendor/`, `storage/`) | Sambungkan ke MariaDB baru **`apologet_psn`** (impor dari dump `pbwwhlex_psn.sql`, 34 tabel, ~2.25 MB). Pastikan versi PHP `8.2`, Document Root sesuai konfigurasi Laravel, izin tulis `storage/` & `bootstrap/cache/`, dan ganti kredensial DB + path `/home/pbwwhlex` (jika ada) di `.env`. |
| 2 | `ctf-judge.sigitadi.id` | **Vite Static SPA + PWA** (`index.html`, `assets/`, `.htaccess`, `sw.js`, `manifest.json`) | Pastikan `.htaccess` SPA fallback ikut tersalin agar routing client-side tidak 404. |
| 3 | `smartcv.sigitadi.id` | **Static HTML/CSS/JS PWA** (`index.html`, `ai-engineer.html`, `secops-engineer.html`, `app.js`, `styles.css`, `sw.js`, `generator/`, `icons/`) | Salin seluruh direktori termasuk `generator/` & `icons/`. |
| 4 | `cdn.sigitadi.id` | Single-file Static HTML (`index.html`, ~430 KB) | Sebelumnya `502` & SSL mismatch (`zilong.dewabiz.com`) di DewaBiz → pastikan masuk **AutoSSL** di cPanel. |
| 5 | `presentasi-apii.sigitadi.id` | Single-file Static HTML (`index.html`, ~123.8 KB) | Sebelumnya di ACME skip list DewaBiz → pastikan masuk **AutoSSL**. |
| 6 | `datara.sigitadi.id` | Single-file Static HTML (`index.html`, ~107.7 KB) | Sebelumnya di ACME skip list DewaBiz → pastikan masuk **AutoSSL**. |
| 7 | `akp.sigitadi.id` | Single-file Static HTML (`index.html`, ~76.2 KB) | Sebelumnya di ACME skip list DewaBiz → pastikan masuk **AutoSSL**. |
| 8 | `pjt.sigitadi.id` | Single-file Static HTML (`index.html`, ~68.7 KB) | Salin file statis + AutoSSL. |
| 9 | `sdnporga6-perpus.sigitadi.id` | Single-file Static HTML (`index.html`, ~49.5 KB) | Sebelumnya di ACME skip list DewaBiz → pastikan masuk **AutoSSL**. |
| 10 | `abuaaf.sigitadi.id` | Single-file Static HTML (`index.html`, ~43.8 KB) | Sebelumnya `502` & SSL mismatch (`zilong.dewabiz.com`) di DewaBiz → pastikan masuk **AutoSSL**. |
| 11 | `porto.sigitadi.my.id` | Single-file Static HTML | Subdomain di bawah `sigitadi.my.id` + AutoSSL. |

### 2.3 Database & Email yang Dimigrasi
- **MariaDB (`api.psn.sigitadi.id`):**
  - Sumber: `pbwwhlex_psn` (`2.25 MB`, `34` tabel, MariaDB `10.11.19`).
  - Tujuan cPanel: buat DB **`apologet_psn`** + user **`apologet_psn`** (*ALL PRIVILEGES*, password acak kuat — simpan hanya di `.env` Laravel di server, jangan pernah dicatat di dokumen/git).
- **Email (`sigitadi.id`):**
  - Buat akun **`x@sigitadi.id`** di **cPanel → Email Accounts** (password kuat baru).
  - Salin **Maildir `3.13 MB`** dari DewaBiz (pertahankan struktur `cur/`, `new/`, dan seluruh subfolder IMAP) atau sinkron via IMAPSync.
  - Buat **Forwarder** di **cPanel → Forwarders**: `x@sigitadi.id` → **`si.sigitadi@gmail.com`**.
  - Aktifkan **SPF & DKIM** (`default._domainkey`) melalui **cPanel → Email Deliverability** untuk `sigitadi.id` (menggantikan IP lama `103.153.3.19` dengan IP HostingMurah `103.119.237.133`).
  - Tambahkan record baru **`_dmarc.sigitadi.id`** (`TXT`: `v=DMARC1; p=none; rua=mailto:x@sigitadi.id`) yang sebelumnya belum ada di DewaBiz.

---

## 3. Inventaris Lengkap DNS Zone `sigitadi.id` (45+ Records)

> [!IMPORTANT]
> **Seluruh record di bawah WAJIB terpasang lengkap di cPanel Zone Editor (`sigitadi.id`) SEBELUM cutover Nameserver.**  
> Kehilangan 1 dari 5 CNAME Clerk akan memutus login `/admin`; kehilangan apex `A 216.198.79.1` atau CNAME Vercel/GitHub Pages akan menjatuhkan `sigitadi.id` dan proyek eksternal!

### 3.1 Nameserver & Mail Routing (3 Records)
| Host / Name | Type | Priority | Target / Value | Keterangan |
| :--- | :---: | :---: | :--- | :--- |
| `@` (`sigitadi.id.`) | `NS` | — | `ns1.hostingmurah.co.id.` | Nameserver HostingMurah #1 |
| `@` (`sigitadi.id.`) | `NS` | — | `ns2.hostingmurah.co.id.` | Nameserver HostingMurah #2 |
| `@` (`sigitadi.id.`) | `MX` | `10` | `mail.sigitadi.id.` | Mail server cPanel HostingMurah |

### 3.2 Vercel Hosts — Tetap di Vercel (7 Records)
| Host / Name | Type | Target / Value | Keterangan |
| :--- | :---: | :--- | :--- |
| `@` (`sigitadi.id.`) | `A` | `216.198.79.1` | **MyWebPorto (Next.js 16 — Vercel)** *(timpa default A record cPanel!)* |
| `www` | `CNAME` | `861d658ae0ebb705.vercel-dns-017.com.` | Redirect `308` → `https://sigitadi.id/` |
| `apii` | `CNAME` | `a78222b3fcc3e538.vercel-dns-017.com.` | App APII (Vercel) |
| `freelanceops` | `CNAME` | `334f63ec3a3d3dfd.vercel-dns-017.com.` | FreelanceOps (Vercel) |
| `psn` | `CNAME` | `7a9c206b96f27d3f.vercel-dns-017.com.` | Frontend PSN (Vercel) |
| `siapii` | `CNAME` | `3e8cffbb0e16a642.vercel-dns-017.com.` | SIAPII (Vercel) |
| `socialbiz` | `CNAME` | `cname.vercel-dns.com.` | SocialBiz (Vercel) |

### 3.3 GitHub Pages Hosts — Tetap di GitHub Pages (6 Records)
| Host / Name | Type | Target / Value |
| :--- | :---: | :--- |
| `glossary` | `CNAME` | `sisigitadi.github.io.` |
| `porto` | `CNAME` | `sisigitadi.github.io.` |
| `prompt` | `CNAME` | `sisigitadi.github.io.` |
| `rtrw` | `CNAME` | `sisigitadi.github.io.` |
| `socops` | `CNAME` | `sisigitadi.github.io.` |
| `trainingwbk` | `CNAME` | `sisigitadi.github.io.` |

### 3.4 Clerk Custom Domain — WAJIB PERSIS (5 Records)
| Host / Name | Type | Target / Value | Fungsi |
| :--- | :---: | :--- | :--- |
| `clerk` | `CNAME` | `frontend-api.clerk.services.` | Clerk Frontend API (`pk_live_`) |
| `accounts` | `CNAME` | `accounts.clerk.services.` | Clerk Account Portal |
| `clkmail` | `CNAME` | `mail.8ocrh3pfic6p.clerk.services.` | Clerk Email Return-Path (SendGrid) |
| `clk._domainkey` | `CNAME` | `dkim1.8ocrh3pfic6p.clerk.services.` | Clerk DKIM Key #1 |
| `clk2._domainkey` | `CNAME` | `dkim2.8ocrh3pfic6p.clerk.services.` | Clerk DKIM Key #2 |

### 3.5 HostingMurah cPanel Apps & Mail (`A` → `103.119.237.133`, 14+ Records)
| Host / Name | Type | Target / Value | Keterangan |
| :--- | :---: | :--- | :--- |
| `api.psn` | `A` | `103.119.237.133` | Laravel PHP 8.2 + MariaDB `apologet_psn` |
| `ctf-judge` | `A` | `103.119.237.133` | Vite SPA + PWA |
| `smartcv` | `A` | `103.119.237.133` | Static HTML/CSS/JS PWA |
| `cdn` | `A` | `103.119.237.133` | Static HTML |
| `presentasi-apii` | `A` | `103.119.237.133` | Static HTML |
| `datara` | `A` | `103.119.237.133` | Static HTML |
| `akp` | `A` | `103.119.237.133` | Static HTML |
| `pjt` | `A` | `103.119.237.133` | Static HTML |
| `sdnporga6-perpus` | `A` | `103.119.237.133` | Static HTML |
| `abuaaf` | `A` | `103.119.237.133` | Static HTML |
| `mail` | `A` | `103.119.237.133` | Mail server (MX target) |
| `ftp`, `pop`, `smtp` | `A` | `103.119.237.133` | Record layanan standar cPanel |
| `www.<subdomain>` *(opsional)* | `A` / `CNAME` | `103.119.237.133` | Dipertahankan otomatis oleh cPanel untuk subdomain aktif (`abuaaf`, `cdn`, `ctf-judge`, `smartcv`, dll.) |

### 3.6 TXT Records — Verifikasi, SPF, DKIM & DMARC (4+ Records)
| Host / Name | Type | Value | Keterangan |
| :--- | :---: | :--- | :--- |
| `@` (`sigitadi.id.`) | `TXT` | `"google-site-verification=nO80bNSBPyrM7VQYvpPKCmgcQVBuJ_7Ydaxhfsk5Vbw"` | Verifikasi Google Search Console (salin persis) |
| `@` (`sigitadi.id.`) | `TXT` | `"v=spf1 +a +mx +ip4:103.119.237.133 ~all"` *(sesuai cPanel Email Deliverability)* | SPF baru untuk server HostingMurah |
| `default._domainkey` | `TXT` | *(Generated otomatis oleh cPanel Email Deliverability)* | DKIM key baru HostingMurah |
| `_dmarc` | `TXT` | `"v=DMARC1; p=none; rua=mailto:x@sigitadi.id"` | **BARU** — sebelumnya tidak ada di DewaBiz |

*(Catatan: Untuk 6 domain statis lainnya — `digizigi.{biz,my,web}.id`, `sigitadi.{biz,my,web}.id` — pastikan record `A` apex & `www` mengarah ke `103.119.237.133`, ditambah `porto.sigitadi.my.id` `A 103.119.237.133`, serta salin TXT/MX/CNAME kustom apa pun bila ditemukan saat audit DNS 6 domain di DewaBiz.)*

---

## 4. Catatan Teknis Kritis & Risiko

1. **HSTS `includeSubDomains; preload` Aktif di `sigitadi.id`:**
   - `next.config.ts` mengirim `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`. Browser otomatis memaksa HTTPS di **seluruh** `*.sigitadi.id` tanpa opsi bypass.
   - Di DewaBiz, 6 subdomain (`abuaaf`, `akp`, `cdn`, `datara`, `presentasi-apii`, `sdnporga6-perpus`) sempat tidak memiliki sertifikat SSL (`zilong.dewabiz.com` mismatch). Di HostingMurah, **seluruh 10 subdomain cPanel wajib diaktifkan AutoSSL** segera setelah DNS cutover.
2. **Jangan Buat Folder Web / Node App untuk Host Vercel & GitHub Pages:**
   - 7 host Vercel dan 6 host GitHub Pages hanya dikelola lewat **Zone Editor** (DNS). Pastikan cPanel tidak meng-override apex `sigitadi.id` kembali ke `103.119.237.133` saat menambahkan subdomain (selalu periksa ulang record `A @` di Zone Editor sebelum cutover).
3. **Catatan Khusus Bila Suatu Saat Memindahkan MyWebPorto (Next.js 16) dari Vercel ke cPanel Node.js:**
   - `scripts/package-deploy.mjs` yang dijalankan di Windows membundel binary native `@img/sharp-win32-x64` padahal `sharp` diimpor runtime di `src/app/api/media/[id]/route.ts`, `src/lib/og-image.ts`, dan `src/lib/storage.ts` → wajib build di Linux atau install `@img/sharp-linux-x64` via SSH.
   - `next.config.ts` membakar CSP `clerk.sigitadi.id` dan seluruh `NEXT_PUBLIC_*` **pada saat `next build`** (bukan saat runtime); `.env.local` lokal berisi `pk_test_` (`careful-bluejay-7114.clerk.accounts.dev`), jadi build produksi wajib memakai `pk_live_` & `NEXT_PUBLIC_APP_URL=https://sigitadi.id` **sebelum** `next build`.
   - `server.js` standalone Next.js **tidak** membaca file `.env` otomatis → env var wajib diinput lewat UI **Setup Node.js App** atau wrapper `dotenv`.
   - CloudLinux Passenger melarang direktori `node_modules` reguler di root app (harus symlink `nodevenv`), menidurkan proses idle (WhatsApp Bot Baileys tidak bisa 24/7), dan perlu cek firewall outbound TCP port **`6543`** ke Supabase Transaction Pooler.
   - Oleh karena itu, **mempertahankan `sigitadi.id` di Vercel saat ini adalah keputusan arsitektur yang tepat dan bebas risiko**.

---

## 5. Checklist Eksekusi & Verifikasi

### Fase 1 — Ekstraksi DewaBiz (Read-Only) & Provisioning cPanel HostingMurah
- [ ] **Backup penuh DewaBiz (read-only, tanpa menghapus apa pun):**
  - [ ] Cek DNS Zone & email/forwarder dari 6 domain tambahan (`digizigi.{biz,my,web}.id`, `sigitadi.{biz,my,web}.id`).
  - [ ] Ekspor MariaDB `pbwwhlex_psn` (34 tabel, ~2.25 MB) → `pbwwhlex_psn.sql`.
  - [ ] Arsipkan seluruh 10 app aktif `sigitadi.id` (termasuk Laravel `api.psn` penuh), 6 domain statis + `porto.sigitadi.my.id`, serta Maildir `x@sigitadi.id` (`3.13 MB`).
- [ ] **Provisioning cPanel HostingMurah (`apologet`, `103.119.237.133`):**
  - [ ] Verifikasi **tidak menyentuh** `/home/apologet/public_html`, `apologetislamindonesia.web.id`, `siap_apii_vault/`, dan `siap_apii_config.php`.
  - [ ] Buat 7 Addon Domain + 11 Subdomain aktif dengan Document Root terisolasi.
  - [ ] Buat MariaDB `apologet_psn` + user `apologet_psn` (*ALL PRIVILEGES*) & impor `pbwwhlex_psn.sql`.
  - [ ] Unggah & ekstrak seluruh file 10 app `sigitadi.id` + 6 domain statis + `porto.sigitadi.my.id`; sesuaikan `.env` Laravel `api.psn` (DB `apologet_psn`, PHP 8.2, izin `storage/`).
  - [ ] Buat email `x@sigitadi.id`, impor Maildir `3.13 MB`, buat forwarder `x@sigitadi.id` → `si.sigitadi@gmail.com`, aktifkan SPF & DKIM di **Email Deliverability**.
  - [ ] Lengkapi **Zone Editor** `sigitadi.id` dengan seluruh **45+ record** pada Bagian 3 (termasuk apex `A 216.198.79.1`, 6 CNAME Vercel, 6 CNAME GitHub Pages, **5 CNAME Clerk**, TXT GSC, SPF, DKIM, dan `_dmarc`).

---

### Fase 2 — Checklist Verifikasi Pra-Cutover (Sebelum Ubah Nameserver)
*Lakukan seluruh pengujian ini sebelum mengarahkan trafik publik ke HostingMurah.*

- [ ] **Audit DNS Zone cPanel (`sigitadi.id`) 1-lawan-1:**
  - [ ] `@ A` = `216.198.79.1` (bukan `103.119.237.133`!).
  - [ ] 5 CNAME Clerk (`clerk`, `accounts`, `clkmail`, `clk._domainkey`, `clk2._domainkey`) persis karakter-per-karakter.
  - [ ] 6 CNAME Vercel (`www`, `apii`, `freelanceops`, `psn`, `siapii`, `socialbiz`) & 6 CNAME GitHub Pages (`glossary`, `porto`, `prompt`, `rtrw`, `socops`, `trainingwbk`) lengkap.
  - [ ] `MX 10 mail.sigitadi.id.`, `mail A 103.119.237.133`, TXT GSC, SPF, DKIM, dan `_dmarc` lengkap.
- [ ] **Uji langsung ke server HostingMurah (`103.119.237.133`) via `curl --resolve` atau file `hosts` Windows sementara (`C:\Windows\System32\drivers\etc\hosts`):**
  ```text
  103.119.237.133 api.psn.sigitadi.id ctf-judge.sigitadi.id smartcv.sigitadi.id cdn.sigitadi.id
  103.119.237.133 presentasi-apii.sigitadi.id datara.sigitadi.id akp.sigitadi.id pjt.sigitadi.id
  103.119.237.133 sdnporga6-perpus.sigitadi.id abuaaf.sigitadi.id
  103.119.237.133 digizigi.biz.id digizigi.my.id digizigi.web.id
  103.119.237.133 sigitadi.biz.id sigitadi.my.id sigitadi.web.id porto.sigitadi.my.id
  ```
  - [ ] `api.psn.sigitadi.id` membalas JSON `200 OK` dan berhasil query MariaDB `apologet_psn` tanpa error Laravel/500.
  - [ ] `ctf-judge.sigitadi.id` & `smartcv.sigitadi.id` (SPA/PWA) render penuh, aset JS/CSS/icons `200 OK`.
  - [ ] 7 subdomain statis (`cdn`, `presentasi-apii`, `datara`, `akp`, `pjt`, `sdnporga6-perpus`, `abuaaf`) render HTML penuh (tidak lagi `502`).
  - [ ] 6 domain statis + `porto.sigitadi.my.id` render HTML penuh.
  - [ ] **Uji regresi isolasi:** pastikan `https://apologetislamindonesia.web.id` (SIAP APII) tetap normal 100% dan tidak terdampak sama sekali.
  - [ ] Login Roundcube/Webmail untuk `x@sigitadi.id` di cPanel HostingMurah dan pastikan arsip email lama (`3.13 MB`) terbaca utuh.
  - [ ] **Hapus kembali baris sementara** di file `hosts` Windows dan jalankan `ipconfig /flushdns`.
- [ ] **Gate lokal MyWebPorto:** `npm run check:media` lulus (exit code `0`, 19/19 pass).

---

### Fase 3 — Cutover Nameserver Manual (di Client Area DewaBiz)
*Lakukan pada jam trafik rendah (mis. malam hari WIB).*

- [ ] Masuk ke **Client Area DewaBiz → Domains → My Domains**.
- [ ] Untuk **`sigitadi.id`** dan ke-6 domain lainnya (`digizigi.biz.id`, `digizigi.my.id`, `digizigi.web.id`, `sigitadi.biz.id`, `sigitadi.my.id`, `sigitadi.web.id`):
  - Buka menu **Nameservers** → pilih **Use custom nameservers**.
  - Ganti dari `da1.dewabiz.com` / `da2.dewabiz.com` menjadi:
    - **Nameserver 1:** `ns1.hostingmurah.co.id`
    - **Nameserver 2:** `ns2.hostingmurah.co.id`
  - Simpan perubahan.
- [ ] Pantau propagasi DNS (`Resolve-DnsName sigitadi.id -Type NS -Server 1.1.1.1` / `nslookup -type=ns sigitadi.id 8.8.8.8`) hingga menampilkan `ns1/ns2.hostingmurah.co.id` (umumnya 15 menit–4 jam, maksimal 24–48 jam).
- [ ] **JANGAN hapus akun, file, database, atau email di DirectAdmin DewaBiz selama minimal 48–72 jam** pasca-cutover sebagai jaring pengaman rollback.

---

### Fase 4 — AutoSSL & Verifikasi Pasca-Cutover
*Jalankan segera setelah DNS resolve ke `ns1/ns2.hostingmurah.co.id`.*

- [ ] **Aktivasi AutoSSL di cPanel HostingMurah:**
  - Buka **cPanel → Security → SSL/TLS Status** (atau **Let's Encrypt™ SSL**).
  - Centang seluruh 6 domain statis + `porto.sigitadi.my.id` + seluruh **10 subdomain aktif `sigitadi.id`** (`api.psn`, `ctf-judge`, `smartcv`, `cdn`, `presentasi-apii`, `datara`, `akp`, `pjt`, `sdnporga6-perpus`, `abuaaf`) + `mail.sigitadi.id`.
  - Klik **Run AutoSSL** dan pastikan seluruh domain/subdomain memperoleh sertifikat hijau valid (memperbaiki error SSL lama pada `abuaaf`, `cdn`, `akp`, `datara`, `presentasi-apii`, `sdnporga6-perpus` agar patuh terhadap HSTS `includeSubDomains`).
  - *(Catatan: `sigitadi.id`, `www.`, dan host Vercel/GitHub Pages tetap mengelola SSL otomatis di Vercel/GitHub Pages.)*
- [ ] **Verifikasi DNS & Live HTTP/HTTPS:**
  - [ ] `sigitadi.id` (`A 216.198.79.1`), `www.sigitadi.id`, `freelanceops.sigitadi.id`, `apii`, `psn`, `siapii`, `socialbiz` tetap `200 OK` / `308` di **Vercel**.
  - [ ] `porto`, `socops`, `prompt`, `glossary`, `rtrw`, `trainingwbk` tetap `200 OK` di **GitHub Pages**.
  - [ ] 5 CNAME Clerk resolve normal (`clerk.sigitadi.id` → `frontend-api.clerk.services`).
  - [ ] 10 subdomain HostingMurah (`api.psn`, `ctf-judge`, `smartcv`, `cdn`, `presentasi-apii`, `datara`, `akp`, `pjt`, `sdnporga6-perpus`, `abuaaf`) + 6 domain statis + `porto.sigitadi.my.id` seluruhnya `200 OK` dengan HTTPS valid (`103.119.237.133`).
  - [ ] `apologetislamindonesia.web.id` (SIAP APII) tetap normal 100%.
- [ ] **Verifikasi Otomatis & Fungsional MyWebPorto + Email:**
  - [ ] Jalankan smoke test produksi:
    ```bash
    npm run check:prod
    node scripts/check-clerk-login.mjs
    ```
  - [ ] Uji login `/admin` via Clerk (`clerk.sigitadi.id`): pastikan **0 CSP error** di DevTools Console.
  - [ ] Uji kirim email eksternal **ke** `x@sigitadi.id` → masuk ke Roundcube HostingMurah **dan** ter-forward ke `si.sigitadi@gmail.com`.
  - [ ] Uji kirim email **dari** `x@sigitadi.id` ke Gmail → cek header email di Gmail (`SPF: PASS`, `DKIM: PASS`, `DMARC: PASS`).
  - [ ] Jalankan manual workflow GitHub Actions **`.github/workflows/prod-health.yml`** dan pastikan hijau.

---

### Fase 5 — Rencana Rollback (Darurat)
Karena seluruh file, MariaDB `pbwwhlex_psn`, Maildir, dan DNS Zone di DewaBiz **tidak dihapus selama 48–72 jam**:
1. Masuk ke **Client Area DewaBiz → Domains → My Domains → Nameservers**.
2. Kembalikan Nameserver domain terdampak ke `da1.dewabiz.com` dan `da2.dewabiz.com`.
3. Dalam beberapa menit–jam sesuai TTL, seluruh trafik kembali ke DirectAdmin DewaBiz (`103.153.3.19`) tanpa kehilangan data (seluruh host Vercel, GitHub Pages, dan Supabase DB tidak terpengaruh sama sekali).

---

### Fase 6 — Transfer Registrar Domain (H-30 Sebelum Expired)
Saat masa aktif masing-masing dari 7 domain (`sigitadi.id`, `digizigi.{biz,my,web}.id`, `sigitadi.{biz,my,web}.id`) di DewaBiz mendekati akhir (**ideal H-30 sebelum jatuh tempo**):
1. Pastikan email kontak WHOIS/registrant aktif untuk menerima email persetujuan transfer.
2. Di **Client Area DewaBiz → Domains → My Domains** untuk tiap domain:
   - Nonaktifkan **Registrar Lock (Transfer Lock)**.
   - Minta & salin **EPP Code (Auth Code)**.
3. Ajukan **Transfer Domain** di registrar tujuan (mis. HostingMurah.co.id atau registrar `.id` pilihan) dengan memasukkan EPP Code.
4. Setujui email konfirmasi transfer. Karena **Nameserver sudah aktif di `ns1/ns2.hostingmurah.co.id` sejak Fase 3**, perpindahan registrar berlangsung **100% tanpa downtime**.
