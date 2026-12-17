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

export const CODE_PROJECTS: ProjectData[] = [AGENCY_HUB_PROJECT];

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
