import type { ProjectData } from "@/lib/dummy-data";

/**
 * Proyek terkurasi di kode, pola yang sama dengan CODE_ARTICLES:
 * halaman publik tetap tampil walau barisnya belum ada di database.
 * Bila admin membuat proyek dengan slug yang sama, baris database
 * yang menang — entri kode hanya mengisi slug yang masih kosong,
 * jadi admin tetap bisa mengambil alih kontennya kapan pun.
 *
 * Agency Hub adalah portal yang saya pakai sendiri untuk menerima
 * permintaan proyek dan menjalankan pekerjaan klien. Isi halaman ini
 * hanya menyebut perilaku yang memang ada di portal; tidak ada angka
 * hasil, jumlah klien, atau klaim harga.
 */
export const AGENCY_HUB_PROJECT: ProjectData = {
  id: "code-agency-hub",
  slug: "agency-hub",
  title: "Agency Hub: Portal Proyek & Permintaan Klien",
  titleEn: "Agency Hub: Client Project & Request Portal",
  summary:
    "Portal yang saya bangun untuk mengelola permintaan proyek, proposal, portal klien, dokumen, dan notifikasi WhatsApp dalam satu alur yang jelas untuk kedua pihak.",
  summaryEn:
    "The portal I built to handle project requests, proposals, the client portal, documents, and WhatsApp notifications in one flow that stays clear for both sides.",
  description: `Chat yang tercecer itu sumber salah paham paling gampang di pekerjaan freelance: kebutuhan awal di WhatsApp, revisi di email, invoice entah di folder mana. Agency Hub saya bangun supaya urusan itu punya satu rumah. Calon klien mengisi permintaan proyek, saya meninjaunya, lalu pekerjaan berjalan di portal yang sama sampai dokumen serah terima.

Kalau mau melihat bentuknya sebelum membaca lebih jauh, buka [demo Agency Hub](https://agency.sigitadi.id/?demo=1). Demo memakai data contoh, bukan data klien sungguhan.

## Alurnya, dari formulir sampai serah terima

1. **Permintaan masuk.** Formulir menyesuaikan diri dengan layanan yang dipilih — pertanyaan untuk pembuatan website beda dengan chatbot WhatsApp atau audit keamanan. Tautan dari halaman layanan di situs ini juga bisa membuka formulir dengan layanan yang sudah terpilih.
2. **Peninjauan dan proposal.** Saya membaca kebutuhan, menyusun ruang lingkup, lalu mengirim proposal. Pekerjaan baru mulai setelah proposal disetujui dan pembayaran awal terverifikasi; urutan itu saya tulis terang-terangan di layar sukses formulir supaya tidak ada yang mengira proyek langsung jalan begitu formulir terkirim.
3. **Portal klien.** Setelah proyek dibuat, klien mendapat akses portal untuk melihat progres, tahap yang sedang berjalan, dan giliran siapa berikutnya — menunggu saya, atau menunggu data dari klien. Aksesnya memakai PIN, dan notifikasi WhatsApp untuk tindakan klien membawa tautan masuk yang berlaku terbatas, jadi klien tidak perlu mengetik PIN setiap kali.
4. **Daftar pekerjaan bersama.** Hal yang sudah disepakati tetapi belum tertulis di formulir bisa ditambahkan kedua pihak ke satu daftar yang sama. Istilahnya saya jaga: itu pekerjaan yang sudah disepakati, bukan tambahan di luar kesepakatan.
5. **Dokumen dan penutup.** Proposal, invoice, kwitansi, dan dokumen serah terima dibuat dari data proyek yang sudah ada, lalu diarsipkan sebagai PDF yang bisa diunduh klien dari portal.

## Keputusan UI/UX yang paling terasa

Portal ini mode terang saja. Saya sempat mempertimbangkan mode gelap, lalu membatalkannya: klien membuka portal dari ponsel di kondisi cahaya macam-macam, dan satu mode yang kontrasnya saya periksa di semua perangkat lebih bisa diandalkan daripada dua mode yang setengah-setengah.

Beberapa detail kecil yang sengaja saya rapikan setelah mengujinya sebagai calon klien, lalu sebagai klien, lalu sebagai pengembang: dropdown harus terlihat seperti pilihan, kolom teks harus terlihat bisa diisi, kolom detail opsional mengikuti layanan yang dipilih, dan label tahap tidak boleh terpotong di tengah kata di layar sempit. Angka yang tampil ke klien — misalnya batas waktu respons dan masa berlaku proposal — saya buat sebagai pengaturan yang bisa saya ubah, bukan teks yang terkunci di kode.

Bahasa antarmukanya Indonesia dan Inggris, termasuk tombol dan pesan di luar formulir utama. Itu penting karena sebagian klien lebih nyaman membaca syarat proposal dalam bahasa Inggris, dan setengah terjemahan justru bikin ragu.

## Di balik layar

Frontend-nya HTML, CSS, dan JavaScript biasa yang di-hosting statis. Backend-nya Google Apps Script dengan Google Sheets sebagai penyimpanan data proyek dan Google Drive untuk arsip dokumen klien. Notifikasi WhatsApp bersifat klik-untuk-kirim: portal menyiapkan isi pesan dan tautannya, saya yang menekan kirim. Saya memilih begitu supaya tidak ada pesan otomatis yang terkirim dengan isi yang belum saya baca.

Pilihan stack ini bukan yang paling canggih, dan memang bukan itu tujuannya. Untuk portal satu orang, yang saya butuhkan adalah biaya jalan yang ringan, data yang bisa saya periksa langsung, dan deploy yang tidak menyita waktu. Konsekuensinya juga saya terima: panggilan ke Apps Script tidak secepat server khusus, jadi halaman portal saya buat menampilkan kerangka dan data tersimpan lebih dulu, baru menyusul data segar dari server.

Pola portal seperti ini — formulir yang menyesuaikan layanan, status yang jelas giliran siapa, dokumen dari data yang sama — adalah pola yang sama yang saya tawarkan di [pembuatan aplikasi web](/pembuatan-web-app) dan [otomasi workflow AI](/otomasi-workflow-ai), disesuaikan dengan proses bisnis masing-masing, bukan disalin mentah-mentah.

## Pertanyaan Umum

### Apakah demo Agency Hub memakai data klien asli?

Tidak. Demo di [agency.sigitadi.id/?demo=1](https://agency.sigitadi.id/?demo=1) memakai data contoh supaya alur formulir dan portal bisa dilihat tanpa menyentuh proyek siapa pun.

### Kenapa pekerjaan tidak langsung mulai setelah formulir terkirim?

Karena formulir adalah bahan peninjauan, bukan kesepakatan. Saya perlu membaca kebutuhan, menyusun ruang lingkup, dan mengirim proposal dulu. Pekerjaan mulai setelah proposal disetujui dan pembayaran awal terverifikasi, dan urutan itu ditampilkan di portal agar kedua pihak memegang pegangan yang sama.

### Bagaimana klien masuk ke portalnya?

Klien menerima akses portal dengan PIN. Untuk tindakan yang perlu dilakukan klien, notifikasi WhatsApp menyertakan tautan masuk yang berlaku terbatas dan bisa dicabut, dengan PIN tetap sebagai jalan masuk cadangan.

### Bisakah portal seperti ini dibuat untuk bisnis saya?

Bisa, dengan alur yang disesuaikan: jenis layanan, tahap pekerjaan, dan dokumennya mengikuti proses bisnis Anda. Contoh penerapannya saya jelaskan di halaman [pembuatan aplikasi web](/pembuatan-web-app); untuk mulai, kirim kebutuhan lewat formulir kontak di situs ini atau email ke x@sigitadi.id.`,
  descriptionEn: `Scattered chats are the easiest source of misunderstanding in freelance work: the initial brief on WhatsApp, revisions in email, the invoice in some folder nobody remembers. I built Agency Hub so all of that has one home. A prospective client submits a project request, I review it, and the work then runs in the same portal through to the handover documents.

If you would rather see the shape of it first, open the [Agency Hub demo](https://agency.sigitadi.id/?demo=1). The demo uses sample data, never real client data.

## The flow, from form to handover

1. **Request comes in.** The form adapts to the selected service — the questions for a website differ from those for a WhatsApp chatbot or a security audit. Links from the service pages on this site can also open the form with the service already selected.
2. **Review and proposal.** I read the brief, scope the work, and send a proposal. Work starts only after the proposal is approved and the initial payment is verified; I state that order plainly on the form's success screen so nobody assumes a project starts the moment the form is sent.
3. **Client portal.** Once the project exists, the client gets portal access to see progress, the current stage, and whose turn is next — mine, or waiting on client data. Access uses a PIN, and WhatsApp notifications for client actions carry a time-limited sign-in link, so the client does not have to type the PIN every time.
4. **Shared work list.** Anything already agreed but not yet written in the form can be added by either side to one shared list. I keep the wording deliberate: it is agreed work, not an extra outside the agreement.
5. **Documents and closing.** Proposals, invoices, receipts, and handover documents are generated from the project data already entered, then archived as PDFs the client can download from the portal.

## The UI/UX decisions you actually feel

The portal is light mode only. I considered a dark mode and dropped it: clients open the portal on phones in all kinds of lighting, and one mode whose contrast I check on every device beats two half-checked modes.

A few small details I cleaned up after testing it as a prospective client, then as a client, then as the developer: dropdowns must look like choices, text fields must look fillable, optional detail fields follow the selected service, and stage labels must never split mid-word on a narrow screen. Numbers shown to clients — response-time limits, proposal validity — are settings I can change, not text locked in code.

The interface runs in Indonesian and English, including buttons and messages outside the main form. That matters because some clients prefer reading proposal terms in English, and a half-translated screen only creates doubt.

## Behind the scenes

The frontend is plain HTML, CSS, and JavaScript on static hosting. The backend is Google Apps Script, with Google Sheets storing project data and Google Drive archiving client documents. WhatsApp notifications are click-to-send: the portal prepares the message and link, and I press send. I chose that so no automatic message ever goes out with wording I have not read.

This stack is not the fanciest option, and that was never the goal. For a one-person portal I need light running costs, data I can inspect directly, and deploys that do not eat my day. I accept the trade-off too: Apps Script calls are not as fast as a dedicated server, so portal pages render the shell and cached data first, then fresh server data follows.

This portal pattern — a form that adapts to the service, status that shows whose turn it is, documents generated from the same data — is the same pattern I offer in [web application development](/pembuatan-web-app) and [AI workflow automation](/otomasi-workflow-ai), adapted to each business process rather than copied as-is.

## Frequently Asked Questions

### Does the Agency Hub demo use real client data?

No. The demo at [agency.sigitadi.id/?demo=1](https://agency.sigitadi.id/?demo=1) uses sample data so the form and portal flow can be explored without touching anyone's project.

### Why doesn't work start as soon as the form is sent?

Because the form is review material, not an agreement. I read the brief, scope the work, and send a proposal first. Work starts after the proposal is approved and the initial payment is verified, and that order is shown in the portal so both sides hold the same reference.

### How does a client sign in to the portal?

The client receives portal access with a PIN. For actions the client needs to take, the WhatsApp notification includes a time-limited sign-in link that can be revoked, with the PIN kept as the fallback.

### Can a portal like this be built for my business?

Yes, with the flow adapted: service types, work stages, and documents follow your business process. I describe that offering on the [web application development](/pembuatan-web-app) page; to start, send your needs through the contact form on this site or email x@sigitadi.id.`,
  thumbnailUrl: "/proyek/agency-hub.svg",
  techStack: [
    "HTML",
    "CSS",
    "JavaScript",
    "Google Apps Script",
    "Google Sheets",
    "Google Drive",
    "WhatsApp",
  ],
  demoUrl: "https://agency.sigitadi.id/?demo=1",
  featured: true,
  published: true,
  order: 0,
  createdAt: "2026-12-17",
  updatedAt: "2026-12-17T01:30:00.000Z",
};


export const ARYAMARKET_PROJECT: ProjectData = {
  id: "code-aryamarket",
  slug: "aryamarket",
  title: "AryaMarket: Demo E-Commerce Fashion",
  titleEn: "AryaMarket: Fashion E-Commerce Demo",
  summary: "Demo toko fashion yang saya siapkan untuk portofolio: katalog, keranjang, checkout, pelacakan pesanan, dan konsol admin berjalan dengan data contoh di browser pengunjung.",
  summaryEn: "A fashion store demo I prepared for my portfolio: catalogue, cart, checkout, order tracking, and an admin console running on sample data in the visitor's browser.",
  description: `AryaMarket adalah versi demo portofolio dari pola toko fashion yang saya bangun: etalase editorial, katalog produk, keranjang, checkout, pelacakan pesanan, dan konsol admin dalam satu antarmuka. Saya mengganti nama dan seluruh datanya menjadi contoh fiktif, jadi pengunjung bisa mencoba alurnya tanpa menyentuh data bisnis atau pelanggan mana pun.

Buka [demo AryaMarket](https://aryamarket.sigitadi.id/) untuk mencobanya langsung. Untuk konsol admin demo, gunakan operator bebas dan PIN demo1234. Kode demonya terbuka di [github.com/sisigitadi/aryamarket](https://github.com/sisigitadi/aryamarket).

## Yang bisa dicoba

Pengunjung bisa menelusuri katalog, membuka detail produk, memilih varian, memasukkan barang ke keranjang, menghitung ongkir contoh, lalu menyelesaikan checkout contoh. Pesanan yang dibuat tersimpan hanya di browser pengunjung. Di sisi admin, demo yang sama memperlihatkan pengelolaan katalog, stok, pesanan, promo, konten etalase, dan pengaturan toko dengan data contoh.

Saya sengaja mempertahankan tampilan dan alur aslinya supaya calon klien bisa menilai UI/UX-nya apa adanya: hierarki katalog, tombol yang jelas di ponsel, formulir checkout yang tidak berputar-putar, dan status pesanan yang mudah dibaca. Yang berubah hanya identitas dan datanya.

## Keamanan demo

Demo ini tidak terhubung ke backend, database, spreadsheet, atau akun WhatsApp sungguhan. Nomor, email, tautan marketplace, dan PIN di dalamnya adalah contoh. Perubahan pengunjung tersimpan di penyimpanan browser mereka sendiri dan bisa hilang bila data browser dibersihkan.

Pola toko seperti ini saya tawarkan lewat [pembuatan website](/pembuatan-website) dan [pembuatan aplikasi web](/pembuatan-web-app), disesuaikan dengan katalog, pembayaran, pengiriman, dan proses operasional masing-masing bisnis.

## Pertanyaan Umum

### Apakah AryaMarket toko sungguhan?

Bukan. AryaMarket adalah demo portofolio dengan produk, harga, pesanan, dan kontak contoh.

### Apakah checkout demo mengirim pesanan ke penjual?

Tidak. Checkout hanya mensimulasikan alur di browser pengunjung dan tidak mengirim data ke server saya.

### Bisakah pola ini dibuat untuk toko saya?

Bisa. Katalog, pembayaran, pengiriman, marketplace, dan adminnya disesuaikan dengan kebutuhan toko Anda. Mulai dari halaman [pembuatan website](/pembuatan-website) atau email x@sigitadi.id.`,
  descriptionEn: `AryaMarket is the portfolio demo version of a fashion store pattern I built: an editorial storefront, product catalogue, cart, checkout, order tracking, and an admin console in one interface. I changed the name and replaced all data with fictional samples, so visitors can try the flow without touching any business or customer data.

Open the [AryaMarket demo](https://aryamarket.sigitadi.id/) to try it directly. For the demo admin console, use any operator name and PIN demo1234. The demo code is public at [github.com/sisigitadi/aryamarket](https://github.com/sisigitadi/aryamarket).

## What you can try

Visitors can browse the catalogue, open product details, choose variants, add items to the cart, calculate sample shipping, and complete a sample checkout. Orders created stay only in the visitor's browser. On the admin side, the same demo shows catalogue, stock, order, promotion, storefront content, and store settings management with sample data.

I deliberately kept the original look and flow so prospective clients can judge the UI/UX as it is: catalogue hierarchy, clear buttons on phones, a checkout form that does not loop around, and readable order status. Only the identity and data changed.

## Demo safety

This demo is not connected to any real backend, database, spreadsheet, or WhatsApp account. The numbers, email, marketplace links, and PIN inside it are samples. Visitor changes are stored in their own browser storage and may disappear when browser data is cleared.

I offer this store pattern through [website development](/pembuatan-website) and [web application development](/pembuatan-web-app), adapted to each business's catalogue, payments, shipping, and operations.

## Frequently Asked Questions

### Is AryaMarket a real store?

No. AryaMarket is a portfolio demo with sample products, prices, orders, and contacts.

### Does the demo checkout send an order to a seller?

No. Checkout only simulates the flow in the visitor's browser and sends no data to my server.

### Can this pattern be built for my store?

Yes. The catalogue, payments, shipping, marketplaces, and admin are adapted to your store. Start from the [website development](/pembuatan-website) page or email x@sigitadi.id.`,
  thumbnailUrl: "/proyek/aryamarket.svg",
  techStack: ["HTML", "CSS", "JavaScript", "PWA", "Local Storage"],
  demoUrl: "https://aryamarket.sigitadi.id/",
  featured: true,
  published: true,
  order: 1,
  createdAt: "2026-12-17",
  updatedAt: "2026-12-17T02:25:00.000Z",
};


export const TRAINING_WBK_PROJECT: ProjectData = {
  id: "code-training-wbk",
  slug: "training-wbk",
  title: "Training WBK: Portal Simulasi IT Security Awareness",
  titleEn: "Training WBK: IT Security Awareness Simulation Portal",
  summary:
    "Portal pembelajaran yang saya pakai saat menjadi narasumber Training IT Security Awareness and Cybersecurity Protection 2026: 10 modul materi dan 10 lab simulasi interaktif, berjalan penuh di browser peserta.",
  summaryEn:
    "The learning portal I used as speaker for the IT Security Awareness and Cybersecurity Protection Training 2026: 10 material modules and 10 interactive simulation labs, running entirely in the participant's browser.",
  description: `Materi keamanan siber gampang berubah jadi daftar larangan yang membosankan kalau hanya dibacakan dari slide. Portal ini saya bangun supaya peserta pelatihan bisa mencoba sendiri skenarionya: memeriksa email phishing, menguji kekuatan passphrase, sampai menriase insiden, tanpa menyentuh sistem sungguhan.

Buka [portal Training WBK](https://trainingwbk.sigitadi.id/) untuk mencobanya langsung. Semua simulasi berjalan di browser pengunjung, tanpa backend dan tanpa data peserta yang dikirim ke server.

## Isi portalnya

Sepuluh modul materi membahas CIA Triad, social engineering, autentikasi MFA, enkripsi, sampai respons insiden, masing-masing dilengkapi diagram alur kerja dan analogi sehari-hari. Istilah teknis bergaris titik-titik bisa disentuh untuk memunculkan penjelasan praktisnya, jadi peserta yang belum akrab dengan jargon tidak perlu membuka kamus terpisah.

Sepuluh lab simulasinya antara lain inspeksi email phishing, penguji passphrase, klasifikasi data sensitif dengan pratinjau masking, audit keamanan endpoint, deteksi Evil Twin dan URL palsu, triase insiden, serta audit hak akses cloud. Entitas perusahaan dan platform core banking di dalam skenario adalah contoh rekaan untuk keperluan belajar, bukan klien atau sistem nyata.

Untuk sesi yang saya pandu, portal ini punya mode narasumber dengan mode proyektor: huruf lebih besar, navigasi keyboard, dan panduan pengajar yang tersembunyi dari layar peserta. Rundown sesi dan jam berjalan tampil di header supaya alur pelatihan tetap terbaca.

## Batasannya, saya tulis apa adanya

Portal ini alat bantu belajar eksploratif, bukan ujian: tidak ada skor, sertifikat, atau penilaian kelulusan di dalamnya. Progres tersimpan lokal di browser masing-masing peserta. Simulasi membantu memahami pola serangan, tetapi tidak menggantikan kebijakan keamanan, kontrol teknis, dan latihan respons insiden di organisasi masing-masing.

Portal seperti ini saya pakai dalam sesi [narasumber AI & cybersecurity](/narasumber), dan materinya bisa disesuaikan dengan konteks instansi atau perusahaan. Untuk kebutuhan memeriksa keamanan situsnya sendiri, ada halaman [audit keamanan website](/audit-keamanan-website). Mulai dari email x@sigitadi.id.

## Pertanyaan Umum

### Apakah portal ini bisa dibuka umum?

Bisa. Portalnya terbuka di trainingwbk.sigitadi.id dan semua lab bisa dicoba tanpa akun.

### Apakah data peserta tersimpan di server?

Tidak. Portal ini zero-backend: progres dan jawaban simulasi hanya tersimpan di browser pengunjung.

### Bisakah materinya disesuaikan untuk instansi kami?

Bisa. Modul, skenario, dan contoh kasusnya saya sesuaikan dengan konteks peserta lewat sesi narasumber.`,
  descriptionEn: `Cybersecurity material easily turns into a boring list of prohibitions when it is only read from slides. I built this portal so training participants can try the scenarios themselves: inspecting a phishing email, testing passphrase strength, even triaging an incident, without touching any real system.

Open the [Training WBK portal](https://trainingwbk.sigitadi.id/) to try it directly. Every simulation runs in the visitor's browser, with no backend and no participant data sent to a server.

## What is inside

Ten material modules cover the CIA Triad, social engineering, MFA authentication, encryption, and incident response, each with a workflow diagram and everyday analogies. Dotted technical terms can be tapped to reveal a practical explanation, so participants new to the jargon do not need a separate glossary.

The ten simulation labs include phishing email inspection, a passphrase tester, sensitive-data classification with masking preview, endpoint security audit, Evil Twin and fake-URL detection, incident triage, and cloud access audit. The company and core banking platform inside the scenarios are fictional examples for learning, not a real client or system.

For sessions I lead, the portal has an instructor mode with a projector view: larger type, keyboard navigation, and instructor notes hidden from the participant screen. The session rundown and a live clock sit in the header so the training flow stays visible.

## Its limits, stated plainly

This portal is an exploratory learning aid, not an exam: there is no score, certificate, or pass assessment inside it. Progress is stored locally in each participant's browser. Simulations help people understand attack patterns, but they do not replace security policy, technical controls, and incident-response drills in their own organisation.

I use portals like this in my [AI & cybersecurity speaker](/narasumber) sessions, and the material can be adapted to an institution's or company's context. To have your own site's security checked, see the [website security audit](/audit-keamanan-website) page. Start by emailing x@sigitadi.id.

## Frequently Asked Questions

### Is the portal open to the public?

Yes. It is open at trainingwbk.sigitadi.id and every lab can be tried without an account.

### Is participant data stored on a server?

No. The portal is zero-backend: progress and simulation answers stay in the visitor's browser.

### Can the material be adapted for our institution?

Yes. Modules, scenarios, and case examples are adapted to the audience through a speaker session.`,
  thumbnailUrl: "/proyek/training-wbk.svg",
  techStack: ["React", "TypeScript", "Vite", "Tailwind CSS", "Local Storage"],
  demoUrl: "https://trainingwbk.sigitadi.id/",
  featured: true,
  published: true,
  order: 2,
  createdAt: "2026-11-26",
  updatedAt: "2026-12-17T09:40:00.000Z",
};

export const CODE_PROJECTS: ProjectData[] = [AGENCY_HUB_PROJECT, ARYAMARKET_PROJECT, TRAINING_WBK_PROJECT];

/**
 * Gabungkan proyek kode ke daftar publik: slug yang sudah ada di
 * database/local store menang apa adanya, slug yang belum ada
 * ditambahkan. Urutan akhir mengikuti field `order` (stabil untuk
 * nilai yang sama), sama seperti urutan katalog dari database.
 */
export function mergeCodeProjects(list: ProjectData[]): ProjectData[] {
  const slugs = new Set(list.map((p) => p.slug));
  const missing = CODE_PROJECTS.filter((p) => !slugs.has(p.slug));
  if (missing.length === 0) return list;
  return [...list, ...missing].sort(
    (a, b) => (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER)
  );
}
