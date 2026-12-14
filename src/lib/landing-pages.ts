/**
 * Halaman layanan keyword (selain /narasumber): audit keamanan website,
 * AI trainer, integrasi AI, pembuatan web app.
 *
 * Fakta terverifikasi dari profil & sertifikat publik Sigit Adi Irianto.
 * Jangan menambah klaim, harga, atau testimoni tanpa bukti.
 * Kontak hanya email + Agency Hub — tanpa nomor WhatsApp/telepon.
 */

export const LANDING_CONTACT_EMAIL = "x@sigitadi.id";
export const LANDING_AGENCY_URL = "https://agency.sigitadi.id/";

export interface LandingTopic { titleId: string; titleEn: string; descId: string; descEn: string }
export interface LandingProof { titleId: string; titleEn: string; issuer: string; detailId: string; detailEn: string }
export interface LandingFaq { questionId: string; answerId: string; questionEn: string; answerEn: string }

export interface LandingPage {
  slug: string;
  path: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  ogTitle: string;
  ogSubtitle: string;
  ogBadge: string;
  eyebrowId: string;
  eyebrowEn: string;
  h1Id: string;
  h1En: string;
  introId: string;
  introEn: string;
  topicsHeadingId: string;
  topicsHeadingEn: string;
  topics: LandingTopic[];
  proofHeadingId: string;
  proofHeadingEn: string;
  proof: LandingProof[];
  proofLinkHref: string;
  proofLinkId: string;
  proofLinkEn: string;
  formatId: string;
  formatEn: string;
  audienceId: string;
  audienceEn: string;
  faq: LandingFaq[];
  ctaHeadingId: string;
  ctaHeadingEn: string;
  serviceName: string;
  serviceType: string;
  jobTitle: string;
  llmsLine: string;
}

const contactFaq = (needId: string, needEn: string): LandingFaq => ({
  questionId: "Bagaimana cara mulai atau bertanya dulu?",
  answerId: `Kirim email ke ${LANDING_CONTACT_EMAIL} atau mulai permintaan proyek lewat agency.sigitadi.id. Sebutkan ${needId} agar balasannya cepat dan tepat.`,
  questionEn: "How do I start or ask questions first?",
  answerEn: `Email ${LANDING_CONTACT_EMAIL} or start a project request at agency.sigitadi.id. Mention ${needEn} for a fast, accurate reply.`,
});

const costFaq = (factorsId: string, factorsEn: string): LandingFaq => ({
  questionId: "Berapa biayanya?",
  answerId: `Biaya menyesuaikan ${factorsId}. Kirim email ke ${LANDING_CONTACT_EMAIL} untuk penawaran yang sesuai kebutuhan Anda — tanpa kewajiban lanjut.`,
  questionEn: "How much does it cost?",
  answerEn: `Fees depend on ${factorsEn}. Email ${LANDING_CONTACT_EMAIL} for a quote tailored to your needs — no obligation to proceed.`,
});

export const LANDING_PAGES: LandingPage[] = [
  {
    slug: "audit-keamanan-website",
    path: "/audit-keamanan-website",
    metaTitle: "Jasa Audit Keamanan Website & Konsultan Wazuh SIEM",
    metaDescription:
      "Audit keamanan website, hardening server, dan konsultasi Wazuh SIEM oleh Sigit Adi Irianto, SOC Analyst berpengalaman di kementerian dan swasta. Jakarta, Tangerang, dan remote Indonesia.",
    keywords: ["jasa audit keamanan website", "audit keamanan web", "konsultan Wazuh SIEM Indonesia", "hardening server Linux", "SOC analyst freelance", "pentest website Indonesia"],
    ogTitle: "Audit Keamanan Website & Wazuh SIEM",
    ogSubtitle: "Audit keamanan web, hardening, dan monitoring Wazuh SIEM dari pengalaman SOC Analyst — Jakarta/Tangerang & remote.",
    ogBadge: "SIGITOS // AUDIT KEAMANAN",
    eyebrowId: "Cybersecurity // Audit & SIEM",
    eyebrowEn: "Cybersecurity // Audit & SIEM",
    h1Id: "Jasa Audit Keamanan Website & Konsultan Wazuh SIEM di Indonesia",
    h1En: "Website Security Audit & Wazuh SIEM Consultant in Indonesia",
    introId:
      "Sigit Adi Irianto membantu perusahaan dan institusi memeriksa keamanan website, mengeraskan (hardening) server, dan memasang monitoring Wazuh SIEM. Pengalamannya bukan cuma memindai: ia pernah jadi SOC Analyst dan koordinator penanganan insiden siber, jadi temuan audit diterjemahkan jadi langkah perbaikan yang masuk akal, bukan sekadar daftar celah.",
    introEn:
      "Sigit Adi Irianto helps companies and institutions audit website security, harden servers, and set up Wazuh SIEM monitoring. His experience goes beyond scanning: he has worked as a SOC Analyst and cyber incident handling coordinator, so audit findings become practical fixes, not just a list of holes.",
    topicsHeadingId: "Layanan yang Dikerjakan",
    topicsHeadingEn: "Services Offered",
    topics: [
      { titleId: "Audit Keamanan Website", titleEn: "Website Security Audit", descId: "Pemeriksaan celah umum aplikasi web (konfigurasi, autentikasi, header keamanan, paparan data) dengan laporan prioritas perbaikan.", descEn: "Checks for common web application weaknesses (configuration, authentication, security headers, data exposure) with a prioritized fix report." },
      { titleId: "Hardening Server & Web", titleEn: "Server & Web Hardening", descId: "Penguatan konfigurasi Linux dan layanan web: akses SSH, firewall, pembaruan keamanan, dan baseline yang terdokumentasi.", descEn: "Hardening Linux and web service configuration: SSH access, firewall, security updates, and a documented baseline." },
      { titleId: "Konsultasi & Implementasi Wazuh SIEM", titleEn: "Wazuh SIEM Consulting & Implementation", descId: "Perancangan monitoring Wazuh: agen, aturan deteksi, triage alert, dan playbook incident response yang bisa dijalankan tim kecil.", descEn: "Wazuh monitoring design: agents, detection rules, alert triage, and incident response playbooks a small team can actually run." },
      { titleId: "Pendampingan SOC & Incident Response", titleEn: "SOC & Incident Response Support", descId: "Bantuan menyusun alur triage dan eskalasi insiden, belajar dari pengalaman menangani alert dalam skala kementerian.", descEn: "Help building incident triage and escalation flows, drawn from experience handling alerts at ministry scale." },
    ],
    proofHeadingId: "Rekam Jejak Terverifikasi",
    proofHeadingEn: "Verified Track Record",
    proof: [
      { titleId: "SOC Analyst — PT. Prospera Consulting Engineers", titleEn: "SOC Analyst — PT. Prospera Consulting Engineers", issuer: "Jakarta (Hybrid)", detailId: "Jan–Sep 2025 · playbook incident response & baseline Wazuh", detailEn: "Jan–Sep 2025 · incident response playbooks & Wazuh baseline" },
      { titleId: "Incident Handling Operational Coordinator — Kementerian Dalam Negeri RI", titleEn: "Incident Handling Operational Coordinator — Ministry of Home Affairs", issuer: "Kemendagri", detailId: "Okt–Des 2024 · triage alert Wazuh SIEM & FortiWeb WAF", detailEn: "Oct–Dec 2024 · Wazuh SIEM & FortiWeb WAF alert triage" },
      { titleId: "Sertifikat SOC Analyst — Cyber Academy Indonesia", titleEn: "SOC Analyst Certificate — Cyber Academy Indonesia", issuer: "Cyber Academy Indonesia", detailId: "Des 2024 · tercatat di halaman sertifikat", detailEn: "Dec 2024 · listed on the certificates page" },
    ],
    proofLinkHref: "/sertifikat",
    proofLinkId: "Sertifikat & Kredensial",
    proofLinkEn: "Certificates & Credentials",
    formatId: "Audit dan konsultasi bisa remote untuk seluruh Indonesia; pendampingan onsite tersedia untuk Jakarta dan Tangerang.",
    formatEn: "Audits and consulting can be done remotely across Indonesia; onsite support is available in Jakarta and Tangerang.",
    audienceId: "Perusahaan, institusi, dan pemilik website yang ingin tahu kondisi keamanannya sebelum insiden terjadi — bukan sesudahnya.",
    audienceEn: "Companies, institutions, and website owners who want to know their security posture before an incident — not after.",
    faq: [
      { questionId: "Apa hasil akhir audit keamanan website?", answerId: "Laporan temuan dengan tingkat risiko dan urutan perbaikan yang disarankan, dibahas bersama agar tim Anda paham mana yang harus dikerjakan dulu.", questionEn: "What do I get from a website security audit?", answerEn: "A findings report with risk levels and a recommended fix order, reviewed together so your team knows what to do first." },
      { questionId: "Apakah bisa sekalian memasang Wazuh SIEM?", answerId: "Bisa. Mulai dari perancangan agen dan aturan deteksi sampai playbook triage, disesuaikan ukuran tim dan infrastruktur yang sudah ada.", questionEn: "Can you also set up Wazuh SIEM?", answerEn: "Yes. From agent and detection-rule design to triage playbooks, sized to your team and existing infrastructure." },
      costFaq("ruang lingkup audit, jumlah aset, dan kebutuhan pendampingan", "audit scope, number of assets, and support needs"),
      contactFaq("alamat website/aset yang mau diaudit dan kebutuhan Anda", "the website/assets to audit and what you need"),
    ],
    ctaHeadingId: "Minta Audit Keamanan",
    ctaHeadingEn: "Request a Security Audit",
    serviceName: "Audit Keamanan Website & Konsultasi Wazuh SIEM",
    serviceType: "Audit keamanan website, hardening server, konsultasi dan implementasi Wazuh SIEM",
    jobTitle: "SOC Analyst, AI Trainer & LLM Evaluator",
    llmsLine: "Audit keamanan website, hardening, dan konsultasi Wazuh SIEM; bukti: SOC Analyst Prospera dan koordinator incident handling Kemendagri.",
  },
  {
    slug: "ai-trainer",
    path: "/ai-trainer",
    metaTitle: "AI Trainer & LLM Evaluator Indonesia",
    metaDescription:
      "Sigit Adi Irianto, AI Trainer & LLM Evaluator sejak Juni 2024 dengan 1.000+ pasangan prompt-respons dievaluasi: evaluasi LLM bahasa Indonesia, prompt engineering, dan pelatihan AI tools.",
    keywords: ["AI trainer Indonesia", "LLM evaluator Indonesia", "jasa evaluasi LLM bahasa Indonesia", "prompt engineering", "Indonesian LLM evaluator", "RLHF evaluator"],
    ogTitle: "AI Trainer & LLM Evaluator",
    ogSubtitle: "Evaluasi LLM bahasa Indonesia dan prompt engineering — 1.000+ pasangan prompt-respons sejak Juni 2024.",
    ogBadge: "SIGITOS // AI TRAINER",
    eyebrowId: "Artificial Intelligence // Evaluasi LLM",
    eyebrowEn: "Artificial Intelligence // LLM Evaluation",
    h1Id: "AI Trainer & LLM Evaluator Bahasa Indonesia",
    h1En: "Indonesian AI Trainer & LLM Evaluator",
    introId:
      "Sejak Juni 2024 Sigit Adi Irianto bekerja sebagai AI Trainer & LLM Evaluator untuk platform evaluasi AI: menilai 1.000+ pasangan prompt-respons dari sisi faktualitas, kepatuhan instruksi, dan keamanan. Pengalaman itu dipakai untuk membantu tim yang membangun atau memakai LLM berbahasa Indonesia agar jawabannya akurat dan aman.",
    introEn:
      "Since June 2024 Sigit Adi Irianto has worked as an AI Trainer & LLM Evaluator for AI evaluation platforms: judging 1,000+ prompt-response pairs for factuality, instruction-following, and safety. That experience helps teams building or using Indonesian-language LLMs keep answers accurate and safe.",
    topicsHeadingId: "Bidang Kerja Sama",
    topicsHeadingEn: "Collaboration Areas",
    topics: [
      { titleId: "Evaluasi Kualitas LLM Bahasa Indonesia", titleEn: "Indonesian LLM Quality Evaluation", descId: "Penilaian jawaban model: faktualitas, nuansa bahasa Indonesia, kepatuhan instruksi, dan keamanan konten.", descEn: "Judging model answers: factuality, Indonesian language nuance, instruction-following, and content safety." },
      { titleId: "Prompt Engineering & Pengujian Prompt", titleEn: "Prompt Engineering & Prompt Testing", descId: "Menyusun dan menguji prompt secara sistematis, termasuk benchmarking antar-model seperti di proyek PromptMatrix.", descEn: "Writing and systematically testing prompts, including cross-model benchmarking as in the PromptMatrix project." },
      { titleId: "Pelatihan AI Tools untuk Tim", titleEn: "AI Tools Training for Teams", descId: "Training praktis memakai AI tools untuk kerja harian, dibawakan juga sebagai narasumber bimtek resmi.", descEn: "Hands-on training on AI tools for daily work, also delivered as an official technical-guidance speaker." },
      { titleId: "Konsultasi Keamanan Penggunaan AI", titleEn: "Safe AI Usage Consulting", descId: "Panduan memakai AI generatif dengan aman: data sensitif, prompt injection, dan pemeriksaan hasil sebelum dipakai.", descEn: "Guidance on using generative AI safely: sensitive data, prompt injection, and verifying output before use." },
    ],
    proofHeadingId: "Rekam Jejak Terverifikasi",
    proofHeadingEn: "Verified Track Record",
    proof: [
      { titleId: "AI Trainer & LLM Evaluator — Freelance", titleEn: "AI Trainer & LLM Evaluator — Freelance", issuer: "Multiple AI Evaluation Platforms", detailId: "Jun 2024–sekarang · 1.000+ pasangan prompt-respons", detailEn: "Jun 2024–present · 1,000+ prompt-response pairs" },
      { titleId: "Narasumber Bimtek Mastering AI Tools and Prompt Engineering", titleEn: "Speaker, Mastering AI Tools and Prompt Engineering Guidance", issuer: "PLATINDO Pusat Pelatihan", detailId: "Zoom · 26–27 November 2025", detailEn: "Zoom · 26–27 November 2025" },
      { titleId: "Proyek PromptMatrix 2.0", titleEn: "PromptMatrix 2.0 Project", issuer: "sigitadi.id/proyek", detailId: "Platform benchmarking prompt multi-LLM", detailEn: "Multi-LLM prompt benchmarking platform" },
    ],
    proofLinkHref: "/proyek/promptmatrix-2-0",
    proofLinkId: "Lihat PromptMatrix 2.0",
    proofLinkEn: "See PromptMatrix 2.0",
    formatId: "Kerja sama remote untuk platform dan tim di mana pun; pelatihan tim bisa onsite Jakarta/Tangerang atau online via Zoom.",
    formatEn: "Remote collaboration for platforms and teams anywhere; team training onsite in Jakarta/Tangerang or online via Zoom.",
    audienceId: "Platform evaluasi AI, tim produk yang memakai LLM bahasa Indonesia, dan perusahaan yang melatih karyawannya memakai AI tools.",
    audienceEn: "AI evaluation platforms, product teams using Indonesian LLMs, and companies training employees on AI tools.",
    faq: [
      { questionId: "Apa yang dinilai dalam evaluasi LLM?", answerId: "Faktualitas jawaban, kepatuhan pada instruksi, keamanan konten, dan kewajaran bahasa Indonesia — bukan sekadar enak dibaca.", questionEn: "What is judged in LLM evaluation?", answerEn: "Answer factuality, instruction-following, content safety, and natural Indonesian — not just readability." },
      { questionId: "Bisakah membantu menguji prompt produk kami?", answerId: "Bisa. Prompt diuji dengan skenario nyata dan dibandingkan antar-model, lalu hasilnya dirangkum jadi rekomendasi perbaikan.", questionEn: "Can you help test our product prompts?", answerEn: "Yes. Prompts are tested with real scenarios and compared across models, with results summarized into improvement recommendations." },
      costFaq("jenis kerja sama (evaluasi, pengujian prompt, atau pelatihan) dan durasinya", "the engagement type (evaluation, prompt testing, or training) and duration"),
      contactFaq("kebutuhan evaluasi/pelatihan dan perkiraan jadwalnya", "your evaluation/training needs and rough timeline"),
    ],
    ctaHeadingId: "Diskusikan Kebutuhan AI Anda",
    ctaHeadingEn: "Discuss Your AI Needs",
    serviceName: "AI Trainer & LLM Evaluator",
    serviceType: "Evaluasi LLM bahasa Indonesia, prompt engineering, pelatihan AI tools",
    jobTitle: "AI Trainer & LLM Evaluator, SOC Analyst",
    llmsLine: "AI Trainer & LLM Evaluator sejak Jun 2024, 1.000+ pasangan prompt-respons; evaluasi LLM bahasa Indonesia dan prompt engineering.",
  },
  {
    slug: "integrasi-ai",
    path: "/integrasi-ai",
    metaTitle: "Jasa Integrasi AI & Bot Otomasi untuk Bisnis",
    metaDescription:
      "Integrasi AI ke proses bisnis: bot otomasi, sistem WhatsApp untuk bisnis, dan workflow LLM yang aman oleh Sigit Adi Irianto. Untuk UMKM dan institusi di Indonesia.",
    keywords: ["jasa integrasi AI", "bot otomasi bisnis", "chatbot WhatsApp AI", "sistem WhatsApp bisnis", "otomasi workflow AI", "integrasi LLM"],
    ogTitle: "Integrasi AI & Bot Otomasi Bisnis",
    ogSubtitle: "Bot otomasi, sistem WhatsApp bisnis, dan workflow AI yang aman untuk UMKM dan institusi.",
    ogBadge: "SIGITOS // INTEGRASI AI",
    eyebrowId: "Artificial Intelligence // Otomasi Bisnis",
    eyebrowEn: "Artificial Intelligence // Business Automation",
    h1Id: "Jasa Integrasi AI & Bot Otomasi untuk Bisnis di Indonesia",
    h1En: "AI Integration & Automation Bot Services for Businesses in Indonesia",
    introId:
      "Sigit Adi Irianto membantu bisnis memakai AI di proses yang nyata: menjawab pelanggan, merapikan alur kerja, dan mengotomasi tugas berulang — termasuk sistem WhatsApp untuk bisnis. Karena latar belakangnya juga cybersecurity, integrasi dirancang dengan perhatian ke keamanan data, bukan asal jalan.",
    introEn:
      "Sigit Adi Irianto helps businesses use AI in real processes: answering customers, tidying workflows, and automating repetitive tasks — including WhatsApp systems for business. With a cybersecurity background, integrations are designed with data safety in mind, not just made to run.",
    topicsHeadingId: "Layanan yang Dikerjakan",
    topicsHeadingEn: "Services Offered",
    topics: [
      { titleId: "Bot Otomasi & Asisten AI", titleEn: "Automation Bots & AI Assistants", descId: "Bot untuk menjawab pertanyaan berulang dan membantu operasional, dengan batasan yang jelas kapan diteruskan ke manusia.", descEn: "Bots that answer repetitive questions and assist operations, with clear rules for handing over to a human." },
      { titleId: "Sistem WhatsApp untuk Bisnis", titleEn: "WhatsApp Systems for Business", descId: "Alur layanan pelanggan dan pemesanan lewat WhatsApp yang terhubung ke data bisnis Anda.", descEn: "Customer service and ordering flows over WhatsApp, connected to your business data." },
      { titleId: "Workflow LLM & Integrasi API AI", titleEn: "LLM Workflows & AI API Integration", descId: "Menghubungkan model AI ke aplikasi dan data yang sudah ada, dengan validasi hasil sebelum dipakai.", descEn: "Connecting AI models to existing apps and data, with output validation before use." },
      { titleId: "Keamanan Integrasi AI", titleEn: "AI Integration Security", descId: "Menjaga data sensitif, mencegah prompt injection, dan membatasi akses bot hanya ke yang perlu.", descEn: "Protecting sensitive data, preventing prompt injection, and limiting bot access to what is necessary." },
    ],
    proofHeadingId: "Rekam Jejak Terverifikasi",
    proofHeadingEn: "Verified Track Record",
    proof: [
      { titleId: "AI Trainer & LLM Evaluator — Freelance", titleEn: "AI Trainer & LLM Evaluator — Freelance", issuer: "Multiple AI Evaluation Platforms", detailId: "Jun 2024–sekarang · paham kualitas & batas LLM dari sisi evaluasi", detailEn: "Jun 2024–present · understands LLM quality and limits from the evaluation side" },
      { titleId: "Agency Hub Studio", titleEn: "Agency Hub Studio", issuer: "agency.sigitadi.id", detailId: "Portal proyek & permintaan klien yang dipakai untuk kerja sama", detailEn: "Project and client-request portal used for engagements" },
      { titleId: "Proyek PromptMatrix 2.0 & Glosarium AI", titleEn: "PromptMatrix 2.0 & AI Glossary Projects", issuer: "sigitadi.id/proyek", detailId: "Benchmarking prompt dan glosarium AI 1.410 entri", detailEn: "Prompt benchmarking and a 1,410-entry AI glossary" },
    ],
    proofLinkHref: "/proyek",
    proofLinkId: "Lihat Proyek",
    proofLinkEn: "See Projects",
    formatId: "Pengerjaan remote dengan laporan berkala; diskusi awal dan serah terima bisa online, onsite Jakarta/Tangerang bila perlu.",
    formatEn: "Remote delivery with regular updates; kickoff and handover online, onsite in Jakarta/Tangerang if needed.",
    audienceId: "UMKM dan institusi yang prosesnya sudah jalan dan ingin dibantu AI — bukan yang mencari janji otomatisasi instan.",
    audienceEn: "SMEs and institutions with running processes that AI can help — not those looking for instant-automation promises.",
    faq: [
      { questionId: "Apakah botnya bisa diteruskan ke admin manusia?", answerId: "Bisa, dan memang dirancang begitu: pertanyaan di luar cakupan atau yang sensitif diteruskan ke manusia, bukan dijawab asal.", questionEn: "Can the bot hand over to a human admin?", answerEn: "Yes, by design: out-of-scope or sensitive questions go to a human instead of being answered carelessly." },
      { questionId: "Data bisnis kami aman?", answerId: "Integrasi dirancang membatasi data yang diakses bot dan memeriksa hasil AI sebelum dipakai. Detailnya dibahas di awal sesuai proses Anda.", questionEn: "Is our business data safe?", answerEn: "Integrations limit what data the bot can access and validate AI output before use. Details are agreed upfront around your process." },
      costFaq("proses yang diotomasi, kanal yang dipakai, dan integrasi data yang dibutuhkan", "the process being automated, channels used, and data integration needed"),
      contactFaq("proses bisnis yang mau dibantu AI dan kanal yang sekarang dipakai", "the business process AI should help with and channels you use now"),
    ],
    ctaHeadingId: "Mulai Integrasi AI",
    ctaHeadingEn: "Start an AI Integration",
    serviceName: "Integrasi AI & Bot Otomasi Bisnis",
    serviceType: "Integrasi AI, bot otomasi, sistem WhatsApp untuk bisnis, workflow LLM",
    jobTitle: "AI Trainer & LLM Evaluator, SOC Analyst",
    llmsLine: "Integrasi AI, bot otomasi, dan sistem WhatsApp untuk bisnis dengan perhatian keamanan data.",
  },
  {
    slug: "pembuatan-web-app",
    path: "/pembuatan-web-app",
    metaTitle: "Jasa Pembuatan Web App & MVP Next.js",
    metaDescription:
      "Pembuatan web app dan MVP cepat dengan Next.js & TypeScript oleh Sigit Adi Irianto — posisi web app + AI + aman untuk UMKM dan institusi, bukan website murah sekali jadi.",
    keywords: ["jasa pembuatan web app", "pembuatan MVP Next.js", "web app Next.js Indonesia", "jasa website UMKM", "pengembangan SaaS kustom", "web app TypeScript"],
    ogTitle: "Pembuatan Web App & MVP Next.js",
    ogSubtitle: "Web app dan MVP Next.js/TypeScript dengan AI dan keamanan sejak awal — untuk UMKM dan institusi.",
    ogBadge: "SIGITOS // WEB APP",
    eyebrowId: "Pengembangan Web // Next.js & TypeScript",
    eyebrowEn: "Web Development // Next.js & TypeScript",
    h1Id: "Jasa Pembuatan Web App & MVP Next.js di Indonesia",
    h1En: "Next.js Web App & MVP Development in Indonesia",
    introId:
      "Sigit Adi Irianto membangun web app dan MVP dengan Next.js dan TypeScript untuk UMKM dan institusi yang butuh sistem beneran, bukan sekadar halaman promosi. Keunggulannya gabungan tiga hal: web app modern, bisa diintegrasikan AI, dan dibangun dengan kesadaran keamanan sejak awal.",
    introEn:
      "Sigit Adi Irianto builds web apps and MVPs with Next.js and TypeScript for SMEs and institutions that need a real system, not just a promo page. The edge is the combination: modern web apps, AI integration when useful, and security awareness from day one.",
    topicsHeadingId: "Layanan yang Dikerjakan",
    topicsHeadingEn: "Services Offered",
    topics: [
      { titleId: "Web App & MVP Cepat", titleEn: "Fast Web Apps & MVPs", descId: "Versi pertama yang bisa dipakai dan diuji ke pengguna nyata, dengan fondasi yang siap dikembangkan.", descEn: "A first version you can use and test with real users, on a foundation ready to grow." },
      { titleId: "Pengembangan SaaS Kustom", titleEn: "Custom SaaS Development", descId: "Sistem berlangganan dan dashboard operasional sesuai proses bisnis Anda, bukan template generik.", descEn: "Subscription systems and operational dashboards shaped to your business process, not generic templates." },
      { titleId: "Web App + Integrasi AI", titleEn: "Web Apps + AI Integration", descId: "Fitur AI di dalam aplikasi: asisten, pencarian cerdas, dan otomasi — dengan validasi hasil.", descEn: "AI features inside the app: assistants, smart search, and automation — with output validation." },
      { titleId: "Perbaikan Performa, SEO & Keamanan", titleEn: "Performance, SEO & Security Fixes", descId: "Merapikan web yang sudah ada: kecepatan, keterbacaan mesin pencari, dan celah keamanan umum.", descEn: "Fixing existing websites: speed, search-engine readability, and common security holes." },
    ],
    proofHeadingId: "Rekam Jejak Terverifikasi",
    proofHeadingEn: "Verified Track Record",
    proof: [
      { titleId: "sigitadi.id — SIGIT-OS Workstation", titleEn: "sigitadi.id — SIGIT-OS Workstation", issuer: "Next.js, React, TypeScript", detailId: "Portofolio interaktif dengan CMS/admin sendiri", detailEn: "Interactive portfolio with its own CMS/admin" },
      { titleId: "Proyek Glosarium AI, SmartCV, Sentinel SOC", titleEn: "AI Glossary, SmartCV, Sentinel SOC Projects", issuer: "sigitadi.id/proyek", detailId: "Contoh web app yang sudah terbit dan bisa dicoba", detailEn: "Published web apps you can try" },
      { titleId: "Agency Hub Studio", titleEn: "Agency Hub Studio", issuer: "agency.sigitadi.id", detailId: "Portal proyek & permintaan klien", detailEn: "Project and client-request portal" },
    ],
    proofLinkHref: "/proyek",
    proofLinkId: "Lihat Proyek",
    proofLinkEn: "See Projects",
    formatId: "Pengerjaan remote dengan pratinjau berkala yang bisa Anda coba; onsite Jakarta/Tangerang untuk diskusi bila perlu.",
    formatEn: "Remote delivery with regular previews you can try; onsite in Jakarta/Tangerang for discussions if needed.",
    audienceId: "UMKM dan institusi yang butuh sistem kerja digital yang aman dan bisa tumbuh — bukan perang harga website termurah.",
    audienceEn: "SMEs and institutions needing a secure digital work system that can grow — not the cheapest-website price war.",
    faq: [
      { questionId: "Berapa lama membuat MVP?", answerId: "Tergantung ruang lingkup; MVP yang fokus biasanya lebih cepat daripada sistem lengkap. Di awal kita sepakati fitur inti yang paling penting dulu.", questionEn: "How long does an MVP take?", answerEn: "It depends on scope; a focused MVP is faster than a complete system. We agree the core features first." },
      { questionId: "Apakah bisa dilanjutkan/dikembangkan setelah MVP?", answerId: "Bisa. Fondasinya dibuat siap dikembangkan, dan Anda menerima penjelasan struktur sistemnya saat serah terima.", questionEn: "Can it be extended after the MVP?", answerEn: "Yes. The foundation is built to grow, and you receive an explanation of the system structure at handover." },
      costFaq("fitur inti, integrasi yang dibutuhkan, dan target waktu", "core features, integrations needed, and target timeline"),
      contactFaq("ide web app Anda dan siapa penggunanya", "your web app idea and who will use it"),
    ],
    ctaHeadingId: "Mulai Proyek Web App",
    ctaHeadingEn: "Start a Web App Project",
    serviceName: "Pembuatan Web App & MVP Next.js",
    serviceType: "Pembuatan web app dan MVP Next.js/TypeScript, SaaS kustom, integrasi AI",
    jobTitle: "AI Trainer & LLM Evaluator, SOC Analyst",
    llmsLine: "Pembuatan web app & MVP Next.js/TypeScript untuk UMKM dan institusi, dengan integrasi AI dan keamanan sejak awal.",
  },
];

export function getLandingPage(slug: string): LandingPage {
  const page = LANDING_PAGES.find((p) => p.slug === slug);
  if (!page) throw new Error(`Landing page tidak dikenal: ${slug}`);
  return page;
}

/** Tautan silang antar halaman layanan (termasuk /narasumber). */
export const SERVICE_LINKS: Array<{ href: string; labelId: string; labelEn: string }> = [
  { href: "/narasumber", labelId: "Narasumber AI & Cybersecurity", labelEn: "AI & Cybersecurity Speaker" },
  ...LANDING_PAGES.map((p) => ({
    href: p.path,
    labelId: p.serviceName,
    labelEn: p.h1En.replace(/ in Indonesia$/, "").replace(/ Bahasa Indonesia$/, ""),
  })),
];
