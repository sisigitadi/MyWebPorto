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
Planned/untested jujur: redirect dinamis baru tercatat sebagai permintaan
(belum diterapkan runtime), balas pesan pengunjung belum ada jalur kirim
(pesan masuk email pemilik), upload biner gambar lewat connector belum
ada (set_image menerima URL/path yang sudah ada).

Domain/DNS/SSL: `GET /domain` (sertifikat + sisa hari, DNS, kedaluwarsa
domain via RDAP, peringatan <21 hari SSL / <45 hari domain).
Search Console: `GET /gsc` melaporkan status integrasi dengan jujur —
belum terhubung sampai service account dipasang; data indexing sementara
dari monitor terjadwal.
Distribusi: `GET/POST /distribution` antrean satu pintu LinkedIn/Threads/
Facebook/Medium, dobel artikel+kanal ditolak, mencatat posting butuh
persetujuan atau jadwal berdiri yang mencakupnya.
