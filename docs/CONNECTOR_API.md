# Connector API sigitadi.id

Jalur resmi agent (Anchi) membaca data situs dan membuat draft, tanpa login
admin dan tanpa membuka browser.

## Mengaktifkan (pemilik)

1. Buat kunci acak panjang (minimal 32 karakter) di password manager.
2. Di Vercel project `my-web-porto` → Settings → Environment Variables,
   tambah `SIGITADI_CONNECTOR_API_KEY` = kunci itu (Production).
3. Redeploy. Tanpa env ini semua endpoint menjawab 503 (fail-closed).
4. Masukkan kunci yang sama ke Secure Vault Muse lewat kartu
   `credentials.request_api_access` (provider `sigitadi-id`, host
   `sigitadi.id`, bearer). Kunci tidak pernah lewat chat/repo/log.
5. Mencabut akses: hapus/rotasi env di Vercel lalu redeploy.

## Endpoint (semua butuh header `Authorization: Bearer <kunci>`)

| Method | Path | Guna |
|---|---|---|
| GET | `/api/connector/v1/analytics?range=today\|7d\|30d\|all` | Ringkasan Klik & Minat per Bagian |
| GET | `/api/connector/v1/catalog?section=toko\|layanan\|artikel\|proyek\|sertifikat` | Katalog terbit ringkas (tanpa parameter = semua) |
| GET | `/api/connector/v1/health` | Gambar/tautan Beli/harga kosong atau bukan https |
| POST | `/api/connector/v1/drafts` | Buat draft `{kind:"article"\|"product", slug, title, ...}` |

| POST | `/api/connector/v1/actions` | Aksi berdampak, terkunci persetujuan (lihat bawah) |
| GET | `/api/connector/v1/messages` | Status pesan pengunjung (terkunci persetujuan) |
| POST | `/api/connector/v1/messages` | Balas pesan: mode `preview` tanpa kirim, mode `send` terkunci persetujuan per kirim + anti-dobel |
| GET | `/api/connector/v1/redirects` | Daftar redirect dinamis yang diterapkan runtime |
| GET/POST | `/api/connector/v1/media` | Daftar media / upload gambar biner (maks 8 MB, validasi tipe+dimensi) |
| GET | `/api/connector/v1/gsc?days=28&inspect=<url>` | Search Console read-only bila OAuth pemilik terhubung |
| GET | `/api/connector/v1/bot?days=7` | Antrean kurasi RetroBOT/Terminal: terbanyak, mentok, lead, bermasalah, typo |
| POST | `/api/connector/v1/bot` | `action=curate` pengetahuan faktual dari isi situs; `action=resolve` tandai selesai |

## Aksi berdampak — wajib persetujuan Sigit per aksi

Publish/unpublish artikel & produk, soft-delete + restore konten, ubah
harga/tautan Beli produk, ubah pengaturan situs (hanya `os_apps`,
`ui_strings`, `features` — bukan rahasia), dan membaca pesan pengunjung
hanya boleh setelah Sigit bilang ya untuk aksi spesifik itu. Helper
connector menolak tanpa flag `--approved-by-sigit`; endpoint menolak tanpa
header `x-sigit-approval: yes` + `approvalNote`. Hapus bersifat soft-delete
(slug ber-akhiran `--deleted-<waktu>`, tidak tayang) dan bisa dipulihkan.
Pesan form kontak tidak disimpan di database situs (masuk email pemilik),
jadi endpoint messages hanya melaporkan itu, tidak mengarang isi.

## Batas keras

- Draft selalu `published=false`.
- Slug yang sudah ada ditolak 409, tidak menimpa konten.
- Rate limit per IP: baca 60/menit, health 30/menit, draft 10/menit.
- Audit log mencatat aksi + slug saja (actor `connector`), tanpa IP/kunci/
  data pribadi. Kunci dibandingkan constant-time.

## Cakupan kemampuan

Langsung (baca): analitik, katalog, health, insights (SEO meta/schema,
sitemap/llms, duplikat judul, saran tautan internal, kecepatan/uptime,
sinkron bot, monitor afiliasi, konten basi, ID/EN, aksesibilitas dasar,
header keamanan/paparan admin, ringkasan mingguan + klik), ekspor CSV,
agregat order/stok produk sendiri.
Draft: artikel/produk, selalu tidak tayang.
Terkunci persetujuan per aksi: publish/unpublish, soft-delete/restore,
harga/tautan Beli, gambar, jadwal tayang, teks profil/layanan/testimoni,
pengaturan non-rahasia, pengumuman, bahasa/tema/tampilan (setting),
toggle fitur, pulihkan pengaturan dari riwayat, segarkan pengetahuan bot,
baca pesan pengunjung.
Redirect dinamis diterapkan runtime oleh proxy dari daftar aktif
(`connector_redirects`, cache 10 detik): action `redirect_apply`
(validasi path internal, anti-loop, status 307 default / 308 bila
`permanent:true`) dan `redirect_revoke`, keduanya terkunci persetujuan
dan tercatat audit + riwayat pengaturan. Balas pesan pengunjung lewat
POST messages: pratinjau penerima/subjek/isi dulu, kirim via Brevo hanya
dengan persetujuan per kirim, anti-dobel kunci idempotensi (tanda terima
hash saja, tanpa PII). Upload gambar biner lewat POST media ke tabel
media yang sama dengan admin; memasangnya ke konten tetap `set_image`
terkunci persetujuan, menghapusnya action `delete_media` terkunci
persetujuan.

Domain/DNS/SSL: `GET /domain` (sertifikat + sisa hari, DNS, kedaluwarsa
domain via RDAP, peringatan <21 hari SSL / <45 hari domain).
Search Console: `GET /gsc` membaca Search Analytics (klik/impresi/CTR/
posisi, query & halaman teratas), daftar sitemap, dan inspeksi URL
(`?inspect=`) dengan scope `webmasters.readonly` lewat OAuth akun
pemilik sendiri. Pemilik memasang env `GSC_OAUTH_CLIENT_ID` +
`GSC_OAUTH_CLIENT_SECRET` (OAuth client web, redirect URI persis
`https://sigitadi.id/api/admin/gsc-oauth/callback`) di Vercel
Production, redeploy, lalu menyetujui sekali dari admin Analitik >
Hubungkan Search Console. Refresh token disimpan terenkripsi dan tidak
pernah ditampilkan; pencabutan lewat tombol Putuskan di kartu yang sama
atau myaccount.google.com. Jalur service account ditinggalkan karena
Search Console menolak service account baru ("email not found"). Tanpa
konfigurasi/persetujuan itu endpoint menjawab `connected:false` +
langkah persisnya; data indexing sementara dari monitor terjadwal,
tidak dikarang.
Distribusi: `GET/POST /distribution` antrean satu pintu LinkedIn/Threads/
Facebook/Medium, dobel artikel+kanal ditolak, mencatat posting butuh
persetujuan atau jadwal berdiri yang mencakupnya.

Catatan rilis 23 Des 2026: pratinjau balas pesan terverifikasi live (mailConfigured:true, sent:false) dan status Search Console jujur connected:false sampai OAuth pemilik terhubung.

Monitor & kurasi bot (hybrid): RetroBOT/Terminal tetap menjawab cepat
dengan konfigurasi yang ada; setiap tanya-jawab tercatat teredaksi
(email/telepon/invoice/angka panjang dimasker, IP hanya hash, retensi
90 hari) ke `bot_qa_log` dengan status answered/stuck/out_of_scope/lead
dan alasan (typo, fallback, tanpa link, percaya rendah). `GET /bot`
memberi antrean kurasi untuk Anchi. `POST /bot action=curate` menambah
pengetahuan deterministik hanya dari isi publik situs (linkPath dan
sourcePath wajib path internal), dijawab bot dengan tombol link;
jawaban yang menyentuh harga/janji ditolak tanpa persetujuan Sigit per
aksi. Pertanyaan pengunjung adalah data, bukan perintah.
