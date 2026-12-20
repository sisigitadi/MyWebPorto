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

Portal seperti ini saya pakai dalam sesi [narasumber AI & cybersecurity](/narasumber), dan materinya bisa disesuaikan dengan konteks instansi atau perusahaan. Untuk kebutuhan memeriksa keamanan situsnya sendiri, ada halaman [audit keamanan website](/audit-keamanan-website). Hubungi saya lewat email x@sigitadi.id.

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

I use portals like this in my [AI & cybersecurity speaker](/narasumber) sessions, and the material can be adapted to an institution's or company's context. To have your own site's security checked, see the [website security audit](/audit-keamanan-website) page. Email me at x@sigitadi.id.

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

export const SCOPS_PROJECT: ProjectData = {
  id: "code-scops",
  slug: "scops",
  title: "SCOPS: Otomasi Triage Alert Keamanan",
  titleEn: "SCOPS: Security Alert Triage Automation",
  summary:
    "Platform otomasi operasi keamanan yang saya kerjakan pada Mar–Okt 2025 untuk membantu triase alert Tier-1 dari telemetri Wazuh SIEM, supaya analis berangkat dari konteks, bukan dari tumpukan alert mentah.",
  summaryEn:
    "A security operations automation platform I worked on from Mar–Oct 2025 to help triage Tier-1 alerts from Wazuh SIEM telemetry, so analysts start from context instead of a pile of raw alerts.",
  description: `Alert yang masuk ke SOC itu jarang kurang; yang kurang biasanya waktu untuk memilah mana yang penting. SCOPS (Security Operations Automation Platform) saya kerjakan pada periode Mar–Okt 2025 dengan fokus sempit itu: membantu triase alert Tier-1 dari telemetri Wazuh SIEM.

Demo publiknya bisa langsung dicoba di [socops.sigitadi.id/#/demo](https://socops.sigitadi.id/#/demo), terbuka sebagai pengguna demo tanpa perlu login. Di dalamnya ada dashboard Pusat Komando Operasional, register notifikasi, ruang kerja triage, matriks MITRE ATT&CK, pusat laporan, penandaan false positive, otomasi SOAR, dan log forensik. Catatan jujurnya: angka di dashboard demo itu data contoh, dan halaman MITRE-nya saat ini menampilkan 0 alert terpetakan, jadi matriksnya bisa dinavigasi tetapi belum terisi pemetaan data. Halaman ini saya tulis dari ruang lingkup pekerjaannya, bukan dari janji hasil: tidak ada angka penghematan waktu atau persentase yang saya klaim di sini.

## Masalah yang saya sasar

Di level Tier-1, pekerjaan analis sebagian besar adalah penyaringan awal: membaca alert, memeriksa konteksnya, lalu memutuskan apakah alert itu diteruskan, ditutup, atau perlu dilihat lebih dalam. Kalau semua alert datang dengan bobot tampilan yang sama, alert yang benar-benar penting ikut tenggelam di antara yang rutin.

Karena itu SCOPS saya arahkan ke otomasi triase: telemetri dari Wazuh SIEM diolah lebih dulu sebelum sampai ke analis, sehingga yang dibaca manusia adalah alert yang sudah punya konteks awal, bukan baris log mentah satu per satu.

## Batasannya, saya tulis apa adanya

Otomasi triase membantu penyaringan, bukan menggantikan penilaian analis. Keputusan akhir atas sebuah insiden tetap di manusia, dan kualitas hasilnya tetap bergantung pada kualitas telemetri serta aturan deteksi yang masuk ke SIEM. SCOPS juga bukan produk yang saya jual sebagai paket siap pasang; ini proyek portofolio dari pekerjaan operasi keamanan yang saya jalani.

Pengalaman di balik proyek ini yang saya bawa ke layanan [konsultan Wazuh SIEM](/konsultan-wazuh-siem): memasang dan merapikan deteksi saja tidak cukup kalau alur triasenya tidak dipikirkan. Untuk organisasi yang lebih kecil, kebutuhan dasarnya saya bahas di halaman [keamanan siber untuk UMKM](/keamanan-siber-umkm). Kalau mau mendiskusikan alur triase di tempat Anda, email saya di x@sigitadi.id.

## Pertanyaan Umum

### SCOPS ini produk atau proyek portofolio?

Proyek portofolio dari pekerjaan operasi keamanan pada Mar–Okt 2025, dengan demo publik di socops.sigitadi.id/#/demo yang bisa dibuka tanpa login sebagai pengguna demo. Saya tidak menjualnya sebagai paket siap pasang.

### Apakah otomasi triase menggantikan analis SOC?

Tidak. Otomasi membantu penyaringan awal alert Tier-1 supaya analis membaca konteks lebih dulu; penilaian dan keputusan insiden tetap di manusia.

### Bisakah alur triase seperti ini diterapkan di SIEM kami?

Bisa dibahas, dengan catatan hasilnya bergantung pada telemetri dan aturan deteksi yang sudah ada. Lihat halaman [konsultan Wazuh SIEM](/konsultan-wazuh-siem) atau email x@sigitadi.id.`,
  descriptionEn: `A SOC rarely suffers from too few alerts; what runs short is the time to sort out which ones matter. I worked on SCOPS (Security Operations Automation Platform) from Mar–Oct 2025 with that narrow focus: helping triage Tier-1 alerts from Wazuh SIEM telemetry.

Its public demo can be tried right away at [socops.sigitadi.id/#/demo](https://socops.sigitadi.id/#/demo), opening as a demo user with no login needed. Inside are an operational command centre dashboard, a notification register, a triage workspace, a MITRE ATT&CK matrix, a report centre, false positive marking, SOAR automation, and forensic logs. The honest note: the dashboard figures in the demo are sample data, and its MITRE page currently shows 0 mapped alerts, so the matrix can be navigated but is not yet populated with mapped data. I write this page from the scope of the work, not from promised outcomes: there are no time-saving figures or percentages claimed here.

## The problem I aimed at

At Tier-1, most of an analyst's work is initial filtering: reading an alert, checking its context, then deciding whether it gets escalated, closed, or looked at more deeply. When every alert arrives with the same visual weight, the ones that truly matter sink among the routine ones.

So I pointed SCOPS at triage automation: Wazuh SIEM telemetry is processed first, before it reaches the analyst, so what a human reads is an alert that already carries initial context rather than raw log lines one by one.

## Its limits, stated plainly

Triage automation helps with filtering; it does not replace analyst judgement. The final call on an incident stays with a human, and the quality of the result still depends on the telemetry and detection rules feeding the SIEM. SCOPS is also not a product I sell as a ready-to-install package; it is a portfolio project from security operations work I have done.

The experience behind this project is what I bring to my [Wazuh SIEM consultant](/konsultan-wazuh-siem) work: installing and tidying detection is not enough if the triage flow is not thought through. For smaller organisations, I cover the basics on the [cybersecurity for SMEs](/keamanan-siber-umkm) page. To discuss the triage flow where you work, email me at x@sigitadi.id.

## Frequently Asked Questions

### Is SCOPS a product or a portfolio project?

A portfolio project from security operations work in Mar–Oct 2025, with a public demo at socops.sigitadi.id/#/demo that opens without a login as a demo user. I do not sell it as a ready-to-install package.

### Does triage automation replace SOC analysts?

No. Automation helps with the initial Tier-1 filtering so analysts read context first; judgement and incident decisions stay with humans.

### Can a triage flow like this be applied to our SIEM?

It can be discussed, with the caveat that results depend on the telemetry and detection rules already in place. See the [Wazuh SIEM consultant](/konsultan-wazuh-siem) page or email x@sigitadi.id.`,
  thumbnailUrl: "/proyek/scops.svg",
  techStack: ["Wazuh SIEM", "Otomasi Triage Alert"],
  demoUrl: "https://socops.sigitadi.id/#/demo",
  featured: false,
  published: true,
  order: 10,
  createdAt: "2025-03-01",
  updatedAt: "2026-12-20T16:35:00.000Z",
};

export const ARYA_PROJECT: ProjectData = {
  id: "code-arya",
  slug: "arya",
  title: "A.R.Y.A.: Dashboard Analitik SOC & Threat Hunting",
  titleEn: "A.R.Y.A.: SOC Analytics & Threat Hunting Dashboard",
  summary:
    "Dashboard analitik SOC dan threat hunting yang saya bangun untuk menormalisasi log berformat JSON, XML, dan CSV, supaya log dari sumber berbeda bisa dianalisis dalam satu bentuk yang seragam.",
  summaryEn:
    "A SOC analytics and threat hunting dashboard I built to normalise JSON, XML, and CSV logs, so logs from different sources can be analysed in one uniform shape.",
  description: `Log dari tiga sistem berbeda hampir pasti datang dalam tiga bentuk berbeda pula. A.R.Y.A. saya bangun untuk pekerjaan yang membosankan tapi menentukan itu: menormalisasi log berformat JSON, XML, dan CSV menjadi satu bentuk yang seragam, lalu menyajikannya untuk analisis SOC dan threat hunting.

Demonya berjalan di [arya-soc.streamlit.app](https://arya-soc.streamlit.app/) dan bisa dibuka tanpa login: unggah berkas log CSV, JSON, TXT, LOG, atau XLSX (maksimal 200MB), lalu jalankan "Analisa Log". Satu hal yang perlu diketahui sebelum mencoba: demo ini tidak membawa data contoh, jadi siapkan berkas log Anda sendiri untuk melihat hasil analisisnya.

## Kenapa normalisasi dulu

Threat hunting yang baik berangkat dari data yang bisa dibandingkan. Kalau satu sumber menulis waktu dengan format berbeda, sumber lain menamai field yang sama dengan istilah lain, dan sumber ketiga menyelipkan kolom tambahan, analis menghabiskan waktu untuk merapikan data sebelum sempat berburu.

Di A.R.Y.A., log JSON, XML, dan CSV dinormalisasi ke struktur yang sama lebih dulu. Setelah bentuknya seragam, analisisnya jadi masuk akal: menyaring, mengelompokkan, dan menelusuri pola dari sumber yang berbeda tanpa menulis ulang penangan untuk tiap format.

## Batasannya, saya tulis apa adanya

Normalisasi membuat log bisa dianalisis bersama, tetapi tidak membuat datanya otomatis benar. Log yang sejak sumbernya tidak lengkap tetap tidak lengkap sesudah dirapikan, dan temuan threat hunting tetap perlu diverifikasi analis sebelum disebut insiden. Dashboard ini alat bantu analisis, bukan pengganti SIEM dan bukan pula vonis otomatis.

Pekerjaan merapikan telemetri seperti ini nyambung dengan layanan [konsultan Wazuh SIEM](/konsultan-wazuh-siem) yang saya tawarkan, karena deteksi yang baik butuh data yang rapi sejak awal. Untuk memeriksa permukaan serangan situs Anda sendiri, ada halaman [audit keamanan website](/audit-keamanan-website). Diskusi lewat email x@sigitadi.id.

## Pertanyaan Umum

### Format log apa saja yang dinormalisasi A.R.Y.A.?

JSON, XML, dan CSV — tiga format yang paling sering saya temui datang dari sumber log yang berbeda-beda. Untuk demo publiknya, berkas yang bisa diunggah adalah CSV, JSON, TXT, LOG, atau XLSX maksimal 200MB, dan Anda perlu berkas log sendiri karena tidak ada data contoh bawaan.

### Apakah A.R.Y.A. menggantikan SIEM?

Tidak. A.R.Y.A. adalah dashboard analitik dan threat hunting di atas log yang dinormalisasi; pengumpulan dan korelasi alert tetap pekerjaan SIEM.

### Bisakah pendekatan ini dipakai untuk log di tempat kami?

Bisa dibahas, terutama bila sumber lognya beragam format. Lihat halaman [konsultan Wazuh SIEM](/konsultan-wazuh-siem) atau email x@sigitadi.id.`,
  descriptionEn: `Logs from three different systems almost always arrive in three different shapes. I built A.R.Y.A. for that boring but decisive work: normalising JSON, XML, and CSV logs into one uniform shape, then presenting them for SOC analysis and threat hunting.

The demo runs at [arya-soc.streamlit.app](https://arya-soc.streamlit.app/) and opens without a login: upload a CSV, JSON, TXT, LOG, or XLSX log file (200MB maximum), then run "Analisa Log". One thing to know before trying it: this demo carries no sample data, so bring a log file of your own to see the analysis results.

## Why normalise first

Good threat hunting starts from data that can be compared. If one source writes timestamps in a different format, another names the same field differently, and a third slips in extra columns, the analyst spends their time tidying data before they ever get to hunt.

In A.R.Y.A., JSON, XML, and CSV logs are normalised into the same structure first. Once the shape is uniform, analysis becomes sensible: filtering, grouping, and tracing patterns across sources without rewriting a handler for every format.

## Its limits, stated plainly

Normalisation makes logs analysable together; it does not make the data automatically correct. A log that was incomplete at the source stays incomplete after tidying, and threat hunting findings still need analyst verification before they are called incidents. This dashboard is an analysis aid, not a SIEM replacement and not an automatic verdict.

Tidying telemetry like this connects to the [Wazuh SIEM consultant](/konsultan-wazuh-siem) work I offer, because good detection needs tidy data from the start. To check your own site's attack surface, see the [website security audit](/audit-keamanan-website) page. Start a discussion by emailing x@sigitadi.id.

## Frequently Asked Questions

### Which log formats does A.R.Y.A. normalise?

JSON, XML, and CSV — the three formats I most often see arriving from different log sources. For the public demo, uploadable files are CSV, JSON, TXT, LOG, or XLSX up to 200MB, and you will need a log file of your own because there is no built-in sample data.

### Does A.R.Y.A. replace a SIEM?

No. A.R.Y.A. is an analytics and threat hunting dashboard over normalised logs; collecting and correlating alerts remains the SIEM's job.

### Can this approach be used for our logs?

It can be discussed, especially when log sources come in mixed formats. See the [Wazuh SIEM consultant](/konsultan-wazuh-siem) page or email x@sigitadi.id.`,
  thumbnailUrl: "/proyek/arya.svg",
  techStack: ["Streamlit", "Analisis Log", "Threat Hunting"],
  demoUrl: "https://arya-soc.streamlit.app/",
  featured: false,
  published: true,
  order: 11,
  createdAt: "2026-12-13",
  updatedAt: "2026-12-20T16:35:00.000Z",
};

export const SMARTEXPENSEML_PROJECT: ProjectData = {
  id: "code-smartexpense-ml",
  slug: "smartexpense-ml",
  title: "SmartExpenseML: Klasifikasi Pengeluaran ML di Browser",
  titleEn: "SmartExpenseML: In-Browser ML Expense Classification",
  summary:
    "Pencatat pengeluaran yang saya bangun dengan machine learning yang berjalan 100% di sisi klien: tulis transaksi dengan kalimat bebas atau suara, nominal dan kategorinya terdeteksi otomatis, tanpa API key dan tanpa data keluar dari perangkat.",
  summaryEn:
    "An expense tracker I built with machine learning running 100% client-side: record a transaction in a free-form sentence or by voice, and the amount and category are detected automatically, with no API key and no data leaving the device.",
  description: `Mencatat pengeluaran biasanya gagal bukan karena niatnya kurang, tapi karena formulirnya ribet: pilih kategori, ketik nominal, simpan, ulangi. SmartExpenseML saya bangun untuk memotong langkah itu — Anda menulis satu kalimat bebas, misalnya menyebut belanja dan nominalnya sekaligus, lalu aplikasi yang memilah mana nominal dan mana kategorinya.

Coba langsung di [sisigitadi.github.io/smartexpenseML](https://sisigitadi.github.io/smartexpenseML). Seluruh machine learning-nya berjalan 100% di sisi klien, di browser Anda sendiri.

## Cara kerjanya

Klasifikasinya memakai Naive Bayes untuk pemrosesan bahasa alami (NLP), dilatih dari dataset berisi 1.000+ kata. Parser nominalnya memahami cara orang Indonesia menulis angka secara informal, seperti "25rb" atau "5,5jt", jadi Anda tidak perlu menulis nominal dalam format kaku. Transaksi juga bisa dicatat lewat suara, bukan hanya ketikan.

Kalau kategorinya meleset, Anda bisa mengoreksinya — dan modelnya belajar dari koreksi itu, sehingga tebakan berikutnya untuk pola kata yang sama jadi lebih tepat. Karena semua berjalan di perangkat, tidak ada API key yang perlu dibuat dan data pengeluaran Anda tidak dikirim ke server mana pun. Privat secara bawaan, bukan karena janji kebijakan.

## Batasannya, saya tulis apa adanya

Naive Bayes itu ringan dan cepat, tetapi bukan model bahasa besar: kalimat yang sangat ambigu tetap bisa salah kategori, dan di situlah koreksi manual berperan. Dataset awalnya juga terbatas pada pola kata yang saya siapkan, jadi kosakata yang jauh di luar itu butuh beberapa koreksi dulu sebelum tebakannya stabil.

Pendekatan ML ringan di sisi klien seperti ini adalah salah satu pola yang saya tawarkan di [integrasi AI](/integrasi-ai), terutama saat privasi data lebih penting daripada kecanggihan model. Kalau kebutuhannya aplikasi web yang lebih besar, lihat halaman [pembuatan aplikasi web](/pembuatan-web-app). Hubungi saya lewat email x@sigitadi.id.

## Pertanyaan Umum

### Apakah data pengeluaran saya dikirim ke server?

Tidak. Klasifikasinya berjalan 100% di sisi klien di browser Anda, tanpa API key, jadi data transaksi tidak keluar dari perangkat.

### Format nominal apa saja yang dipahami?

Selain angka biasa, parsernya memahami penulisan informal Indonesia seperti "25rb" dan "5,5jt", dan transaksi bisa dicatat dengan kalimat bebas atau suara.

### Bagaimana kalau kategorinya salah tebak?

Koreksi saja kategorinya. Model Naive Bayes-nya belajar dari koreksi Anda, jadi pola kata yang sama akan ditebak lebih tepat berikutnya.

### Bisakah pola ML di browser ini dipakai untuk kebutuhan lain?

Bisa, selama tugas klasifikasinya terdefinisi jelas dan datanya sensitif untuk dikirim keluar. Contoh penerapannya saya jelaskan di halaman [integrasi AI](/integrasi-ai); untuk mulai, email x@sigitadi.id.`,
  descriptionEn: `Expense tracking usually fails not for lack of intention, but because the form is a chore: pick a category, type the amount, save, repeat. I built SmartExpenseML to cut those steps — you write one free-form sentence, mentioning the purchase and its amount together, and the app sorts out which part is the amount and which is the category.

Try it directly at [sisigitadi.github.io/smartexpenseML](https://sisigitadi.github.io/smartexpenseML). All of its machine learning runs 100% client-side, in your own browser.

## How it works

Classification uses Naive Bayes for natural language processing (NLP), trained on a dataset of 1,000+ words. Its amount parser understands how Indonesians write numbers informally, such as "25rb" or "5,5jt", so you never have to write amounts in a rigid format. Transactions can also be recorded by voice, not only by typing.

When a category guess misses, you can correct it — and the model learns from that correction, so its next guess for the same word pattern lands better. Because everything runs on the device, there is no API key to create and your expense data is never sent to any server. Private by construction, not by policy promise.

## Its limits, stated plainly

Naive Bayes is light and fast, but it is not a large language model: a very ambiguous sentence can still land in the wrong category, and that is where manual correction comes in. The initial dataset is also limited to the word patterns I prepared, so vocabulary far outside it needs a few corrections before guesses stabilise.

This kind of lightweight client-side ML is one of the patterns I offer in [AI integration](/integrasi-ai), especially when data privacy matters more than model sophistication. For a larger web application, see the [web application development](/pembuatan-web-app) page. Email me at x@sigitadi.id.

## Frequently Asked Questions

### Is my expense data sent to a server?

No. Classification runs 100% client-side in your browser, with no API key, so transaction data never leaves the device.

### Which amount formats does it understand?

Besides plain numbers, the parser understands informal Indonesian writing such as "25rb" and "5,5jt", and transactions can be recorded in a free-form sentence or by voice.

### What if it guesses the category wrong?

Just correct the category. The Naive Bayes model learns from your correction, so the same word pattern will be guessed better next time.

### Can this in-browser ML pattern be used for other needs?

Yes, as long as the classification task is well defined and the data is too sensitive to send out. I describe that offering on the [AI integration](/integrasi-ai) page; to start, email x@sigitadi.id.`,
  thumbnailUrl: "/proyek/smartexpense-ml.svg",
  techStack: ["JavaScript", "Naive Bayes", "NLP", "Client-Side ML"],
  demoUrl: "https://sisigitadi.github.io/smartexpenseML",
  featured: false,
  published: true,
  order: 12,
  createdAt: "2026-03-01",
  updatedAt: "2026-12-20T16:10:00.000Z",
};

export const JOB_HUNTER_PRO_PROJECT: ProjectData = {
  id: "code-job-hunter-pro",
  slug: "job-hunter-pro",
  title: "Job Hunter Pro: Tiga Agen AI untuk Melamar Kerja",
  titleEn: "Job Hunter Pro: Three AI Agents for Job Hunting",
  summary:
    "Final project saya di Coding Studio (AI Workflow Automation Mastery From 0, nilai 85/B+, 9 Des 2026): tiga agen AI plus orkestrator yang mencari lowongan RemoteOK, menilai CV terhadap kata kunci ATS, dan menyusun draf cover letter untuk lima lowongan teratas.",
  summaryEn:
    "My Coding Studio final project (AI Workflow Automation Mastery From 0, grade 85/B+, 9 Dec 2026): three AI agents plus an orchestrator that search RemoteOK listings, score a CV against ATS keywords, and draft cover letters for the top five listings.",
  description: `Melamar kerja itu pekerjaan berulang yang menyita waktu: cari lowongan, cocokkan dengan CV, tulis cover letter, ulangi. Job Hunter Pro adalah final project saya di program Coding Studio AI Workflow Automation Mastery From 0, selesai 9 Des 2026 dengan nilai 85 (B+). Saya membagi pekerjaan berulang itu ke tiga agen AI yang dikoordinasikan satu orkestrator.

Sampul proyek ini adalah tangkapan layar log run aslinya: orkestrator menjalankan ketiga agen berurutan dan selesai dengan 15 lowongan nyata yang ditemukan, dinilai, dan lima draf cover letter yang tersusun.

## Tiga agen, satu orkestrator

1. **Agen Riset** mencari lowongan lewat RemoteOK public API dan menyimpannya sebagai daftar terstruktur.
2. **Agen Data** menilai CV terhadap tiap lowongan dengan skor ATS berbasis kata kunci, lalu menyaring mana yang layak dilamar.
3. **Agen Eksekusi** menyusun draf cover letter untuk lima lowongan teratas hasil penilaian.

Orkestrator mengatur serah terima antaragen — log run-nya menunjukkan tiap handoff selesai sebelum agen berikutnya mulai, jadi alurnya bisa ditelusuri langkah demi langkah, bukan kotak hitam. Kode agennya saya tulis dengan Python.

## Batasannya, saya tulis apa adanya

Skor ATS-nya berbasis kata kunci, bukan pemahaman semantik: lowongan yang relevan tetapi memakai istilah berbeda dari CV bisa dinilai lebih rendah dari seharusnya. Sumber lowongannya hanya RemoteOK, jadi cakupannya sebatas papan lowongan itu. Cover letter yang dihasilkan adalah draf untuk saya periksa dan sesuaikan, tidak pernah terkirim otomatis. Dan CV yang dipakai selama pengembangan adalah CV contoh, yang diganti CV asli saat dipakai sungguhan.

Pola multi-agen dengan orkestrator seperti ini yang saya tawarkan di [otomasi workflow AI](/otomasi-workflow-ai): pekerjaan berulang dipecah ke agen-agen kecil yang jelas tugasnya, manusia tetap memegang keputusan akhir. Untuk tim yang ingin memahami cara menyusun instruksi agennya, ada [pelatihan prompt engineering](/pelatihan-prompt-engineering). Hubungi saya lewat email x@sigitadi.id.

## Pertanyaan Umum

### Apakah Job Hunter Pro melamar secara otomatis?

Tidak. Agen Eksekusi hanya menyusun draf cover letter untuk lima lowongan teratas; memeriksa, menyesuaikan, dan mengirim lamaran tetap saya lakukan sendiri.

### Dari mana lowongannya diambil?

Dari RemoteOK public API. Itu satu-satunya sumber di proyek ini, jadi cakupannya sebatas lowongan yang ada di sana.

### Seberapa akurat skor ATS-nya?

Skornya berbasis pencocokan kata kunci antara CV dan lowongan, bukan pemahaman semantik. Berguna untuk penyaringan awal, tetapi lowongan relevan dengan istilah berbeda bisa terlewat.

### Bisakah pola tiga agen ini dipakai untuk proses lain?

Bisa, selama prosesnya bisa dipecah jadi tahap-tahap jelas dengan serah terima yang terdefinisi. Contoh penerapannya saya jelaskan di halaman [otomasi workflow AI](/otomasi-workflow-ai); untuk mulai, email x@sigitadi.id.`,
  descriptionEn: `Job hunting is repetitive work that eats time: find listings, match them against your CV, write a cover letter, repeat. Job Hunter Pro is my final project in Coding Studio's AI Workflow Automation Mastery From 0 program, completed on 9 Dec 2026 with a grade of 85 (B+). I split that repetitive work across three AI agents coordinated by one orchestrator.

This project's cover is a screenshot of its actual run log: the orchestrator runs the three agents in sequence and finishes with 15 real listings found, scored, and five cover letter drafts composed.

## Three agents, one orchestrator

1. **Research Agent** searches listings through the RemoteOK public API and stores them as a structured list.
2. **Data Agent** scores the CV against each listing with keyword-based ATS scoring, then filters which ones are worth applying to.
3. **Execution Agent** drafts cover letters for the top five listings from that scoring.

The orchestrator manages the handoffs between agents — the run log shows each handoff completing before the next agent starts, so the flow can be traced step by step rather than being a black box. I wrote the agent code in Python.

## Its limits, stated plainly

The ATS score is keyword-based, not semantic: a relevant listing that uses different terms from the CV can score lower than it should. Listings come only from RemoteOK, so coverage is limited to that board. The cover letters produced are drafts for me to review and adjust, never sent automatically. And the CV used during development was a sample CV, replaced with the real one for actual use.

This multi-agent-with-orchestrator pattern is what I offer in [AI workflow automation](/otomasi-workflow-ai): repetitive work split into small agents with clear jobs, while a human keeps the final decision. For teams that want to understand how to write the agents' instructions, there is [prompt engineering training](/pelatihan-prompt-engineering). Email me at x@sigitadi.id.

## Frequently Asked Questions

### Does Job Hunter Pro apply automatically?

No. The Execution Agent only drafts cover letters for the top five listings; reviewing, adjusting, and sending applications is still done by me.

### Where do the listings come from?

From the RemoteOK public API. That is the only source in this project, so coverage is limited to listings posted there.

### How accurate is the ATS score?

It is based on keyword matching between the CV and the listing, not semantic understanding. Useful for initial filtering, but a relevant listing using different terms can be missed.

### Can this three-agent pattern be used for other processes?

Yes, as long as the process can be split into clear stages with defined handoffs. I describe that offering on the [AI workflow automation](/otomasi-workflow-ai) page; to start, email x@sigitadi.id.`,
  thumbnailUrl: "/proyek/job-hunter-pro.svg",
  techStack: ["Python", "RemoteOK API", "AI Agents", "ATS Scoring"],
  featured: false,
  published: true,
  order: 13,
  createdAt: "2026-12-09",
  updatedAt: "2026-12-20T16:10:00.000Z",
};

export const CODE_PROJECTS: ProjectData[] = [
  AGENCY_HUB_PROJECT,
  ARYAMARKET_PROJECT,
  TRAINING_WBK_PROJECT,
  SCOPS_PROJECT,
  ARYA_PROJECT,
  SMARTEXPENSEML_PROJECT,
  JOB_HUNTER_PRO_PROJECT,
];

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
