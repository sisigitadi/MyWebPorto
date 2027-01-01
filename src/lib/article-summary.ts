/**
 * Kotak "Ringkasnya" di kepala artikel: jawaban 1-2 kalimat, 3 poin
 * kunci, dan buat siapa. Isinya diringkas dari badan artikel yang
 * sama, bukan klaim baru, dan sengaja tidak menyalin kalimat summary
 * (summary tetap dipakai meta/share). Artikel tanpa entri di sini
 * (misalnya artikel baru dari admin DB) tetap menampilkan summary
 * lama apa adanya, jadi tidak ada kotak kosong atau karangan.
 *
 * Kunci = slug artikel live. 17 artikel lama mengikuti versi override
 * old-articles-fixed.ts, 19 artikel terkurasi mengikuti code-articles.ts.
 */

export interface ArticleSummary {
  answerId: string;
  answerEn: string;
  pointsId: [string, string, string];
  pointsEn: [string, string, string];
  audienceId: string;
  audienceEn: string;
}

export const ARTICLE_SUMMARIES: Record<string, ArticleSummary> = {
  "mfa-backup-hak-akses-urutan-keamanan-akun-bisnis": {
    answerId:
      "Urutan mengamankan akun bisnis dimulai dari email utama karena email itu bisa mereset akun lain, lalu akun uang dan toko dengan MFA. Setelah itu backup dibuktikan lewat uji pulih, dan terakhir hak akses dirapikan supaya mantan admin tidak menyisakan pintu.",
    answerEn:
      "Securing business accounts starts with the main email because it can reset other accounts, then money and shop accounts with MFA. After that the backup is proven with a restore test, and finally access rights are tidied so former admins leave no door behind.",
    pointsId: [
      "Email utama dikunci dulu: kata sandi unik, MFA, kode pemulihan tersimpan terpisah dari HP, dan sesi perangkat asing dicabut.",
      "Backup dianggap selesai hanya setelah uji pulih sungguhan membuka datanya; sinkronisasi cloud saja bukan backup berversi.",
      "Akun per orang dengan hak seminimal tugasnya, dan akses karyawan keluar atau vendor selesai dicabut hari itu juga.",
    ],
    pointsEn: [
      "Lock the main email first: unique password, MFA, recovery codes stored away from the phone, and unknown-device sessions revoked.",
      "A backup counts as finished only after a real restore test opens its data; cloud sync alone is not a versioned backup.",
      "Per-person accounts with minimum rights for each job, and access for departing staff or finished vendors revoked the same day.",
    ],
    audienceId:
      "Pemilik usaha kecil yang akun bisnisnya masih bersama dan ingin urutan pengerjaan yang jelas dalam satu sore sampai satu minggu.",
    audienceEn:
      "Small business owners whose business accounts are still shared and who want a clear working order for one afternoon to one week.",
  },
  "llm-as-a-judge-itu-apa-kapan-penilai-ai-menyesatkan": {
    answerId:
      "LLM-as-a-judge adalah AI yang menilai keluaran AI lain berdasarkan rubrik, berguna untuk menyaring jawaban dalam jumlah besar. Ia menyesatkan bila skornya dipercaya tanpa menguji bias posisi, panjang, swadiri, dan bahasa terhadap penilaian manusia.",
    answerEn:
      "LLM-as-a-judge is an AI grading another AI's output against a rubric, useful for screening answers at volume. It misleads when its scores are trusted without testing position, length, self-preference, and language bias against human judgment.",
    pointsId: [
      "Judge tanpa referensi menilai kesan bahasa, bukan kebenaran: jawaban panjang dan sopan dengan harga salah bisa tetap lolos.",
      "Biasnya bisa diuji: tukar posisi jawaban, sisipkan jawaban panjang yang sengaja salah, dan pakai judge dari keluarga model berbeda.",
      "Validasi dengan golden set dan sampel manusia berkala; kunci versi rubrik dan model judge selama satu periode pengukuran.",
    ],
    pointsEn: [
      "A judge without references grades language impressions, not truth: a long, polite answer with a wrong price can still pass.",
      "Its biases are testable: swap answer positions, plant a deliberately wrong long answer, and use a judge from a different model family.",
      "Validate with a golden set and periodic human sampling; lock the rubric and judge model version for one measurement period.",
    ],
    audienceId:
      "Tim produk dan pemilik chatbot AI yang sudah atau berencana memakai AI lain untuk memeriksa kualitas jawaban otomatis.",
    audienceEn:
      "Product teams and AI chatbot owners who already use, or plan to use, another AI to check answer quality automatically.",
  },
  "kenapa-rag-tetap-salah-jawab-padahal-dokumen-ada": {
    answerId:
      "RAG salah jawab biasanya bukan karena modelnya bodoh, melainkan karena potongan dokumen yang diambil keliru, sumbernya basi atau bertentangan, atau hak aksesnya bocor. Diagnosisnya harus per lapisan, dari retrieval sampai generasi, bukan ganti model dulu.",
    answerEn:
      "RAG usually answers wrongly not because the model is weak, but because the retrieved chunks are wrong, the sources are stale or conflicting, or access rights leak. Diagnose it layer by layer, from retrieval to generation, before swapping models.",
    pointsId: [
      "Retrieval mencari kemiripan makna, bukan kebenaran: pertanyaan ambigu bisa mengambil halaman yang mirip kata-katanya tetapi salah isinya.",
      "Cara dokumen dipotong (chunking) menentukan utuh tidaknya jawaban; tabel harga atau syarat pengecualian yang terpisah dari konteksnya menghasilkan angka yang keliru.",
      "Perbaikan dibuktikan dengan set uji tetap berisi pertanyaan yang pernah gagal, pertanyaan tanpa jawaban di dokumen, dan jebakan hak akses.",
    ],
    pointsEn: [
      "Retrieval matches meaning, not truth: an ambiguous question can pull a page that reads similarly but says something else.",
      "How documents are chunked decides whether an answer can stay whole; a price table or an exception clause split from its context produces wrong numbers.",
      "Prove the fix with a fixed test set: questions that failed before, questions with no answer in the documents, and access-rights traps.",
    ],
    audienceId:
      "Pemilik chatbot dokumen, tim IT, dan pengembang yang SOP atau katalognya sudah diunggah tetapi jawabannya masih meleset.",
    audienceEn:
      "Document-chatbot owners, IT teams, and developers whose SOPs or catalogues are uploaded yet answers still miss.",
  },
  "ai-agent-untuk-digital-entrepreneur": {
    answerId:
      "AI agent adalah asisten digital yang memahami pertanyaan pengunjung, mencari jawaban dari data bisnis Anda, lalu mengarahkan mereka ke pilihan atau admin yang tepat. Ia membantu pekerjaan berulang seperti menjawab calon pembeli dan menyiapkan materi promosi, sementara keputusan penting tetap di tangan manusia.",
    answerEn:
      "An AI agent is a digital assistant that understands visitor questions, looks up answers in your business data, and guides people to the right option or admin. It helps with repetitive work such as answering buyers and preparing promotional material, while important decisions stay with humans.",
    pointsId: [
      "Bedanya dari chatbot menu: pengunjung bertanya dengan bahasa sehari-hari, dan agent menanyakan kebutuhan sebelum menunjukkan pilihan.",
      "Hasilnya hanya sebaik data bisnisnya: daftar produk, harga, aturan garansi, dan tautan beli harus rapi dan terbaru lebih dulu.",
      "Mulai dari satu produk utama selama beberapa minggu, lihat pertanyaan yang belum terjawab, baru perluas.",
    ],
    pointsEn: [
      "Unlike a menu chatbot, visitors ask in everyday language and the agent asks about their needs before showing options.",
      "It is only as good as your business data: products, prices, warranty rules, and buy links must be tidy and current first.",
      "Start with one main product for a few weeks, review the unanswered questions, then expand.",
    ],
    audienceId:
      "Digital entrepreneur dan pemilik toko online pemula yang mengurus penjualan lewat website sendiri.",
    audienceEn:
      "Digital entrepreneurs and beginner online-shop owners who sell through their own website.",
  },
  "error-wazuh-agent-disconnected-penyebab-solusi": {
    answerId:
      "Agent Wazuh berstatus Disconnected artinya manager berhenti menerima keep-alive, dan sebabnya hampir selalu sepele: layanan berhenti, port tertutup, kunci enrollment tidak cocok, atau disk indexer penuh. Periksa berurutan dari endpoint ke manager sebelum berpikir install ulang.",
    answerEn:
      "A disconnected Wazuh agent means the manager stopped receiving keep-alives, and the cause is almost always mundane: a stopped service, a blocked port, mismatched enrollment keys, or a full indexer disk. Check in order from endpoint to manager before reinstalling.",
    pointsId: [
      "Never connected dan Disconnected beda arah periksaannya: yang pertama soal enrollment dan port 1515, yang kedua soal apa yang berubah.",
      "Log lokal agent biasanya menyebut sebabnya; uji port 1514 dan 1515 untuk memisahkan masalah jaringan dari konfigurasi.",
      "Banyak agent putus bersamaan berarti curigai sisi pusat dulu: layanan manager, ruang disk indexer, dan selisih versi.",
    ],
    pointsEn: [
      "Never connected and Disconnected point in different directions: the first is enrollment and port 1515, the second is what changed.",
      "The agent's local log usually names the cause; test ports 1514 and 1515 to separate networking from configuration.",
      "Many agents dropping together means suspect the center first: manager service, indexer disk space, and version skew.",
    ],
    audienceId:
      "Admin SOC dan IT yang dashboard Wazuh-nya menunjukkan agent diam, terutama setelah upgrade atau pindah jaringan.",
    audienceEn:
      "SOC and IT admins whose Wazuh dashboard shows silent agents, especially after upgrades or network moves.",
  },
  "evaluasi-llm-bahasa-indonesia-cara-menilai-jawaban-ai": {
    answerId:
      "Jawaban AI berbahasa Indonesia yang lancar belum tentu benar, jadi penilaiannya harus memakai rubrik tertulis yang memisahkan ketepatan, kepatuhan instruksi, kualitas bahasa, keamanan, dan kegunaan. Tanpa rubrik, nilai bagus sering hanya kesan pintar.",
    answerEn:
      "A fluent Indonesian AI answer is not necessarily correct, so judging needs a written rubric that separates accuracy, instruction following, language quality, safety, and usefulness. Without one, good scores often reflect polish, not truth.",
    pointsId: [
      "Set prompt uji harus mencerminkan tugas nyata pengguna Indonesia, termasuk kasus sulit dan permintaan yang harus ditolak.",
      "Nilai per dimensi dengan alasan tertulis untuk nilai rendah; alasan itulah yang menunjukkan pola kegagalan model.",
      "Evaluasi hanya membuktikan kinerja pada set uji dan waktu tertentu, bukan jaminan model selalu benar.",
    ],
    pointsEn: [
      "Test prompts must mirror real Indonesian tasks, including hard cases and requests that should be refused.",
      "Score per dimension with written reasons for low marks; those reasons reveal the model's failure patterns.",
      "Evaluation only proves performance on a given test set at a given time, never that a model is always right.",
    ],
    audienceId:
      "Tim kecil, guru, dan pengembang yang memilih atau memeriksa model AI untuk pengguna Indonesia.",
    audienceEn:
      "Small teams, teachers, and developers choosing or checking AI models for Indonesian users.",
  },
  "website-kena-hack-judol-cara-membersihkan": {
    answerId:
      "Website yang tiba-tiba berisi judi online adalah insiden keamanan, bukan masalah SEO: isolasi dulu, ganti semua kredensial, temukan backdoor dan pintu masuknya, baru bersihkan halaman spam dari Google. Menghapus halaman judolnya saja membuat spam itu kembali dengan alamat berbeda.",
    answerEn:
      "A website suddenly full of gambling pages is a security incident, not an SEO problem: isolate it, rotate every credential, find the backdoor and entry point, then clean the spam pages from Google. Deleting the visible pages alone lets the spam return under new URLs.",
    pointsId: [
      "Periksa file dan database sekaligus: backdoor bisa bersembunyi di folder upload, cron asing, atau opsi situs yang menyuntikkan spam.",
      "Halaman spam harus mengembalikan 404 atau 410 dan sitemap hanya berisi alamat sah sebelum meminta peninjauan ke Search Console.",
      "Tidak ada yang bisa menjanjikan tanggal halaman spam hilang dari Google, karena crawling ulang di luar kendali pemilik website.",
    ],
    pointsEn: [
      "Inspect files and the database together: backdoors hide in upload folders, foreign cron jobs, or site options that inject spam.",
      "Spam URLs must return 404 or 410 and the sitemap must list only legitimate URLs before requesting a Search Console review.",
      "Nobody can promise a date for spam results to leave Google, because recrawling is outside the site owner's control.",
    ],
    audienceId:
      "Pemilik website dan admin hosting yang situsnya berubah jadi halaman judol atau judul pencariannya disusupi.",
    audienceEn:
      "Website owners and hosting admins whose site turned into gambling pages or whose search titles were hijacked.",
  },
  "wazuh-vs-splunk-soc-kecil-indonesia": {
    answerId:
      "Untuk SOC kecil di Indonesia dengan tim ramping dan anggaran terbatas, Wazuh biasanya titik mulai yang masuk akal karena lisensinya open source. Splunk lebih kuat untuk pencarian skala besar dan dukungan vendor, tetapi lisensi berbasis volume datanya cepat mahal begitu log tumbuh.",
    answerEn:
      "For a small Indonesian SOC with a lean team and limited budget, Wazuh is usually the sensible starting point because it is open source. Splunk is stronger for large-scale search and vendor support, but its volume-based licensing gets expensive as logs grow.",
    pointsId: [
      "Biaya Wazuh bukan nol: server manager dan indexer, penyimpanan retensi, backup, dan waktu engineer yang mengoperasikannya.",
      "Pertanyaan penentunya siapa yang membuka dashboard tiap pagi dan men-tuning alert palsu, bukan platform mana yang fiturnya terbanyak.",
      "Uji dengan log dan skenario insiden Anda sendiri selama beberapa minggu sebelum berkomitmen, jangan hanya percaya demo vendor.",
    ],
    pointsEn: [
      "Wazuh is not free to run: manager and indexer servers, retention storage, backups, and the engineer time to operate it.",
      "The deciding question is who opens the dashboard every morning and tunes false alerts, not which platform has more features.",
      "Test with your own logs and incident scenarios for a few weeks before committing; do not rely on vendor demos alone.",
    ],
    audienceId:
      "Pengambil keputusan dan analis SOC kecil yang menimbang SIEM pertama atau mempertimbangkan migrasi.",
    audienceEn:
      "Decision makers and analysts in small SOCs weighing a first SIEM or considering a migration.",
  },
  "integrasi-ai-rag-ke-aplikasi-bisnis": {
    answerId:
      "RAG menghubungkan model bahasa ke dokumen resmi perusahaan, sehingga jawaban disusun dari SOP, katalog, dan kebijakan Anda sendiri, bukan dari ingatan umum model. Syaratnya data yang benar, terbaru, dan punya pemilik; tanpa itu RAG hanya mengarang dengan bahan yang salah.",
    answerEn:
      "RAG connects a language model to your company's official documents, so answers are built from your own SOPs, catalogues, and policies instead of the model's general memory. It requires data that is correct, current, and owned; without that, RAG just invents from the wrong material.",
    pointsId: [
      "Dua tahap kerjanya: dokumen disiapkan dan dipotong menjadi bagian yang bisa dicari berdasarkan makna, lalu potongan relevan dipakai menyusun jawaban.",
      "Singkirkan versi dokumen lama yang bertentangan sebelum integrasi, karena dua sumber berbeda membuat model mencampur aturan.",
      "Uji dengan pertanyaan nyata termasuk yang jawabannya tidak ada di dokumen; sistem yang baik mengaku tidak menemukan.",
    ],
    pointsEn: [
      "It works in two stages: documents are prepared and chunked for meaning-based search, then relevant chunks are used to compose answers.",
      "Remove conflicting old document versions before integrating, because two different sources make the model blend rules.",
      "Test with real questions, including ones with no answer in the documents; a good system admits it found nothing.",
    ],
    audienceId:
      "Pemilik bisnis dan tim produk yang ingin asisten AI menjawab dari data perusahaan sendiri.",
    audienceEn:
      "Business owners and product teams who want an AI assistant answering from their own company data.",
  },
  "chatbot-whatsapp-ai-untuk-umkm-cara-kerja-batasan": {
    answerId:
      "Chatbot WhatsApp AI menjawab pertanyaan berulang pelanggan dari data usaha yang Anda berikan, seperti katalog, harga, dan jam operasional, lalu meneruskan percakapan rumit ke manusia. Nilainya bukan menggantikan pemilik usaha, melainkan menjawab cepat dan konsisten di luar jam admin.",
    answerEn:
      "A WhatsApp AI chatbot answers repetitive customer questions from the business data you provide, such as catalogue, prices, and opening hours, then hands complex conversations to a human. Its value is not replacing the owner, but answering quickly and consistently outside admin hours.",
    pointsId: [
      "Siapkan lima kelompok data dulu: profil usaha, katalog rapi, kebijakan pembayaran dan pengiriman, FAQ, dan aturan eskalasi ke manusia.",
      "Risiko utamanya jawaban mengarang soal harga, stok, dan janji pengiriman; batasi sumber jawaban dan perbarui data dengan disiplin.",
      "Chatbot tidak memperbaiki pengiriman lambat atau barang rusak, dan keluarannya tetap perlu dipantau manusia secara berkala.",
    ],
    pointsEn: [
      "Prepare five data groups first: business profile, a tidy catalogue, payment and delivery policies, FAQs, and human escalation rules.",
      "The main risk is invented answers about prices, stock, and delivery promises; limit the answer sources and update data with discipline.",
      "A chatbot cannot fix slow delivery or damaged goods, and its output still needs periodic human monitoring.",
    ],
    audienceId:
      "Pemilik UMKM yang chat pelanggannya menumpuk di malam hari atau dijawab admin dengan jawaban yang sama berulang kali.",
    audienceEn:
      "SME owners whose customer chats pile up at night or whose admins repeat the same answers all day.",
  },
  "prompt-engineering-untuk-kerja-kantor": {
    answerId:
      "Hasil AI kantor yang generik biasanya lahir dari prompt yang membiarkan model menebak: untuk siapa, datanya apa, dan bentuk keluarannya bagaimana. Menulis peran, konteks, tugas, format, dan batasan secara jelas menghilangkan tebakan itu.",
    answerEn:
      "Generic office AI output usually comes from prompts that leave the model guessing: who it is for, what the data is, and what shape the output should take. Writing role, context, task, format, and limits clearly removes that guesswork.",
    pointsId: [
      "Rumus amannya Peran + Konteks + Tugas + Format + Batasan + Contoh, dipakai untuk email, ringkasan rapat, dan laporan.",
      "Pecah tugas bertumpuk menjadi langkah berurutan dan periksa hasil tiap langkah, jangan minta semuanya dalam satu prompt.",
      "Sebelum dipakai, periksa tiga lapis: fakta terhadap sumber, logika kesimpulan, lalu bahasa dan penerima.",
    ],
    pointsEn: [
      "The safe formula is Role + Context + Task + Format + Limits + Example, applied to email, meeting summaries, and reports.",
      "Split stacked tasks into sequential steps and check each result instead of asking for everything in one prompt.",
      "Before using output, check three layers: facts against sources, the logic of conclusions, then language and audience.",
    ],
    audienceId:
      "Staf kantor dan manajer yang memakai AI untuk email, rapat, dan laporan tetapi hasilnya terasa asal-asalan.",
    audienceEn:
      "Office staff and managers using AI for email, meetings, and reports whose results feel sloppy.",
  },
  "checklist-audit-keamanan-website": {
    answerId:
      "Pemindaian otomatis yang bilang bersih belum berarti website aman, karena akun admin berkatasandi lemah atau backup yang tidak bisa dipulihkan tidak terlihat oleh scanner. Audit yang layak memeriksa aset, konfigurasi, autentikasi, dependensi, backup, dan logging sekaligus.",
    answerEn:
      "An automated scan saying clean does not mean a website is safe, because a weak admin password or an unrestorable backup is invisible to scanners. A proper audit checks assets, configuration, authentication, dependencies, backups, and logging together.",
    pointsId: [
      "Audit dimulai dari izin tertulis dan ruang lingkup yang jelas; tanpa izin, pengujian keamanan adalah masalah hukum.",
      "Autentikasi dan kontrol akses adalah sumber insiden tersering: MFA admin, rate limiting login, dan token reset yang kedaluwarsa.",
      "Audit adalah potret satu waktu dengan ruang lingkup tertentu, bukan jaminan website tidak akan pernah diretas.",
    ],
    pointsEn: [
      "An audit starts with written permission and a clear scope; without permission, security testing is a legal problem.",
      "Authentication and access control are the most common incident source: admin MFA, login rate limiting, and expiring reset tokens.",
      "An audit is a snapshot at one time within a set scope, not a guarantee the site will never be breached.",
    ],
    audienceId:
      "Pemilik website dan tim IT yang ingin tahu apa saja yang sebenarnya diperiksa sebelum memesan audit.",
    audienceEn:
      "Website owners and IT teams who want to know what is actually checked before ordering an audit.",
  },
  "otomasi-workflow-ai-contoh-untuk-bisnis-kecil": {
    answerId:
      "Otomasi workflow AI menghubungkan pekerjaan salin-tempel yang berulang menjadi alur otomatis, dengan AI menangani bagian berbahasa seperti membaca pesan dan menyusun draf. Manusia tetap menyetujui keputusan penting, jadi yang dihemat adalah waktu menunggu dan menyalin, bukan kendali.",
    answerEn:
      "AI workflow automation connects repetitive copy-paste work into an automatic flow, with AI handling the language parts such as reading messages and drafting replies. Humans still approve important decisions, so what is saved is waiting and copying time, not control.",
    pointsId: [
      "Mulai dari pekerjaan yang berulang, memakan waktu, berisiko rendah bila salah, dan mudah diperiksa hasilnya.",
      "Contoh alurnya pesanan masuk, data tersimpan ke tabel, AI menyusun draf konfirmasi, pemilik memeriksa sebelum terkirim.",
      "Kesalahan yang terotomasi berjalan konsisten dan cepat, jadi validasi isian dan penandaan data janggal wajib ada.",
    ],
    pointsEn: [
      "Start with work that repeats, eats time, is low-risk when wrong, and is easy to check.",
      "A typical flow: an order arrives, data lands in a table, AI drafts the confirmation, and the owner checks before it sends.",
      "Automated mistakes run consistently and fast, so input validation and flagging odd data are mandatory.",
    ],
    audienceId:
      "Pemilik bisnis kecil yang harinya habis untuk mencatat, mengingatkan, dan menyusun laporan yang sama.",
    audienceEn:
      "Small business owners whose days go to recording, reminding, and rebuilding the same reports.",
  },
  "cara-install-wazuh-agent-windows-linux": {
    answerId:
      "Install Wazuh agent yang benar urutannya sederhana: siapkan alamat manager dan akses portnya, pasang agent dengan versi tidak lebih baru dari manager, daftarkan, jalankan layanan, lalu buktikan statusnya Active. Dashboard kosong setelah install hampir selalu karena satu langkah itu dilewati.",
    answerEn:
      "Installing a Wazuh agent correctly is a simple sequence: prepare the manager address and port access, install an agent no newer than the manager, enroll it, start the service, then prove the status is Active. An empty dashboard after install almost always means one step was skipped.",
    pointsId: [
      "Agent bicara ke manager lewat port 1514 untuk data event dan 1515 untuk enrollment; keduanya harus bisa dijangkau dari endpoint.",
      "Windows memakai installer MSI resmi, Linux memakai repositori resmi Wazuh dengan variabel alamat manager.",
      "Verifikasi tidak berhenti di status Active: buat event uji dan pastikan datanya benar-benar masuk ke dashboard.",
    ],
    pointsEn: [
      "The agent talks to the manager on port 1514 for event data and 1515 for enrollment; both must be reachable from the endpoint.",
      "Windows uses the official MSI installer, Linux uses the official Wazuh repository with the manager address variable.",
      "Verification does not stop at Active status: create a test event and confirm the data actually reaches the dashboard.",
    ],
    audienceId:
      "Admin IT yang memasang Wazuh agent pertama kali di endpoint Windows atau Linux.",
    audienceEn:
      "IT admins installing a Wazuh agent for the first time on Windows or Linux endpoints.",
  },
  "keamanan-siber-umkm-langkah-pertama": {
    answerId:
      "Ancaman yang paling sering menimpa UMKM bukan serangan canggih, melainkan akun WhatsApp bisnis yang diambil alih dan pelanggan dimintai transfer ke penipu. Langkah pertamanya menutup pintu yang paling sering dipakai: kata sandi unik, verifikasi dua langkah, backup teruji, dan perangkat yang diperbarui.",
    answerEn:
      "The threat that hits SMEs most often is not a sophisticated attack, but a hijacked business WhatsApp account used to ask customers for transfers. The first steps close the most-used doors: unique passwords, two-step verification, tested backups, and updated devices.",
    pointsId: [
      "Amankan akun pengendali uang dan identitas dulu: email utama, perbankan, marketplace, media sosial bisnis, domain, dan kasir.",
      "Backup yang benar ada salinannya di tempat terpisah dan pemulihannya pernah diuji, bukan sekadar file yang menumpuk.",
      "Perubahan nomor rekening supplier atau atasan harus diverifikasi lewat kanal lain sebelum transfer dilakukan.",
    ],
    pointsEn: [
      "Secure the accounts controlling money and identity first: main email, banking, marketplaces, business social media, domain, and the till.",
      "A real backup has a copy stored separately and a restore that has been tested, not just files piling up.",
      "Any change to a supplier's or boss's bank account number must be verified through another channel before transferring.",
    ],
    audienceId:
      "Pemilik UMKM tanpa staf IT khusus yang ingin urutan langkah keamanan yang realistis dan berdampak.",
    audienceEn:
      "SME owners without dedicated IT staff who want a realistic, high-impact order of security steps.",
  },
  "memilih-narasumber-ai-cybersecurity-seminar": {
    answerId:
      "Nama besar di poster tidak menjamin peserta pulang membawa apa-apa; narasumber yang tepat dipilih dari tujuan acara, lalu diverifikasi pengalaman relevannya. Minta kerangka materi dan contoh penyampaian, dan sepakati batas klaim sebelum tanda tangan.",
    answerEn:
      "A big name on the poster does not guarantee participants take anything home; the right speaker is chosen from the event's goal, then their relevant experience is verified. Ask for a material outline and a delivery sample, and agree claim limits before signing.",
    pointsId: [
      "Periksa rekam jejak yang bisa diverifikasi: pengalaman operasional SOC atau evaluasi AI berbobot beda dari sekadar mengajar teori.",
      "Kedalaman materi mengikuti audiens: UMKM butuh contoh phishing dan langkah praktis, audiens IT butuh demo teknis.",
      "Keberhasilan diukur dari survei kejelasan dan satu hal yang akan dipraktikkan peserta, bukan jumlah foto bersama.",
    ],
    pointsEn: [
      "Check a verifiable track record: operational SOC or AI evaluation experience carries different weight from teaching theory alone.",
      "Depth follows the audience: SMEs need phishing examples and practical steps, IT audiences need technical demos.",
      "Success is measured by clarity surveys and one thing participants will practice, not by group photos.",
    ],
    audienceId:
      "Panitia seminar, kampus, dan komunitas yang memilih pembicara AI atau cybersecurity.",
    audienceEn:
      "Seminar committees, campuses, and communities choosing an AI or cybersecurity speaker.",
  },
  "cara-menulis-prompt-yang-baik-contoh-praktis": {
    answerId:
      "Prompt yang baik memberi tahu AI hal yang belum ia ketahui: berperan sebagai apa, situasinya bagaimana, tugas persisnya apa, bentuk hasilnya, dan batasannya. Tanpa itu AI menebak, dan hasil tebakannya jarang yang dibutuhkan.",
    answerEn:
      "A good prompt tells the AI what it does not know: what role to take, what the situation is, the exact task, the output shape, and the limits. Without that, the AI guesses, and its guesses are rarely what you needed.",
    pointsId: [
      "Lima unsur intinya peran, konteks, tugas, format, dan batasan; contoh buruk dan versi perbaikannya dibedah untuk menulis, belajar, dan analisis sederhana.",
      "Perlakukan prompt seperti draf yang diuji pada dua atau tiga masukan berbeda, bukan sekali jadi.",
      "Prompt sebaik apa pun tidak membuat AI tahu fakta di luar konteksnya dan tidak menggantikan penilaian ahli untuk topik berisiko.",
    ],
    pointsEn: [
      "The five core elements are role, context, task, format, and limits; bad examples and their fixes are dissected for writing, study, and simple analysis.",
      "Treat a prompt as a draft to test on two or three different inputs, not a one-shot creation.",
      "No prompt makes the AI know facts outside its context, and none replaces expert judgment on high-risk topics.",
    ],
    audienceId:
      "Pemula yang hasil AI-nya sering terlalu umum atau melenceng dari yang diminta.",
    audienceEn:
      "Beginners whose AI results are often too generic or off from what they asked.",
  },
  "wazuh-false-positive-alert-terlalu-banyak-tuning-rule": {
    answerId:
      "Alert Wazuh ribuan semalam biasanya bukan tanda SIEM rusak, melainkan rule bawaan yang belum disesuaikan dengan aktivitas normal di lingkungan Anda. Tuning yang aman menyempitkan rule per kasus dari data, bukan menaikkan ambang alert secara global.",
    answerEn:
      "Thousands of Wazuh alerts overnight usually do not mean the SIEM is broken, but that default rules are not yet tuned to normal activity in your environment. Safe tuning narrows rules case by case from data, instead of raising the global alert threshold.",
    pointsId: [
      "Mulai dari data: kelompokkan alert 7 hari terakhir per rule.id dan kerjakan sepuluh rule teratas lebih dulu.",
      "Tulis tuning di local_rules.xml pada manager, jangan mengedit ruleset bawaan yang ditimpa saat upgrade.",
      "Uji dua arah dengan wazuh-logtest: log jinak harus senyap, log mirip tetapi jahat harus tetap terdeteksi.",
    ],
    pointsEn: [
      "Start from data: group the last 7 days of alerts by rule.id and work the top ten rules first.",
      "Write tuning in local_rules.xml on the manager; never edit the default ruleset that upgrades overwrite.",
      "Test both ways with wazuh-logtest: benign logs go quiet, similar but malicious logs must still be detected.",
    ],
    audienceId:
      "Analis SOC dan admin Wazuh yang dashboard-nya berhenti dibuka karena alert terlalu berisik.",
    audienceEn:
      "SOC analysts and Wazuh admins whose dashboard stopped being opened because alerts are too noisy.",
  },
  "n8n-self-host-aman-kredensial-api-key": {
    answerId:
      "n8n self-host bisa aman asalkan kunci enkripsi kredensialnya dikelola benar, secret tidak ditempel di node, dan akses editornya dikunci. Pertanyaan yang tepat bukan sekadar aman atau tidak, melainkan seberapa banyak kunci yang ikut bocor kalau servernya jebol.",
    answerEn:
      "Self-hosted n8n can be safe as long as its credential encryption key is managed properly, secrets are not pasted into nodes, and editor access is locked down. The right question is not just safe or not, but how many keys leak if the server is breached.",
    pointsId: [
      "Satu kunci enkripsi N8N_ENCRYPTION_KEY membuka semua kredensial tersimpan, jadi atur eksplisit sejak awal dan backup terpisah dari database.",
      "API key yang diketik di parameter node tersimpan bersama workflow dan ikut keluar setiap workflow diekspor.",
      "Self-host adalah pilihan salah bila tidak ada satu orang pun yang bertanggung jawab memperbarui, mem-backup, dan memantau instance-nya.",
    ],
    pointsEn: [
      "One N8N_ENCRYPTION_KEY unlocks every stored credential, so set it explicitly from the start and back it up separately from the database.",
      "An API key typed into node parameters is stored with the workflow and leaves with every export.",
      "Self-hosting is the wrong choice when nobody is responsible for updating, backing up, and monitoring the instance.",
    ],
    audienceId:
      "Pemilik workflow otomasi yang menjalankan n8n sendiri dan menyimpan token WhatsApp, spreadsheet, dan API key AI di dalamnya.",
    audienceEn:
      "Automation owners running their own n8n and storing WhatsApp tokens, spreadsheet access, and AI API keys in it.",
  },

  "panduan-ssh-untuk-mengamankan-akses-server": {
    answerId:
      "Login SSH berbasis kunci Ed25519 membuat rahasia tidak pernah meninggalkan laptop Anda, berbeda dari kata sandi yang dikirim setiap kali masuk. Kuncinya dibuat benar, lalu sshd dikeraskan secukupnya tanpa mengunci diri sendiri di luar server.",
    answerEn:
      "Ed25519 key-based SSH login keeps the secret on your laptop, unlike a password sent at every sign-in. Create the key properly, then harden sshd enough without locking yourself out of the server.",
    pointsId: [
      "Server hanya menyimpan kunci publik di authorized_keys; kunci privat tetap di mesin Anda dan dilindungi passphrase.",
      "Uji login kunci di sesi terpisah sebelum mematikan login kata sandi dan root langsung di sshd_config.",
      "Peringatan perubahan host key jangan diabaikan: bisa berarti server dibangun ulang, bisa juga koneksi disadap di tengah jalan.",
    ],
    pointsEn: [
      "The server stores only the public key in authorized_keys; the private key stays on your machine, protected by a passphrase.",
      "Test key login in a separate session before disabling password and direct root login in sshd_config.",
      "Never ignore host key change warnings: the server may have been rebuilt, or the connection may be intercepted.",
    ],
    audienceId:
      "Developer dan admin yang mengelola server Linux dari jarak jauh dan masih login dengan kata sandi.",
    audienceEn:
      "Developers and admins managing Linux servers remotely who still log in with a password.",
  },
  "anatomi-malware-worm-replikasi-dan-mitigasi": {
    answerId:
      "Worm berbeda dari virus dan trojan di cara menyebarnya: ia mereplikasi diri lewat celah layanan jaringan tanpa file inang dan tanpa klik pengguna. Karena mandiri, satu layanan belum ditambal bisa berubah menjadi infeksi di banyak mesin dalam waktu singkat.",
    answerEn:
      "A worm differs from viruses and trojans in how it spreads: it replicates through network service holes with no host file and no user click. Because it is self-driven, one unpatched service can become infections on many machines quickly.",
    pointsId: [
      "Siklusnya berulang dalam empat fase: pemindaian port layanan, eksploitasi celah, replikasi ke mesin berikutnya, lalu payload berjalan.",
      "Deteksi di IDS memakai aturan teks seperti Snort atau Suricata, misalnya menandai lonjakan koneksi SMB dari satu sumber.",
      "Respons insiden dimulai dari isolasi host, dan pencegahannya menutup layanan warisan serta segmentasi jaringan agar infeksi tidak lateral.",
    ],
    pointsEn: [
      "Its cycle repeats in four phases: scanning service ports, exploiting the hole, replicating to the next machine, then running its payload.",
      "IDS detection uses text rules such as Snort or Suricata, for example flagging an SMB connection spike from one source.",
      "Incident response starts with isolating the host, and prevention closes legacy services and segments the network so infection cannot move laterally.",
    ],
    audienceId:
      "Admin jaringan dan pembelajar keamanan yang ingin paham mekanisme penyebaran worm, bukan sekadar definisinya.",
    audienceEn:
      "Network admins and security learners who want the worm's spreading mechanism, not just its definition.",
  },
  "arsitektur-retro-os-nextjs-15": {
    answerId:
      "Situs ini memakai antarmuka desktop retro yang jendelanya bisa digeser dan ditumpuk, dibangun dengan Next.js 16 dan GSAP. Di balik tampilannya, konten tetap dirender server-side untuk semua pengunjung, jadi bentuk desktop tidak mengorbankan SEO dan aksesibilitas.",
    answerEn:
      "This site uses a retro desktop interface with draggable, stackable windows, built with Next.js 16 and GSAP. Behind the look, content is still rendered server-side for every visitor, so the desktop shape does not sacrifice SEO or accessibility.",
    pointsId: [
      "Inti window manager-nya kecil: status terbuka, diminimalkan, dan z-index yang naik saat jendela diklik.",
      "Animasi GSAP dibatasi pada transform dan opacity agar tetap halus di ponsel kelas menengah.",
      "Jendela yang bisa digeser mouse tetap bisa dioperasikan keyboard, dengan urutan tab mengikuti urutan visual.",
    ],
    pointsEn: [
      "The window manager core is small: open state, minimized state, and a z-index that rises when a window is clicked.",
      "GSAP animation is limited to transform and opacity so it stays smooth on mid-range phones.",
      "Windows draggable by mouse remain operable by keyboard, with tab order following the visual order.",
    ],
    audienceId:
      "Developer frontend yang penasaran bagaimana desktop di browser dibangun tanpa menyembunyikan konten dari crawler.",
    audienceEn:
      "Frontend developers curious how a desktop in the browser is built without hiding content from crawlers.",
  },
  "membuat-video-di-chatgpt": {
    answerId:
      "ChatGPT tidak merender file video; yang ia hasilkan adalah teks berupa naskah, storyboard, dan prompt visual. Alur jujurnya memakai ChatGPT untuk pra-produksi, lalu generator video lain untuk render, apalagi setelah Sora ditutup sepanjang 2026.",
    answerEn:
      "ChatGPT does not render video files; what it produces is text: scripts, storyboards, and visual prompts. The honest workflow uses ChatGPT for pre-production and a separate video generator for rendering, especially after Sora shut down during 2026.",
    pointsId: [
      "Mulai dari naskah dua kolom yang memisahkan narasi audio dari arahan visual, bukan menembak prompt acak ke generator.",
      "Konsistensi tokoh dijaga dengan mengulang paragraf deskripsi yang sama persis di setiap prompt adegan, dan itu pun tidak selalu berhasil.",
      "Platform menentukan bentuk video: vertikal pendek butuh satu ide dan hook di detik pertama, horizontal panjang butuh struktur bab.",
    ],
    pointsEn: [
      "Start from a two-column script separating audio narration from visual direction, not by firing random prompts at a generator.",
      "Character consistency comes from repeating the exact same description paragraph in every scene prompt, and even that does not always work.",
      "The platform decides the video's shape: short vertical needs one idea and a first-second hook, long horizontal needs chapter structure.",
    ],
    audienceId:
      "Kreator dan marketer yang ingin membuat video promosi atau penjelasan dengan bantuan ChatGPT tanpa salah paham batasnya.",
    audienceEn:
      "Creators and marketers who want promotional or explainer videos with ChatGPT's help without misunderstanding its limits.",
  },
  "membuat-gambar-di-gemini-panduan-teknis-integrasi-api": {
    answerId:
      "Model gambar native Gemini diakses lewat Gemini API dengan pola percakapan multimodal, berbeda dari Imagen yang modelnya di Gemini API sudah dimatikan. Integrasinya memakai SDK resmi, kunci API yang tidak bocor, dan penanganan penolakan filter yang jujur.",
    answerEn:
      "Gemini's native image model is accessed through the Gemini API in a multimodal conversation pattern, unlike Imagen, whose models in the Gemini API have been shut down. Integration uses the official SDK, a non-leaking API key, and honest handling of filter refusals.",
    pointsId: [
      "Respons model bisa berisi teks sekaligus gambar, jadi kode harus memeriksa tiap bagian sebelum menyimpan data gambarnya.",
      "Prompt yang bekerja menggambarkan gambar secara visual dan konkret, bukan meminta dokumen atau sketsa antarmuka.",
      "Penolakan filter keamanan itu normal; tangani sebagai penolakan eksplisit atau jawaban tanpa gambar, jangan mengarang kode error.",
    ],
    pointsEn: [
      "Model responses can contain text and images together, so code must inspect each part before saving the image data.",
      "Working prompts describe the image visually and concretely, rather than asking for a document or interface sketch.",
      "Safety filter refusals are normal; handle them as explicit refusals or image-less answers, never invent error codes.",
    ],
    audienceId:
      "Developer yang mengintegrasikan generasi gambar Gemini ke aplikasi lewat API.",
    audienceEn:
      "Developers integrating Gemini image generation into an application through the API.",
  },
  "anatomi-serangan-siber-web-dan-mitigasi": {
    answerId:
      "Artikel ini membedah serangan web dari sisi kejadian: vektor yang paling sering muncul di log, cara membacanya dari terminal, dan urutan mitigasi saat endpoint login sedang diserang. Fokusnya deteksi dan penanganan, bukan fondasi desain sebelum aplikasi dibangun.",
    answerEn:
      "This article dissects web attacks from the incident side: the vectors that appear most in logs, how to read them from a terminal, and the mitigation order while a login endpoint is under attack. Its focus is detection and handling, not design foundations before building.",
    pointsId: [
      "Injeksi SQL dan NoSQL dilawan parameterized query, bukan menyaring kata kunci dari input pengguna.",
      "Pemeriksaan log tercepat saat insiden adalah melihat alamat IP dengan request terbanyak dan pola kegagalan login.",
      "Tidak ada satu lapisan pertahanan yang cukup; WAF, validasi, dan kontrol akses harus saling menutup celah.",
    ],
    pointsEn: [
      "SQL and NoSQL injection are fought with parameterized queries, not by filtering keywords from user input.",
      "The fastest log check during an incident is the IPs with the most requests and the login failure pattern.",
      "No single defense layer is enough; WAF, validation, and access control must cover each other's gaps.",
    ],
    audienceId:
      "Developer dan admin web yang ingin membaca log serangan dan tahu urutan mitigasi yang masuk akal.",
    audienceEn:
      "Web developers and admins who want to read attack logs and know a sensible mitigation order.",
  },
  "optimasi-server-actions-drizzle-orm": {
    answerId:
      "Situs ini berjalan serverless dengan PostgreSQL terkelola sebagai sumber kebenaran dan local store sebagai salinan baca saat basis data bermasalah. Pola dual-persistence itu menolong halaman tetap hidup, tetapi fallback tulisnya tidak andal dan tidak boleh dibesar-besarkan.",
    answerEn:
      "This site runs serverless with managed PostgreSQL as the source of truth and a local store as a read copy when the database has trouble. That dual-persistence pattern keeps pages alive, but its write fallback is unreliable and must not be oversold.",
    pointsId: [
      "Urutan bacanya disengaja membosankan: coba basis data dulu, jatuh ke local store bila gagal, dan catat kegagalan di log server.",
      "Server Actions tetap divalidasi seperti endpoint publik, termasuk otorisasi admin yang diperiksa di server.",
      "Filesystem serverless umumnya read-only kecuali folder sementara yang tidak persisten, jadi tulisan ke fallback bisa hilang.",
    ],
    pointsEn: [
      "The read order is deliberately boring: try the database first, fall back to the local store on failure, and log failures server-side.",
      "Server Actions are still validated like public endpoints, including admin authorization checked on the server.",
      "Serverless filesystems are generally read-only except a non-persistent temp folder, so writes to the fallback can vanish.",
    ],
    audienceId:
      "Developer Next.js yang mempertimbangkan fallback lokal untuk aplikasi serverless dengan Drizzle ORM.",
    audienceEn:
      "Next.js developers considering a local fallback for a serverless app with Drizzle ORM.",
  },
  "tips-freelance-developer-pemula": {
    answerId:
      "Karier freelance developer bertahan bukan karena paling jago coding, melainkan karena komunikasi, kontrak, dan pengelolaan uangnya rapi. Lima pelajaran di sini soal klien pertama, tarif, uang muka, batas revisi, dan arus kas yang saya pakai sampai sekarang.",
    answerEn:
      "A freelance developer career survives not by being the best coder, but by tidy communication, contracts, and money management. These five lessons cover the first client, rates, deposits, revision limits, and cash flow, and I still use them.",
    pointsId: [
      "Portofolio kecil yang memecahkan masalah nyata mengalahkan CV panjang untuk memutus lingkaran belum ada klien, belum ada bukti.",
      "Tarif dihitung dari kebutuhan bulanan dibagi jam yang benar-benar bisa ditagihkan, bukan dari rasa takut kalah murah.",
      "Kontrak dan uang muka sebelum baris kode pertama, dengan batas revisi tertulis agar scope creep tidak menggandakan pekerjaan.",
    ],
    pointsEn: [
      "A small portfolio solving real problems beats a long CV for breaking the no-client, no-proof circle.",
      "Rates come from monthly needs divided by genuinely billable hours, not from fear of being undercut.",
      "Contract and deposit come before the first line of code, with written revision limits so scope creep does not double the work.",
    ],
    audienceId:
      "Developer pemula yang mulai mengambil proyek freelance dan ingin tidak merugi di proyek-proyek awal.",
    audienceEn:
      "Beginner developers starting freelance projects who do not want to lose money on early work.",
  },
  "membangun-dashboard-halaqah-digitalisasi-presensi-santri-dan-evaluasi-kurikulum-taklim": {
    answerId:
      "Dashboard Halaqah saya bangun karena presensi santri dan catatan setoran hafalan tercecer di buku mutaba'ah fisik, sehingga rekap sulit dibuat saat pengajar berganti. Pencatatan mobile-first dengan label bahasa taklim membuat presensi dan capaian hafalan tercatat di satu tempat.",
    answerEn:
      "I built the Halaqah Dashboard because student attendance and memorization records were scattered in physical mutaba'ah books, making recaps hard when teachers changed. Mobile-first recording with taklim-language labels keeps attendance and memorization progress in one place.",
    pointsId: [
      "Pengajar memilih kelompok aktif, menandai kehadiran, lalu mengisi capaian setoran langsung dari ruang halaqah.",
      "Rekap bulanan lahir dari catatan harian, termasuk daftar santri yang beberapa kali berturut-turut tidak hadir.",
      "Data santri adalah data pribadi anak, jadi dikumpulkan seminimal mungkin dan aksesnya dibatasi per peran.",
    ],
    pointsEn: [
      "Teachers pick the active group, mark attendance, then enter memorization progress right from the halaqah room.",
      "Monthly recaps grow out of daily records, including lists of students absent several times in a row.",
      "Student data is children's personal data, so it is collected minimally and access is limited by role.",
    ],
    audienceId:
      "Pengurus dan pengajar halaqah atau lembaga taklim yang rekap presensi dan hafalannya masih manual.",
    audienceEn:
      "Halaqah managers and teachers whose attendance and memorization recaps are still manual.",
  },
  "studi-kasus-pojok-baca-digital-nextjs-postgresql": {
    answerId:
      "Tulisan ini contoh rancangan arsitektur sistem pojok baca komunitas, bukan laporan proyek klien: katalog yang bisa dicari publik, peminjaman tercatat rapi, dan inventaris berbasis QR dengan Next.js dan PostgreSQL. Tidak ada nama lembaga atau klaim keberhasilan di dalamnya.",
    answerEn:
      "This is an example architecture design for a community reading corner system, not a client project report: a publicly searchable catalogue, tidy lending records, and QR-based inventory with Next.js and PostgreSQL. It contains no institution name or success claim.",
    pointsId: [
      "Skema datanya dipisah tiga: katalog untuk judul dan eksemplar, anggota untuk peminjam, transaksi untuk peristiwa pinjam-kembali.",
      "QR ditempel per eksemplar fisik, bukan sekadar per judul, supaya jelas salinan mana yang sedang dipinjam siapa.",
      "Pengingat pengembalian butuh nomor kontak valid, persetujuan dihubungi, dan pihak yang menanggung biaya pengiriman.",
    ],
    pointsEn: [
      "The data schema splits three ways: catalogue for titles and copies, members for borrowers, transactions for loan events.",
      "QR codes go on each physical copy, not just the title, so it is clear which copy is borrowed by whom.",
      "Return reminders need valid contact numbers, consent to be contacted, and someone bearing the sending cost.",
    ],
    audienceId:
      "Pengelola taman bacaan dan developer yang merancang sistem perpustakaan komunitas kecil.",
    audienceEn:
      "Reading-garden managers and developers designing a small community library system.",
  },
  "studi-kasus-mading-online-sekolah-cms-editorial": {
    answerId:
      "Ini contoh rancangan CMS mading online sekolah, bukan cerita sekolah tertentu: siswa menulis, guru menyetujui, publik membaca, dengan Next.js dan PostgreSQL sebagai stack contoh. Blog biasa tidak cukup karena sekolah wajib punya moderasi dan perlindungan data peserta didik.",
    answerEn:
      "This is an example design for a school online wall-magazine CMS, not a story about a specific school: students write, teachers approve, the public reads, with Next.js and PostgreSQL as the example stack. A plain blog is not enough because schools need moderation and student data protection.",
    pointsId: [
      "Status artikelnya jelas dan hanya berpindah lewat tindakan sah: draf, diajukan, ditinjau, lalu terbit.",
      "Otorisasi berbasis peran memastikan siswa tidak membaca draf siswa lain apalagi menyetujui karyanya sendiri, dan teks dibersihkan dari HTML berbahaya.",
      "Nama lengkap, foto wajah, dan kelas siswa adalah data pribadi anak yang butuh aturan persetujuan sebelum portal dibuka publik.",
    ],
    pointsEn: [
      "Article statuses are clear and move only through valid actions: draft, submitted, reviewed, then published.",
      "Role-based authorization stops students reading each other's drafts or approving their own work, and text is sanitized of dangerous HTML.",
      "Students' full names, face photos, and classes are children's personal data needing consent rules before the portal opens publicly.",
    ],
    audienceId:
      "Sekolah dan developer yang merancang mading atau majalah dinding online dengan alur editorial.",
    audienceEn:
      "Schools and developers designing an online wall magazine with an editorial workflow.",
  },
  "studi-kasus-sistem-kasir-umkm-offline-first": {
    answerId:
      "Tulisan ini contoh rancangan kasir web offline-first untuk UMKM, bukan laporan klien atau hasil uji lapangan: transaksi dicatat dulu di perangkat kasir, sinkronisasi ke server menyusul saat jaringan kembali. Batasan seperti konflik stok dan cetak struk dibahas apa adanya.",
    answerEn:
      "This is an example design for an offline-first web cashier for SMEs, not a client report or field test: transactions are recorded on the cashier device first, and sync to the server follows when the network returns. Limits such as stock conflicts and receipt printing are covered honestly.",
    pointsId: [
      "Setiap pesanan dan mutasi kas ditulis ke IndexedDB di browser perangkat, lalu masuk antrean sinkronisasi.",
      "ID unik per transaksi yang dibuat di perangkat membuat pengiriman ulang tidak menciptakan transaksi ganda.",
      "Cetak struk thermal lewat Web Bluetooth realistis di Chrome Android, tetapi tidak tersedia di Safari dan iOS.",
    ],
    pointsEn: [
      "Every order and cash mutation is written to IndexedDB in the device browser, then queued for sync.",
      "A unique per-transaction ID created on the device means resending never creates duplicate transactions.",
      "Thermal receipt printing over Web Bluetooth is realistic on Chrome for Android, but unavailable on Safari and iOS.",
    ],
    audienceId:
      "Pemilik UMKM dan developer yang kasirnya sering terganggu sinyal tidak menentu di jam ramai.",
    audienceEn:
      "SME owners and developers whose cashier is often disrupted by unstable signal at busy hours.",
  },
  "integrasi-ai-generatif-aman-untuk-aplikasi-bisnis": {
    answerId:
      "Memasang AI generatif ke aplikasi bisnis itu mudah; yang sulit memastikan ia tidak membocorkan data, tidak mengarang, dan tidak bisa disuruh pengguna jahat. Artikel ini membahas guardrails-nya: batasi input, saring data pribadi, paksa output terstruktur, dan libatkan manusia untuk keputusan penting.",
    answerEn:
      "Bolting generative AI onto a business app is easy; the hard part is ensuring it does not leak data, invent answers, or take orders from malicious users. This article covers the guardrails: limit input, filter personal data, force structured output, and involve humans in important decisions.",
    pointsId: [
      "Anggap semua input pengguna tidak tepercaya, karena perintah bisa menyamar sebagai instruksi baru untuk membocorkan prompt sistem.",
      "Data pribadi yang tidak perlu jangan dikirim ke model; saring pola yang dikenali sebelum teks diteruskan ke API.",
      "Output terstruktur seperti JSON divalidasi skemanya di server sebelum dipakai, dan aplikasi dirancang bisa mematikan fitur AI bila perlu.",
    ],
    pointsEn: [
      "Treat all user input as untrusted, because commands can disguise themselves as new instructions to leak the system prompt.",
      "Personal data that is not needed should not go to the model; filter recognizable patterns before text reaches the API.",
      "Structured output such as JSON is schema-validated on the server before use, and the app is designed to switch AI features off when needed.",
    ],
    audienceId:
      "Developer dan pemilik produk yang menambahkan fitur AI generatif ke aplikasi bisnis yang sudah berjalan.",
    audienceEn:
      "Developers and product owners adding generative AI features to an existing business application.",
  },
  "dasar-cybersecurity-untuk-aplikasi-web-modern": {
    answerId:
      "Fondasi keamanan aplikasi web ada lima: threat modeling sebelum menulis kode, pencegahan celah OWASP tersering, pengelolaan secret dan sesi, header keamanan peramban, serta monitoring dan rencana respons insiden. Artikel ini soal membangun dengan benar sejak awal.",
    answerEn:
      "Web application security has five foundations: threat modeling before writing code, preventing the most common OWASP holes, managing secrets and sessions, browser security headers, and monitoring with an incident response plan. This article is about building correctly from the start.",
    pointsId: [
      "Threat modeling dengan kerangka seperti STRIDE memetakan cara aplikasi bisa diserang sebelum arsitekturnya terlanjur jadi.",
      "Broken Access Control diperiksa pertama: menyembunyikan tombol di antarmuka bukan kontrol akses.",
      "CSP berbasis nonce membatasi dampak XSS dengan hanya mengizinkan skrip bertanda token kriptografis dari server.",
    ],
    pointsEn: [
      "Threat modeling with a framework such as STRIDE maps how an app can be attacked before its architecture hardens.",
      "Broken Access Control is checked first: hiding a button in the interface is not access control.",
      "Nonce-based CSP limits XSS impact by allowing only scripts carrying a cryptographic token from the server.",
    ],
    audienceId:
      "Developer web yang ingin fondasi keamanan aplikasinya benar sebelum rilis ke publik.",
    audienceEn:
      "Web developers who want their application's security foundations right before public release.",
  },
  "linux-server-hardening-untuk-developer": {
    answerId:
      "Server Linux baru yang langsung terhubung ke internet akan segera dipindai bot, jadi urutan awalnya: perbarui sistem, buat user non-root, amankan SSH dengan kunci, nyalakan firewall, lalu tambahkan perlindungan login berulang. Anggap ini fondasi, bukan garis finis.",
    answerEn:
      "A new Linux server connected straight to the internet will be scanned by bots quickly, so the opening order is: update the system, create a non-root user, secure SSH with keys, enable the firewall, then add repeated-login protection. Treat it as a foundation, not a finish line.",
    pointsId: [
      "Login kunci SSH diuji berhasil dulu, baru login kata sandi dan root langsung dimatikan agar tidak terkunci dari server sendiri.",
      "Firewall menolak koneksi masuk secara bawaan dan hanya membuka port yang memang dipakai.",
      "Update keamanan otomatis membantu server kecil yang jarang disentuh, dengan risiko tambalan bermasalah atau kebutuhan restart.",
    ],
    pointsEn: [
      "SSH key login is proven first, then password and direct root login are disabled so you do not lock yourself out.",
      "The firewall denies incoming connections by default and opens only ports actually in use.",
      "Automatic security updates help small rarely-touched servers, with the risk of a bad patch or a needed restart.",
    ],
    audienceId:
      "Developer yang baru menyewa VPS atau server Linux dan akan memasang aplikasi pertamanya.",
    audienceEn:
      "Developers who just rented a VPS or Linux server and are about to install their first application.",
  },
  "windows-security-hardening-untuk-workstation-dan-server": {
    answerId:
      "Windows bawaan pabrik belum tentu siap menghadapi jaringan kantor, apalagi internet. Hardening di sini sederhana: kurangi yang tidak perlu, nyalakan perlindungan bawaan dengan benar, batasi akun admin, dan pastikan pemulihan bisa dilakukan.",
    answerEn:
      "Factory-default Windows is not necessarily ready for an office network, let alone the internet. Hardening here is simple: reduce what is unnecessary, switch built-in protections on properly, limit admin accounts, and make sure recovery works.",
    pointsId: [
      "Pekerjaan harian memakai akun standar; akun admin terpisah hanya dipakai saat perlu, dengan MFA di mana pun bisa.",
      "Defender yang benar berarti perlindungan real-time dan berbasis cloud menyala, plus tamper protection agar tidak dimatikan malware.",
      "Protokol lama seperti SMBv1, LLMNR, dan NTLMv1 diperiksa kondisinya, jangan diasumsikan sudah mati.",
    ],
    pointsEn: [
      "Daily work uses a standard account; a separate admin account is used only when needed, with MFA wherever possible.",
      "Proper Defender means real-time and cloud protection on, plus tamper protection so malware cannot switch it off.",
      "Legacy protocols such as SMBv1, LLMNR, and NTLMv1 get checked, not assumed already off.",
    ],
    audienceId:
      "Admin IT dan pengguna Windows yang menyiapkan workstation atau server agar lebih aman di jaringan.",
    audienceEn:
      "IT admins and Windows users preparing a workstation or server to be safer on a network.",
  },
  "macos-security-privacy-untuk-developer": {
    answerId:
      "Mac developer adalah target menarik karena berisi kunci SSH, token cloud, berkas .env, dan kode klien, dan mitos macOS kebal malware sudah tidak relevan. Kabar baiknya pengaturan bawaan macOS sudah kuat bila dinyalakan dan dirapikan dengan urutan yang benar.",
    answerEn:
      "A developer's Mac is an attractive target because it holds SSH keys, cloud tokens, .env files, and client code, and the myth of malware-proof macOS is outdated. The good news is macOS defaults are already strong when switched on and tidied in the right order.",
    pointsId: [
      "FileVault dan kunci layar melindungi data saat perangkat hilang, dengan kunci pemulihan disimpan terpisah dari Mac-nya.",
      "Izin kamera, mikrofon, lokasi, dan berkas ditinjau berkala; terminal dan editor kode sering memegang izin paling luas.",
      "Setiap formula dan cask Homebrew adalah kode pihak ketiga, jadi perbarui berkala tanpa menjalankan upgrade membabi buta sebelum tenggat.",
    ],
    pointsEn: [
      "FileVault and screen lock protect data when the device is lost, with the recovery key stored away from the Mac.",
      "Camera, microphone, location, and file permissions get reviewed regularly; terminal and code editors often hold the broadest access.",
      "Every Homebrew formula and cask is third-party code, so update regularly without blind upgrades before a deadline.",
    ],
    audienceId:
      "Developer pengguna Mac yang menyimpan kredensial dan kode klien di mesin kerjanya.",
    audienceEn:
      "Mac-using developers who store credentials and client code on their work machine.",
  },
};
