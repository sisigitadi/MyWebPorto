/**
 * Kotak ringkasan layanan: Masalah, Yang Anda terima, Proses singkat,
 * Bukti, Batasan. Isinya ringkasan dari data halaman yang sudah ada
 * (topik, bukti, proses, FAQ batasan) — bukan klaim baru. Jangan
 * menambah angka/harga/testimoni di sini tanpa bukti di halaman.
 */

export interface ServiceSummary {
  problemId: string;
  problemEn: string;
  deliverableId: string;
  deliverableEn: string;
  processId: string;
  processEn: string;
  proofId: string;
  proofEn: string;
  limitsId: string;
  limitsEn: string;
}

export const SERVICE_SUMMARIES: Record<string, ServiceSummary> = {
  "audit-keamanan-website": {
    problemId: "Celah website biasanya baru ketahuan setelah ada yang masuk, dan tim belum tahu mana yang harus diperbaiki duluan.",
    problemEn: "Website holes are usually found only after someone has got in, and the team does not know what to fix first.",
    deliverableId: "Laporan temuan bertingkat risiko dengan urutan perbaikan, hardening Linux/web, dan bila perlu rancangan monitoring Wazuh.",
    deliverableEn: "A risk-rated findings report with a fix order, Linux/web hardening, and Wazuh monitoring design where needed.",
    processId: "Pemetaan aset & risiko → audit & laporan prioritas → hardening & monitoring.",
    processEn: "Asset & risk mapping → audit & prioritized report → hardening & monitoring.",
    proofId: "SOC Analyst PT. Prospera (2025), koordinator penanganan insiden Kemendagri (2024), sertifikat SOC Analyst Cyber Academy Indonesia.",
    proofEn: "SOC Analyst at PT. Prospera (2025), incident handling coordinator at the Ministry of Home Affairs (2024), SOC Analyst certificate from Cyber Academy Indonesia.",
    limitsId: "Pemeriksaan celah dan konfigurasi, bukan pentest eksploitasi mendalam ala red team dan bukan jaminan tidak akan dibobol.",
    limitsEn: "Weakness and configuration checks, not deep red-team exploitation testing and not a guarantee against breaches.",
  },
  "ai-trainer": {
    problemId: "Jawaban LLM bahasa Indonesia terdengar lancar tapi bisa salah dengan percaya diri; tim butuh penilai yang paham faktualitas dan nuansa bahasa.",
    problemEn: "Indonesian LLM answers sound fluent but can be confidently wrong; teams need a judge who understands factuality and language nuance.",
    deliverableId: "Halaman ini profil dan keahlian orangnya: evaluasi kualitas LLM, pengujian prompt antar-model, pelatihan AI tools, konsultasi keamanan AI. Untuk pengerjaan evaluasi bervolume mengikuti rubrik Anda, lihat Jasa Evaluasi LLM.",
    deliverableEn: "This page is the person's profile and expertise: LLM quality evaluation, cross-model prompt testing, AI tools training, safe-AI consulting. For volume evaluation work under your rubric, see the LLM Evaluation service.",
    processId: "Tentukan yang dinilai → evaluasi & pengujian prompt → rekomendasi perbaikan.",
    processEn: "Define what is judged → evaluation & prompt testing → improvement recommendations.",
    proofId: "AI Trainer & LLM Evaluator sejak Juni 2024, narasumber bimtek PLATINDO (2025), proyek PromptMatrix 2.0.",
    proofEn: "AI Trainer & LLM Evaluator since June 2024, PLATINDO technical-guidance speaker (2025), PromptMatrix 2.0 project.",
    limitsId: "Mengikuti rubrik yang disepakati; nama platform klien tidak diungkap karena pekerjaan evaluasi umumnya terikat kerahasiaan.",
    limitsEn: "Work follows agreed rubrics; client platform names are not disclosed because evaluation work is generally confidential.",
  },
  "integrasi-ai": {
    problemId: "AI berhenti jadi demo karena tidak menempel ke proses harian dan batas datanya tidak jelas.",
    problemEn: "AI stalls as a demo because it never attaches to daily processes and its data limits are unclear.",
    deliverableId: "Bot/asisten AI, sistem WhatsApp bisnis, dan workflow LLM/API yang terhubung ke data yang sudah ada, dengan serah-terima ke admin manusia.",
    deliverableEn: "AI bots/assistants, business WhatsApp systems, and LLM/API workflows connected to existing data, with handover to a human admin.",
    processId: "Petakan prosesnya → bangun & uji terbatas → serah terima & pantau.",
    processEn: "Map the process → build & test in a limited scope → handover & monitor.",
    proofId: "Pengalaman evaluasi LLM sejak 2024, portal Agency Hub, proyek PromptMatrix 2.0 & Glosarium AI 1.410 entri.",
    proofEn: "LLM evaluation experience since 2024, the Agency Hub portal, PromptMatrix 2.0 & the 1,410-entry AI Glossary.",
    limitsId: "Tidak ada janji bot menjawab semua hal atau menggantikan admin; di luar cakupan, bot meneruskan ke manusia — bukan mengarang.",
    limitsEn: "No promise a bot answers everything or replaces admins; out of scope, it escalates to a human — it does not make things up.",
  },
  "pembuatan-web-app": {
    problemId: "Proses kerja butuh login, peran pengguna, data, dashboard, dan laporan — bukan sekadar halaman tampil.",
    problemEn: "The work process needs login, user roles, data, dashboards, and reports — not just display pages.",
    deliverableId: "Aplikasi web/SaaS ukuran MVP, Standar, atau Lengkap: sistem login-peran-data, opsi fitur AI, perbaikan performa, SEO & keamanan.",
    deliverableEn: "A web app/SaaS in MVP, Standard, or Complete scope: login-role-data systems, optional AI features, performance, SEO & security fixes.",
    processId: "Sepakati proses & paketnya → bangun dengan pratinjau → serah terima & kembangkan.",
    processEn: "Agree the process & package → build with previews → handover & grow.",
    proofId: "sigitadi.id dengan CMS sendiri, proyek Glosarium AI, SmartCV, Sentinel SOC, dan portal Agency Hub.",
    proofEn: "sigitadi.id with its own CMS, the AI Glossary, SmartCV, Sentinel SOC projects, and the Agency Hub portal.",
    limitsId: "Halaman promosi tanpa login dan data masuk layanan pembuatan website; fokusnya sistem kerja, bukan perang harga termurah.",
    limitsEn: "Promo pages without login or data belong to the website service; the focus is work systems, not lowest-price wars.",
  },
  "pembuatan-website": {
    problemId: "Calon klien belum percaya atau sulit menemukan usaha Anda, dan isi website tidak bisa diubah sendiri.",
    problemEn: "Prospects do not trust or cannot find your business yet, and site content cannot be updated in-house.",
    deliverableId: "Website profil, landing page, portofolio, atau toko katalog dengan CMS kelola sendiri, rapi dibuka di HP.",
    deliverableEn: "A company profile site, landing page, portfolio, or catalog store with a self-managed CMS, tidy on phones.",
    processId: "Sepakati halaman & materi → desain & bangun dengan pratinjau HP → peluncuran & ajari CMS.",
    processEn: "Agree pages & material → design & build with phone previews → launch & CMS training.",
    proofId: "sigitadi.id yang dipakai dan dirawat sendiri, portal Agency Hub, Glosarium AI & proyek web lainnya.",
    proofEn: "sigitadi.id, used and maintained in-house, the Agency Hub portal, the AI Glossary & other web projects.",
    limitsId: "Bukan janji peringkat satu Google atau penjualan pasti naik; sistem login dan dashboard masuk layanan aplikasi web.",
    limitsEn: "No promise of Google page one or guaranteed sales growth; login systems and dashboards belong to the web app service.",
  },
  "konsultan-wazuh-siem": {
    problemId: "Log server tidak ada yang membaca, jadi serangan baru diketahui setelah kejadian — dan tim kecil tidak sanggup SOC 24 jam.",
    problemEn: "Nobody reads the server logs, so attacks surface only after the fact — and a small team cannot staff a 24-hour SOC.",
    deliverableId: "Wazuh manager dan agen, dashboard monitoring yang siap dibaca, aturan deteksi ter-tuning, playbook triage & eskalasi.",
    deliverableEn: "Wazuh manager and agents, a readable monitoring dashboard, tuned detection rules, triage & escalation playbooks.",
    processId: "Petakan aset & ancaman → pasang & tuning Wazuh → playbook & pendampingan.",
    processEn: "Map assets & threats → deploy & tune Wazuh → playbooks & support.",
    proofId: "Koordinator penanganan insiden Kemendagri (2024, Wazuh + FortiWeb), SOC Analyst PT. Prospera (2025), sertifikat Wazuh & SOC Analyst.",
    proofEn: "Incident handling coordinator at the Ministry of Home Affairs (2024, Wazuh + FortiWeb), SOC Analyst at PT. Prospera (2025), Wazuh & SOC Analyst certificates.",
    limitsId: "Bukan managed SOC 24/7; setelah serah terima, tim Anda membaca alert dengan playbook yang disiapkan.",
    limitsEn: "Not a 24/7 managed SOC; after handover, your team reads alerts with the prepared playbooks.",
  },
  "pelatihan-prompt-engineering": {
    problemId: "Karyawan asal bertanya ke AI sehingga hasilnya asal, dan data perusahaan berisiko ikut terkirim.",
    problemEn: "Employees ask AI carelessly, get careless results, and risk sending company data along.",
    deliverableId: "Pelatihan praktis prompt engineering & AI tools dengan latihan pekerjaan peserta, pola prompt siap pakai, dan panduan memeriksa hasil serta menjaga data.",
    deliverableEn: "Practical prompt engineering & AI tools training practiced on participants' own work, ready-to-use prompt patterns, and guidance on verifying output and protecting data.",
    processId: "Kenali peserta & pekerjaannya → latihan langsung, bukan ceramah → kebiasaan aman dibawa pulang.",
    processEn: "Know the participants & their work → hands-on practice, not lectures → safe habits taken home.",
    proofId: "Narasumber bimtek PLATINDO (November 2025), pekerjaan evaluasi LLM sejak Juni 2024, proyek PromptMatrix 2.0.",
    proofEn: "PLATINDO technical-guidance speaker (November 2025), LLM evaluation work since June 2024, PromptMatrix 2.0 project.",
    limitsId: "Tidak menjamin hasil AI selalu benar; memeriksa hasil dan keamanan data tetap kebiasaan wajib peserta.",
    limitsEn: "No guarantee AI output is always correct; verifying output and data safety remain mandatory participant habits.",
  },
  "chatbot-whatsapp-ai": {
    problemId: "Pertanyaan yang sama — harga, stok, jam buka — membanjiri admin WhatsApp setiap hari.",
    problemEn: "The same questions — price, stock, opening hours — flood the WhatsApp admin every day.",
    deliverableId: "Chatbot yang menjawab dari katalog, harga, dan FAQ bisnis Anda, alur pemesanan/layanan, dan eskalasi ke admin manusia dengan batas data pelanggan.",
    deliverableEn: "A chatbot answering from your catalog, prices, and business FAQ, ordering/service flows, and escalation to a human admin with customer-data limits.",
    processId: "Kumpulkan data bisnis → bangun & uji bersama admin → go-live & pantau kualitas.",
    processEn: "Collect business data → build & test with the admin → go live & monitor quality.",
    proofId: "Sistem bot WhatsApp untuk bisnis sendiri, pengalaman menilai faktualitas jawaban LLM sejak 2024, portal Agency Hub.",
    proofEn: "A WhatsApp bot system built for his own business, LLM answer-factuality judging since 2024, the Agency Hub portal.",
    limitsId: "Tidak menggantikan admin untuk komplain, negosiasi, atau harga khusus; kanal resmi dan kebijakan WhatsApp tetap harus dipatuhi.",
    limitsEn: "It does not replace admins for complaints, negotiation, or special pricing; official channels and WhatsApp policies still apply.",
  },
  "keamanan-siber-umkm": {
    problemId: "Kata sandi lemah, karyawan mudah tertipu phishing, website tidak pernah diperiksa — dan belum ada orang keamanan.",
    problemEn: "Weak passwords, staff easily phished, a website never checked — and no security person on the team.",
    deliverableId: "Audit website & akun bisnis, pelatihan security awareness karyawan, monitoring Wazuh ramping, kebiasaan aman data pelanggan.",
    deliverableEn: "Website & business-account audit, employee security awareness training, lean Wazuh monitoring, safe customer-data habits.",
    processId: "Cek celah paling berisiko → latih karyawan → pantau seperlunya.",
    processEn: "Check the riskiest gaps → train employees → monitor as needed.",
    proofId: "Narasumber training IT security awareness PT. Sainstara Media Edukasi (2026), SOC Analyst PT. Prospera (2025), koordinator insiden Kemendagri (2024).",
    proofEn: "IT security awareness training speaker for PT. Sainstara Media Edukasi (2026), SOC Analyst at PT. Prospera (2025), incident coordinator at the Ministry of Home Affairs (2024).",
    limitsId: "Bukan kepatuhan formal ala ISO 27001 atau audit bersertifikat; fokusnya celah paling berisiko yang sanggup dijalankan usaha kecil.",
    limitsEn: "Not formal ISO 27001-style compliance or a certified audit; the focus is the riskiest gaps a small business can actually close.",
  },
  "otomasi-workflow-ai": {
    problemId: "Waktu tim habis untuk salin-tempel antar-sistem, laporan berulang, dan memilah dokumen masuk.",
    problemEn: "Team time drains into copy-paste between systems, recurring reports, and sorting incoming documents.",
    deliverableId: "Otomasi dokumen & laporan, pindah data antar-sistem, klasifikasi & triage otomatis, dengan validasi manusia di titik kritis.",
    deliverableEn: "Document & report automation, data movement between systems, automatic classification & triage, with human validation at critical points.",
    processId: "Petakan workflow berulang → bangun & uji data nyata → pakai & perluas bertahap.",
    processEn: "Map repetitive workflows → build & test with real data → use & expand in stages.",
    proofId: "Sertifikat AI Workflow Automation Mastery From 0, Coding Studio (Desember 2026), pengalaman evaluasi LLM sejak 2024, portal Agency Hub.",
    proofEn: "AI Workflow Automation Mastery From 0 certificate, Coding Studio (December 2026), LLM evaluation experience since 2024, the Agency Hub portal.",
    limitsId: "Keputusan soal uang, data pelanggan sensitif, atau penilaian manusia tidak diotomasi penuh — AI menyiapkan, manusia menyetujui.",
    limitsEn: "Decisions about money, sensitive customer data, or human judgment are not fully automated — AI prepares, humans approve.",
  },
  "jasa-evaluasi-llm": {
    problemId: "Model yang lancar berbahasa Indonesia belum tentu benar; platform dan tim produk butuh penilaian yang konsisten, termasuk bervolume.",
    problemEn: "A model fluent in Indonesian is not necessarily correct; platforms and product teams need consistent judging, including at volume.",
    deliverableId: "Halaman ini jasa pengerjaannya: evaluasi faktualitas & instruksi, pekerjaan gaya RLHF, pemeriksaan kualitas anotasi, evaluasi keamanan jawaban — mengikuti rubrik dan perangkat Anda. Profil orangnya ada di halaman AI Trainer.",
    deliverableEn: "This page is the delivery service: factuality & instruction evaluation, RLHF-style work, annotation quality checks, answer-safety evaluation — under your rubric and tooling. The person's profile is on the AI Trainer page.",
    processId: "Sepakati rubrik & contoh → evaluasi konsisten → pola kesalahan dilaporkan.",
    processEn: "Agree the rubric & examples → consistent evaluation → error patterns reported.",
    proofId: "AI Trainer & LLM Evaluator sejak Juni 2024, proyek PromptMatrix 2.0, Glosarium AI 1.410 entri.",
    proofEn: "AI Trainer & LLM Evaluator since June 2024, PromptMatrix 2.0 project, the 1,410-entry AI Glossary.",
    limitsId: "Data evaluasi klien tidak dibawa keluar atau ditampilkan publik; yang ditawarkan ketelitian penilai, bukan akses ke data platform mana pun.",
    limitsEn: "Client evaluation data is never taken out or shown publicly; what is offered is judging rigor, not access to any platform's data.",
  },
  narasumber: {
    problemId: "Materi AI dan keamanan sering berhenti di teori; peserta pulang tanpa langkah yang bisa langsung dipakai.",
    problemEn: "AI and security material often stops at theory; participants leave without steps they can use immediately.",
    deliverableId: "Sesi seminar, workshop, atau bimtek empat topik AI & cybersecurity, dengan contoh dan latihan disesuaikan audiens plus tanya jawab.",
    deliverableEn: "Seminar, workshop, or technical-guidance sessions on four AI & cybersecurity topics, with audience-matched examples and exercises plus Q&A.",
    processId: "Diskusi kebutuhan → materi disesuaikan → sesi & tanya jawab.",
    processEn: "Discuss your needs → tailored material → session & Q&A.",
    proofId: "Dua sertifikat narasumber resmi: PT. Sainstara Media Edukasi (Jakarta, 2026) dan PLATINDO (Zoom, 2025).",
    proofEn: "Two official speaker certificates: PT. Sainstara Media Edukasi (Jakarta, 2026) and PLATINDO (Zoom, 2025).",
    limitsId: "Onsite Jakarta/Tangerang; kota lain online via Zoom. Topik, durasi, dan format disepakati sebelum hari-H.",
    limitsEn: "Onsite in Jakarta/Tangerang; other cities online via Zoom. Topic, duration, and format are agreed before the day.",
  },
};
