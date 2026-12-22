# Template Produk Toko Affiliate (mengikat)

Setiap produk afiliasi baru di `/toko` (AffiliateAja, Onenesia, atau partner
lain) wajib mengikuti pola Infory dan VisualAds AI. Produk tipis (judul + harga + satu paragraf) tidak boleh tayang.
Aturan ini dikunci oleh `tests/code-products.test.ts`; jadwal publish wajib
menyebut dokumen ini dan menjalankan tes tersebut sebelum merge.

## Identitas dan slug

- Slug huruf kecil + tanda hubung. Produk baru memakai **brand + deskriptor**
  sejak awal (contoh pola: `brand-fungsi-utama`), kecuali brand-nya sendiri
  sudah deskriptif. Slug yang sudah masuk antrean GSC jangan diganti tanpa
  redirect permanen.
- `title`/`titleEn` nama brand; kategori spesifik dan pendek, bukan “Produk Digital”
  (contoh: `Server`, bukan “VPS dan Infrastruktur Server”). Kategori
  masa depan wajib sederhana, satu atau dua kata saja.
- Gambar resmi penjual, harga dicek pada hari publish, link affiliate resmi
  dari member area (bukan link katalog biasa, bukan checkout langsung).
- Gambar disimpan lokal di repo, bukan hotlink ke host partner (URL remote
  pernah 404 untuk StoryFrame AI dan BioQu): optimalkan gambar resmi yang
  sama ke 1200x630, simpan sebagai `public/images/products/<slug>.svg`
  (SVG pembungkus WebP teroptimasi, pola BioQu), dan `thumbnailUrl` wajib
  `https://sigitadi.id/images/products/<slug>.svg`. Alt ID/EN menyesuaikan
  isi gambar final. `mergeCodeProducts` memaksa thumbnail lokal ini agar
  baris DB lama ber-URL remote tidak menghidupkannya lagi.

## Copy wajib (ID + EN)

- Deskripsi utama minimal 2 paragraf orisinal: masalah pembeli, cara produk
  membantu, untuk siapa. Jangan menyalin klaim/testimoni/harga coret penjual.
- Badge: `Rekomendasi afiliasi — belum saya uji sendiri`.
- Disclosure hanya satu kalimat ringkas di akhir deskripsi:
  “Link afiliasi — belum saya uji sendiri; saya bisa menerima komisi tanpa
  biaya tambahan untuk Anda.” Jangan memakai paragraf disclosure panjang.
- Tombol beli: `Beli` (EN: `Buy`), langsung ke link partner wajib
  `rel="noopener noreferrer nofollow sponsored"`.
- Tombol deskripsi: `Detail` (EN: `Detail`), menuju halaman detail/deskripsi
  produk. Jangan memakai label panjang seperti "Beli Langsung" atau
  "Lihat Deskripsi & Detail" pada katalog, detail, maupun dock mobile.
- Tanpa janji penghasilan/passive income, resell right, WA blast/spam, atau
  akses seumur hidup sebagai janji Sigit. Kata "lifetime"/"seumur hidup"
  tidak dipakai di copy toko; garansi dan ketentuan akses dijelaskan halaman
  partner dan CS partner.

## `seoContent` wajib lengkap

- `headline`/`headlineEn`: H1 deskriptif memuat brand + manfaat utama.
- `metaTitle` memuat brand + kategori/manfaat; `metaDescription` 90–180
  karakter, faktual, tanpa disclosure.
- `imageAlt`/`imageAltEn` deskriptif memuat brand dan fungsi produk.
- `intro`/`introEn`: minimal 2 paragraf artikel-like orisinal (masalah →
  cara kerja → nilai praktis), bukan salinan halaman penjual.
- `useCases`/`useCasesEn`: minimal 4 (“Cocok untuk”).
- `features`/`featuresEn`: minimal 5 (“Yang bisa disiapkan”), hanya fitur
  terverifikasi dari halaman penjual/member area.
- `limitations`/`limitationsEn`: minimal 4 (“Batasan yang perlu tahu”),
  wajib jujur belum diuji sendiri + harga/fitur/refund mengikuti penjual.
- `faqs`/`faqsEn`: minimal 3 tanya-jawab nyata; otomatis menjadi schema
  `FAQPage`. Schema `Product` memakai meta description, seller mengikuti partner produk (mis. AffiliateAja.com atau Onenesia),
  tanpa `aggregateRating`/review karangan.
- `internalLinks`: tepat 2 link internal kontekstual (layanan terkait +
  artikel terkait), anchor bervariasi, URL terverifikasi hidup.

## Checklist sebelum tayang

1. Harga, gambar, dan link affiliate diverifikasi hari publish.
2. `npx vitest run tests/code-products.test.ts` hijau.
3. Verifikasi live desktop + mobile: H1, deskripsi, cocok untuk, fitur,
   batasan, FAQ, badge, disclosure ringkas, CTA partner.
4. Produk muncul di `/toko`, `sitemap.xml`, dan `llms.txt`.
5. IndexNow ping; URL masuk antrean GSC (queued ≠ indexed, berhenti saat
   kuota kena).
6. Laporkan link live + yang berubah + sisa, tanpa janji page one/laku.
