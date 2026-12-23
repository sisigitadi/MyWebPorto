/**
 * Kotak ringkasan proyek: Tentang, Tujuan, Tools, Peran saya, Hasil
 * terbukti. Tools tidak ditulis di sini — komponen mengambilnya dari
 * `project.techStack` yang sama dengan kartu dan baris tech stack
 * detail, supaya tidak ada dua daftar yang bisa berbeda.
 *
 * Isinya ringkasan dari halaman proyek/katalog yang sudah ada, bukan
 * klaim baru. Hasil terbukti hanya menyebut yang bisa dibuka/dicek
 * (demo live, jumlah entri/modul di judul atau ringkasan, nilai final
 * project); dampak yang belum terukur ditulis apa adanya, tanpa angka.
 */

export interface ProjectSummary {
  aboutId: string;
  aboutEn: string;
  goalId: string;
  goalEn: string;
  roleId: [string, string, string];
  roleEn: [string, string, string];
  resultId: string;
  resultEn: string;
}

export const PROJECT_SUMMARIES: Record<string, ProjectSummary> = {
  "agency-hub": {
    aboutId:
      "Portal yang saya pakai sendiri untuk permintaan proyek klien: formulir per layanan, peninjauan dan proposal, portal klien, dokumen, dan notifikasi WhatsApp klik-untuk-kirim.",
    aboutEn:
      "The portal I use myself for client project requests: per-service forms, review and proposals, a client portal, documents, and click-to-send WhatsApp notifications.",
    goalId:
      "Supaya kebutuhan awal, revisi, dan invoice tidak tercecer di chat dan email, dan kedua pihak selalu tahu giliran siapa berikutnya.",
    goalEn:
      "So the initial brief, revisions, and invoices stop scattering across chats and email, and both sides always know whose turn is next.",
    roleId: [
      "Merancang alur dari formulir sampai serah terima, termasuk aturan pekerjaan baru mulai setelah proposal disetujui dan pembayaran awal terverifikasi.",
      "Membangun antarmuka mode terang dan backend Google Apps Script dengan Sheets serta Drive untuk data dan arsip dokumen.",
      "Menguji portal sebagai calon klien, klien, lalu pengembang, dan merapikan detail yang terasa di ponsel.",
    ],
    roleEn: [
      "Designed the flow from form to handover, including the rule that work starts only after the proposal is approved and the initial payment verified.",
      "Built the light-mode interface and the Google Apps Script backend, with Sheets and Drive for data and document archives.",
      "Tested the portal as a prospective client, a client, then the developer, and tidied the details that show on phones.",
    ],
    resultId:
      "Live di agency.sigitadi.id dan bisa dicoba lewat demo data contoh di agency.sigitadi.id/?demo=1, tanpa data klien sungguhan.",
    resultEn:
      "Live at agency.sigitadi.id, with a sample-data demo at agency.sigitadi.id/?demo=1 and no real client data.",
  },
  "glosarium-ai-ml-data": {
    aboutId:
      "Aplikasi referensi satu berkas HTML untuk istilah AI, ML, dan data dalam Bahasa Indonesia dan Inggris, lengkap dengan pencarian, mode belajar, pita penanda, dan catatan pribadi di browser.",
    aboutEn:
      "A single-HTML-file reference app for AI, ML, and data terms in Indonesian and English, with search, study modes, bookmarks, and personal notes in the browser.",
    goalId:
      "Membantu pembaca pemula maupun praktisi menemukan arti istilah beserta konteks operasional dan contoh sehari-harinya, tanpa berpindah-pindah dokumentasi vendor.",
    goalEn:
      "To help beginners and practitioners alike find what a term means, with operational context and an everyday example, without hopping between vendor docs.",
    roleId: [
      "Menyusun korpus istilah dwibahasa dan pengelompokannya ke bidang serta kategori.",
      "Merancang format buku memo catatan lapangan: tiap istilah tampil sebagai lembar spesifikasi bernomor yang seragam.",
      "Membangun pencarian, flashcard, kuis cepat, dan penyimpanan pita serta catatan yang berjalan lokal tanpa akun.",
    ],
    roleEn: [
      "Compiled the bilingual term corpus and grouped it into fields and categories.",
      "Designed the field-note memo-book format: every term appears as a uniform numbered spec sheet.",
      "Built the search, flashcards, quick quiz, and bookmark and note storage that run locally with no account.",
    ],
    resultId:
      "Live di glossary.sigitadi.id dengan 1.410 entri; setelah dimuat atau diunduh sebagai berkas HTML, pencarian dan mode belajarnya berjalan di browser tanpa backend.",
    resultEn:
      "Live at glossary.sigitadi.id with 1,410 entries; once loaded or downloaded as an HTML file, its search and study modes run in the browser with no backend.",
  },
  aryamarket: {
    aboutId:
      "Demo toko fashion untuk portofolio: katalog, keranjang, checkout, pelacakan pesanan, dan konsol admin, semuanya berjalan dengan data contoh di browser pengunjung.",
    aboutEn:
      "A fashion store demo for the portfolio: catalogue, cart, checkout, order tracking, and an admin console, all running on sample data in the visitor's browser.",
    goalId:
      "Menunjukkan pola toko online yang utuh dan bisa diklik sampai selesai, tanpa berpura-pura menjadi toko sungguhan yang menerima pesanan.",
    goalEn:
      "To show a complete online-store pattern that can be clicked through end to end, without pretending to be a real store taking orders.",
    roleId: [
      "Menyiapkan katalog contoh dan alur belanja dari memilih produk sampai melacak pesanan.",
      "Membangun konsol admin demo dan penyimpanan state di browser pengunjung.",
      "Menjaga batas demo tetap jelas: checkout tidak mengirim pesanan ke penjual mana pun.",
    ],
    roleEn: [
      "Prepared the sample catalogue and the shopping flow from picking a product to tracking an order.",
      "Built the demo admin console and state storage in the visitor's browser.",
      "Kept the demo boundary clear: checkout sends no order to any seller.",
    ],
    resultId:
      "Demo live di aryamarket.sigitadi.id dan bisa dicoba langsung; datanya data contoh, bukan transaksi toko sungguhan.",
    resultEn:
      "The demo is live at aryamarket.sigitadi.id and can be tried directly; its data is sample data, not real store transactions.",
  },
  "promptmatrix-2-0": {
    aboutId:
      "Platform pengujian matriks prompt: variasi prompt dijalankan paralel ke beberapa provider LLM, lalu token, latensi, dan estimasi biayanya dibandingkan berdampingan.",
    aboutEn:
      "A prompt-matrix testing platform: prompt variations run in parallel across several LLM providers, then their tokens, latency, and estimated cost are compared side by side.",
    goalId:
      "Memberi bahan perbandingan yang bisa diaudit sebelum prompt atau model dipilih untuk production, bukan sekadar kesan dari satu-dua kali coba.",
    goalEn:
      "To give auditable comparison material before a prompt or model is chosen for production, rather than an impression from one or two tries.",
    roleId: [
      "Merancang definisi matriks variabel prompt dan runner eksekusi paralel multi-provider.",
      "Membangun tampilan diff dan analisis token untuk membandingkan hasil antar-model.",
      "Menyiapkan validasi output terstruktur dan riwayat iterasi prompt yang terdokumentasi.",
    ],
    roleEn: [
      "Designed the prompt-variable matrix definition and the parallel multi-provider runner.",
      "Built the diff view and token analysis for comparing results across models.",
      "Prepared structured-output validation and a documented prompt-iteration history.",
    ],
    resultId:
      "Demo live di prompt.sigitadi.id. Penghematan biaya atau kecepatan evaluasinya belum saya ukur sebagai angka umum, jadi tidak ada klaim persen di sini.",
    resultEn:
      "The demo is live at prompt.sigitadi.id. I have not measured its cost savings or evaluation speed as a general figure, so there is no percentage claim here.",
  },
  "training-wbk": {
    aboutId:
      "Portal pembelajaran IT security awareness yang saya pakai saat menjadi narasumber: materi modul dan lab simulasi interaktif yang berjalan penuh di browser peserta.",
    aboutEn:
      "An IT security awareness learning portal I used as a training speaker: module material and interactive simulation labs that run entirely in participants' browsers.",
    goalId:
      "Membuat peserta berlatih mengenali ancaman lewat simulasi, bukan hanya mendengar ceramah, tanpa perlu memasang apa pun di perangkat mereka.",
    goalEn:
      "To let participants practice recognising threats through simulations, not just listen to a lecture, with nothing to install on their devices.",
    roleId: [
      "Menyusun materi pelatihan dan urutan lab simulasinya untuk sesi narasumber.",
      "Membangun portalnya agar modul, lab, dan progres peserta berjalan di browser.",
      "Menulis batasannya apa adanya di halaman proyek, termasuk soal data peserta.",
    ],
    roleEn: [
      "Prepared the training material and the sequence of simulation labs for the speaker sessions.",
      "Built the portal so modules, labs, and participant progress run in the browser.",
      "Stated its limits plainly on the project page, including how participant data is handled.",
    ],
    resultId:
      "Live di trainingwbk.sigitadi.id dengan 10 modul materi dan 10 lab simulasi interaktif.",
    resultEn:
      "Live at trainingwbk.sigitadi.id with 10 material modules and 10 interactive simulation labs.",
  },
  "smartcv-web-builder": {
    aboutId:
      "Aplikasi menyusun CV dan portofolio digital: format terstruktur untuk parser ATS, pencocokan kata kunci lowongan, pratinjau langsung, dan ekspor PDF berbasis teks.",
    aboutEn:
      "An app for building a CV and digital portfolio: a structured format for ATS parsers, job-keyword matching, live preview, and text-based PDF export.",
    goalId:
      "Membantu pelamar menghindari CV yang gugur bukan karena kompetensinya, melainkan karena tata letaknya tidak terbaca mesin penyaring.",
    goalEn:
      "To help applicants avoid CVs rejected not for their competence, but because the layout cannot be read by screening software.",
    roleId: [
      "Merancang struktur CV dengan hierarki teks dan heading yang dikenali parser.",
      "Membangun pencocokan kata kunci terhadap deskripsi pekerjaan dan pratinjau split-screen.",
      "Menyiapkan ekspor PDF vektor dan halaman portofolio web personal dari data yang sama.",
    ],
    roleEn: [
      "Designed the CV structure with a text hierarchy and headings parsers recognise.",
      "Built keyword matching against job descriptions and the split-screen preview.",
      "Prepared vector PDF export and a personal web portfolio page from the same data.",
    ],
    resultId:
      "Live di smartcv.sigitadi.id. Akurasi parsing-nya belum saya ukur, jadi halaman ini tidak memasang angka akurasi.",
    resultEn:
      "Live at smartcv.sigitadi.id. I have not measured its parse accuracy, so this page carries no accuracy figure.",
  },
  "sentinel-soc": {
    aboutId:
      "Dasbor Security Operations Center berbasis web untuk memantau log keamanan, mengkorelasikan event, dan memvisualisasikan ancaman cloud maupun on-premise dalam satu tampilan.",
    aboutEn:
      "A web-based Security Operations Center dashboard for monitoring security logs, correlating events, and visualising cloud and on-premise threats in one view.",
    goalId:
      "Mengurangi kelelahan alarm: alert terpilah dan berkonteks lebih dulu, supaya analis tidak mulai dari tumpukan log mentah.",
    goalEn:
      "To cut alert fatigue: alerts arrive sorted and with context first, so analysts do not start from a raw pile of logs.",
    roleId: [
      "Merancang alur ingestion, normalisasi skema log, dan korelasi berbasis indikator kompromi serta MITRE ATT&CK.",
      "Membangun visualisasi dasbor, peta geolokasi serangan, dan auto-triage alarm.",
      "Menyiapkan jejak audit untuk penelusuran insiden setelah kejadian.",
    ],
    roleEn: [
      "Designed the ingestion flow, log-schema normalisation, and correlation based on indicators of compromise and MITRE ATT&CK.",
      "Built the dashboard visualisations, attack geolocation map, and alert auto-triage.",
      "Prepared audit trails for post-incident investigation.",
    ],
    resultId:
      "Demo yang bisa dibuka ada di socops.sigitadi.id/#/demo dengan data contoh. Latensi dan dampak waktunya belum terukur, jadi tidak ada angka performa di sini.",
    resultEn:
      "A demo you can open is at socops.sigitadi.id/#/demo with sample data. Its latency and time impact are unmeasured, so there are no performance figures here.",
  },
  "ctf-judge": {
    aboutId:
      "Platform penilaian otomatis kompetisi Capture The Flag: validasi flag dinamis, dynamic scoring anti-collusion, papan peringkat real-time, dan pembatasan percobaan submit.",
    aboutEn:
      "An automated Capture The Flag competition scoring platform: dynamic flag validation, anti-collusion dynamic scoring, a real-time leaderboard, and submit-attempt limits.",
    goalId:
      "Membuat panitia tidak menilai flag manual dan mengurangi ruang curang berbagi jawaban di menit-menit akhir kompetisi.",
    goalEn:
      "To spare organisers from judging flags by hand and reduce room for answer-sharing in a competition's final minutes.",
    roleId: [
      "Merancang validasi flag dan formula dynamic scoring-nya.",
      "Membangun papan peringkat real-time dan rate limiting percobaan submit per tim.",
      "Menyiapkan pengelolaan soal bertahap dan penutupan skor menjelang akhir kompetisi.",
    ],
    roleEn: [
      "Designed the flag validation and its dynamic scoring formula.",
      "Built the real-time leaderboard and per-team submit rate limiting.",
      "Prepared staged challenge release and scoreboard freeze near the competition's end.",
    ],
    resultId:
      "Live di ctf-judge.sigitadi.id. Latensi validasi dan kapasitas pesertanya belum saya uji sebagai angka resmi.",
    resultEn:
      "Live at ctf-judge.sigitadi.id. I have not tested its validation latency or participant capacity as official figures.",
  },
  "isp-management-portal": {
    aboutId:
      "Portal operasional ISP: penagihan pelanggan, manajemen MikroTik dan pemantauan jaringan, penerbitan dokumen A4 seperti invoice, kwitansi, BAST, dan MoU, plus pencadangan cloud.",
    aboutEn:
      "An ISP operations portal: customer billing, MikroTik management and network monitoring, A4 document issuance such as invoices, receipts, handover certificates, and MoUs, plus cloud backup.",
    goalId:
      "Menyatukan pekerjaan administrasi provider yang biasanya tercecer di spreadsheet dan dokumen manual ke satu portal yang datanya saling terhubung.",
    goalEn:
      "To bring provider administration work that usually scatters across spreadsheets and manual documents into one portal with connected data.",
    roleId: [
      "Memetakan alur penagihan, dokumen legal, dan status pelanggan menjadi satu sistem operasional.",
      "Membangun mesin dokumen A4 dari data pelanggan yang sudah ada, termasuk format struk thermal.",
      "Menyiapkan sinkronisasi multi-tab, cache lokal saat koneksi putus, dan pencadangan berkala ke Drive dan Sheets.",
    ],
    roleEn: [
      "Mapped billing, legal documents, and customer status into one operational system.",
      "Built the A4 document engine from existing customer data, including thermal receipt formats.",
      "Prepared multi-tab sync, local caching when the connection drops, and scheduled backup to Drive and Sheets.",
    ],
    resultId:
      "Live di cdn.sigitadi.id. Penghematan waktu administrasinya belum diukur sebagai angka, jadi tidak ada klaim persen di sini.",
    resultEn:
      "Live at cdn.sigitadi.id. Its administration time savings are unmeasured, so there is no percentage claim here.",
  },
  "dashboard-halaqah": {
    aboutId:
      "Dashboard presensi santri dan manajemen halaqah: pencatatan kehadiran, mutaba'ah hafalan, evaluasi kurikulum, dan rekapitulasi taklim yang terstruktur.",
    aboutEn:
      "A student attendance and halaqah management dashboard: attendance recording, memorisation tracking, curriculum evaluation, and structured recapitulation.",
    goalId:
      "Mengganti lembar kehadiran manual yang rawan hilang dan lambat direkap dengan catatan terpusat yang bisa dibaca pembina dan wali santri.",
    goalEn:
      "To replace manual attendance sheets that are easily lost and slow to recap with central records instructors and parents can read.",
    roleId: [
      "Merancang alur presensi dan input mutaba'ah yang ringkas untuk asatidz.",
      "Membangun penyimpanan terpusat dan ekspor laporan PDF siap cetak.",
      "Menyiapkan tampilan tombol sentuh besar dan penanganan koneksi lokasi taklim yang tidak stabil.",
    ],
    roleEn: [
      "Designed a compact attendance and memorisation-entry flow for instructors.",
      "Built centralised storage and printable PDF report export.",
      "Prepared large touch targets and handling for unstable connections at study locations.",
    ],
    resultId:
      "Live di abuaaf.sigitadi.id. Efisiensi rekapitulasinya belum diukur sebagai angka, jadi halaman ini tidak memasang klaim persen.",
    resultEn:
      "Live at abuaaf.sigitadi.id. Its recapitulation efficiency is unmeasured, so this page carries no percentage claim.",
  },
  scops: {
    aboutId:
      "Platform otomasi operasi keamanan yang saya kerjakan pada Mar–Okt 2025 untuk triase alert Tier-1 dari telemetri Wazuh SIEM.",
    aboutEn:
      "A security operations automation platform I worked on from Mar–Oct 2025 for Tier-1 alert triage from Wazuh SIEM telemetry.",
    goalId:
      "Supaya analis berangkat dari alert yang sudah diberi konteks, bukan dari tumpukan alert mentah, tanpa otomasi menggantikan penilaian analis.",
    goalEn:
      "So analysts start from alerts that already carry context, not a raw alert pile, without automation replacing analyst judgement.",
    roleId: [
      "Mengerjakan alur triase alert Tier-1 dari telemetri Wazuh SIEM selama periode proyeknya.",
      "Menyiapkan demo publik dengan data contoh supaya alurnya bisa dilihat tanpa data operasional sungguhan.",
      "Menulis batasannya apa adanya di halaman proyek, termasuk posisi otomasi terhadap analis SOC.",
    ],
    roleEn: [
      "Worked on the Tier-1 alert triage flow from Wazuh SIEM telemetry during the project period.",
      "Prepared a public demo with sample data so the flow can be seen without real operational data.",
      "Stated its limits plainly on the project page, including where automation sits relative to SOC analysts.",
    ],
    resultId:
      "Demo live di socops.sigitadi.id/#/demo dengan data contoh; periode pengerjaan Mar–Okt 2025 tercatat di ringkasan proyek ini.",
    resultEn:
      "The demo is live at socops.sigitadi.id/#/demo with sample data; the Mar–Oct 2025 work period is recorded in this project's summary.",
  },
  arya: {
    aboutId:
      "Dashboard analitik SOC dan threat hunting yang menormalisasi log berformat JSON, XML, dan CSV ke satu bentuk seragam untuk dianalisis bersama.",
    aboutEn:
      "A SOC analytics and threat-hunting dashboard that normalises JSON, XML, and CSV logs into one uniform shape for joint analysis.",
    goalId:
      "Menghilangkan pekerjaan merapikan format log dari sumber berbeda sebelum analisisnya sendiri bisa dimulai.",
    goalEn:
      "To remove the chore of tidying log formats from different sources before the analysis itself can start.",
    roleId: [
      "Merancang normalisasi log JSON, XML, dan CSV ke skema analisis yang sama.",
      "Membangun dashboard analitik dan threat hunting-nya di Streamlit.",
      "Menegaskan batasnya di halaman proyek: alat bantu analisis, bukan pengganti SIEM.",
    ],
    roleEn: [
      "Designed the normalisation of JSON, XML, and CSV logs into one analysis schema.",
      "Built its analytics and threat-hunting dashboard in Streamlit.",
      "Made its boundary clear on the project page: an analysis aid, not a SIEM replacement.",
    ],
    resultId:
      "Demo live di arya-soc.streamlit.app; pengunjung membawa lognya sendiri karena demo ini tidak membawa data contoh bawaan.",
    resultEn:
      "The demo is live at arya-soc.streamlit.app; visitors bring their own logs because this demo ships with no sample data.",
  },
  "smartexpense-ml": {
    aboutId:
      "Pencatat pengeluaran dengan machine learning yang berjalan di sisi klien: transaksi ditulis kalimat bebas atau suara, lalu nominal dan kategorinya terdeteksi otomatis.",
    aboutEn:
      "An expense tracker with client-side machine learning: transactions are written as free text or spoken, then the amount and category are detected automatically.",
    goalId:
      "Membuat pencatatan pengeluaran semudah menulis kalimat, tanpa API key dan tanpa data keuangan keluar dari perangkat pengguna.",
    goalEn:
      "To make expense recording as easy as writing a sentence, with no API key and no financial data leaving the user's device.",
    roleId: [
      "Membangun klasifikasi kategori pengeluaran Naive Bayes yang berjalan di browser.",
      "Menyiapkan deteksi nominal dari kalimat bebas dan masukan suara.",
      "Menjaga seluruh prosesnya di perangkat: tidak ada data yang dikirim ke server.",
    ],
    roleEn: [
      "Built the Naive Bayes expense-category classification that runs in the browser.",
      "Prepared amount detection from free-text sentences and voice input.",
      "Kept the whole process on-device: no data is sent to a server.",
    ],
    resultId:
      "Live di sisigitadi.github.io/smartexpenseML; sifat 100% client-side-nya adalah arsitektur yang bisa dicek dari cara halamannya berjalan, bukan klaim dampak.",
    resultEn:
      "Live at sisigitadi.github.io/smartexpenseML; its 100% client-side nature is architecture you can check from how the page runs, not an impact claim.",
  },
  "job-hunter-pro": {
    aboutId:
      "Final project Coding Studio: tiga agen AI plus orkestrator yang mencari lowongan RemoteOK, menilai CV terhadap kata kunci ATS, dan menyusun draf cover letter untuk lima lowongan teratas.",
    aboutEn:
      "A Coding Studio final project: three AI agents plus an orchestrator that search RemoteOK listings, score a CV against ATS keywords, and draft cover letters for the top five listings.",
    goalId:
      "Menunjukkan pola orkestrasi multi-agen untuk proses melamar kerja, dengan manusia tetap memegang keputusan akhir untuk mengirim lamaran.",
    goalEn:
      "To show a multi-agent orchestration pattern for the job-application process, with the human keeping the final decision to send an application.",
    roleId: [
      "Merancang pembagian kerja tiga agen dan orkestratornya.",
      "Membangun pencarian lowongan RemoteOK dan penilaian CV terhadap kata kunci ATS.",
      "Menyiapkan penyusunan draf cover letter untuk lowongan teratas, tanpa melamar otomatis.",
    ],
    roleEn: [
      "Designed the division of work between the three agents and their orchestrator.",
      "Built the RemoteOK listing search and CV scoring against ATS keywords.",
      "Prepared cover-letter drafting for the top listings, with no automatic applying.",
    ],
    resultId:
      "Selesai sebagai final project AI Workflow Automation Mastery From 0 di Coding Studio dengan nilai 85/B+ pada 9 Des 2026; tidak ada demo publik untuk proyek ini.",
    resultEn:
      "Completed as the AI Workflow Automation Mastery From 0 final project at Coding Studio with a grade of 85/B+ on 9 Dec 2026; this project has no public demo.",
  },
};
