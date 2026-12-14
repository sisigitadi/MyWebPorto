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
export interface LandingRelated { href: string; labelId: string; labelEn: string; descId: string; descEn: string }
export interface LandingStep { titleId: string; titleEn: string; descId: string; descEn: string }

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
  /** Paragraf jawaban langsung (quotable AI search): siapa, bisa apa, bukti, di mana. */
  answerId?: string;
  answerEn?: string;
  process?: LandingStep[];
  related?: LandingRelated[];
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


/** Jawaban langsung, proses, dan tautan terkait per halaman (SEO/GEO). */
const LANDING_EXTRAS: Record<string, Pick<LandingPage, "answerId" | "answerEn" | "process" | "related">> = {
  "audit-keamanan-website": {
    answerId: "Sigit Adi Irianto adalah SOC Analyst dan konsultan Wazuh SIEM di Jakarta/Tangerang yang melayani audit keamanan website, hardening server Linux, dan implementasi monitoring Wazuh untuk perusahaan dan institusi di Indonesia, onsite maupun remote. Bukti pengalamannya: SOC Analyst di PT. Prospera Consulting Engineers (2025), koordinator penanganan insiden siber di Kementerian Dalam Negeri (2024), dan sertifikat SOC Analyst dari Cyber Academy Indonesia.",
    answerEn: "Sigit Adi Irianto is a SOC Analyst and Wazuh SIEM consultant in Jakarta/Tangerang providing website security audits, Linux server hardening, and Wazuh monitoring implementation for companies and institutions in Indonesia, onsite or remote. Proof: SOC Analyst at PT. Prospera Consulting Engineers (2025), cyber incident handling coordinator at the Ministry of Home Affairs (2024), and a SOC Analyst certificate from Cyber Academy Indonesia.",
    process: [
      { titleId: "1. Pemetaan aset & risiko", titleEn: "1. Asset & risk mapping", descId: "Menentukan website/server yang diaudit, data yang dilindungi, dan ancaman yang paling relevan.", descEn: "Defining the websites/servers in scope, the data to protect, and the most relevant threats." },
      { titleId: "2. Audit & laporan prioritas", titleEn: "2. Audit & prioritized report", descId: "Pemeriksaan celah dengan laporan tingkat risiko dan urutan perbaikan yang realistis untuk tim Anda.", descEn: "Weakness checks with a risk-rated report and a realistic fix order for your team." },
      { titleId: "3. Hardening & monitoring", titleEn: "3. Hardening & monitoring", descId: "Perbaikan konfigurasi dan, bila perlu, pemasangan Wazuh SIEM agar serangan berikutnya terdeteksi dini.", descEn: "Configuration fixes and, where needed, Wazuh SIEM setup so the next attack is detected early." },
    ],
    related: [
      { href: "/sertifikat", labelId: "Sertifikat SOC Analyst & kredensial", labelEn: "SOC Analyst certificate & credentials", descId: "Bukti sertifikasi keamanan yang tercatat resmi.", descEn: "Officially recorded security certifications." },
      { href: "/proyek/sentinel-soc", labelId: "Proyek Sentinel SOC", labelEn: "Sentinel SOC project", descId: "Dasbor monitoring keamanan siber yang pernah dibangun.", descEn: "A cybersecurity monitoring dashboard he built." },
      { href: "/artikel/linux-server-hardening-untuk-developer", labelId: "Artikel: Linux Server Hardening", labelEn: "Article: Linux Server Hardening", descId: "Checklist hardening server dari pengalaman praktik.", descEn: "A server-hardening checklist from hands-on practice." },
      { href: "/artikel/panduan-ssh-untuk-mengamankan-akses-server", labelId: "Artikel: Panduan SSH Aman", labelEn: "Article: Secure SSH Guide", descId: "Mengamankan akses server jarak jauh dengan SSH.", descEn: "Securing remote server access with SSH." },
    ],
  },
  "ai-trainer": {
    answerId: "Sigit Adi Irianto adalah AI Trainer & LLM Evaluator asal Indonesia yang sejak Juni 2024 mengevaluasi 1.000+ pasangan prompt-respons untuk platform evaluasi AI, menilai faktualitas, kepatuhan instruksi, keamanan, dan kewajaran bahasa Indonesia. Ia juga narasumber bimtek Mastering AI Tools and Prompt Engineering (PLATINDO, 2025) dan pembuat PromptMatrix 2.0, platform benchmarking prompt multi-LLM.",
    answerEn: "Sigit Adi Irianto is an Indonesian AI Trainer & LLM Evaluator who since June 2024 has evaluated 1,000+ prompt-response pairs for AI evaluation platforms, judging factuality, instruction-following, safety, and natural Indonesian. He is also a Mastering AI Tools and Prompt Engineering technical-guidance speaker (PLATINDO, 2025) and builder of PromptMatrix 2.0, a multi-LLM prompt benchmarking platform.",
    process: [
      { titleId: "1. Tentukan yang dinilai", titleEn: "1. Define what is judged", descId: "Faktualitas, instruksi, keamanan, atau nuansa bahasa — rubriknya disepakati di awal.", descEn: "Factuality, instructions, safety, or language nuance — the rubric is agreed upfront." },
      { titleId: "2. Evaluasi & pengujian prompt", titleEn: "2. Evaluation & prompt testing", descId: "Jawaban model dinilai dan prompt diuji dengan skenario nyata, termasuk perbandingan antar-model.", descEn: "Model answers are judged and prompts tested with real scenarios, including cross-model comparison." },
      { titleId: "3. Rekomendasi perbaikan", titleEn: "3. Improvement recommendations", descId: "Hasil dirangkum jadi pola kesalahan dan langkah perbaikan yang bisa langsung dikerjakan tim.", descEn: "Results are summarized into error patterns and fixes your team can act on directly." },
    ],
    related: [
      { href: "/proyek/promptmatrix-2-0", labelId: "Proyek PromptMatrix 2.0", labelEn: "PromptMatrix 2.0 project", descId: "Benchmarking prompt dengan perbandingan multi-LLM paralel.", descEn: "Prompt benchmarking with parallel multi-LLM comparison." },
      { href: "/narasumber", labelId: "Narasumber AI & Cybersecurity", labelEn: "AI & Cybersecurity speaker", descId: "Training AI tools dan prompt engineering untuk tim.", descEn: "AI tools and prompt engineering training for teams." },
      { href: "/artikel/integrasi-ai-generatif-aman-untuk-aplikasi-bisnis", labelId: "Artikel: Integrasi AI Generatif yang Aman", labelEn: "Article: Safe Generative AI Integration", descId: "Prompt injection, data sensitif, dan validasi hasil AI.", descEn: "Prompt injection, sensitive data, and AI output validation." },
      { href: "/sertifikat", labelId: "Sertifikat AI & kredensial", labelEn: "AI certificates & credentials", descId: "Sertifikat AI dari Microsoft, Hacktiv8, dan Coding Studio.", descEn: "AI certificates from Microsoft, Hacktiv8, and Coding Studio." },
    ],
  },
  "integrasi-ai": {
    answerId: "Sigit Adi Irianto menyediakan jasa integrasi AI untuk UMKM dan institusi di Indonesia: bot otomasi, sistem WhatsApp untuk bisnis, dan workflow LLM yang terhubung ke data perusahaan, dirancang dengan keamanan data dan serah-terima ke admin manusia. Latar belakangnya AI Trainer & LLM Evaluator sejak 2024 plus cybersecurity, jadi integrasinya tidak asal jalan.",
    answerEn: "Sigit Adi Irianto provides AI integration services for SMEs and institutions in Indonesia: automation bots, WhatsApp systems for business, and LLM workflows connected to company data, designed with data safety and human handover. His background as an AI Trainer & LLM Evaluator since 2024 plus cybersecurity means integrations are built properly, not just made to run.",
    process: [
      { titleId: "1. Petakan prosesnya", titleEn: "1. Map the process", descId: "Proses mana yang berulang dan layak dibantu AI, data apa yang boleh diakses bot.", descEn: "Which repetitive process AI should help with, and what data the bot may access." },
      { titleId: "2. Bangun & uji terbatas", titleEn: "2. Build & pilot", descId: "Bot/workflow dibuat dan diuji dengan skenario nyata sebelum dipakai pelanggan.", descEn: "The bot/workflow is built and tested with real scenarios before customers use it." },
      { titleId: "3. Serah terima & pantau", titleEn: "3. Handover & monitor", descId: "Admin dilatih menangani eskalasi, dan kualitas jawaban bot dipantau berkala.", descEn: "Admins are trained on escalations, and bot answer quality is monitored regularly." },
    ],
    related: [
      { href: "/ai-trainer", labelId: "AI Trainer & LLM Evaluator", labelEn: "AI Trainer & LLM Evaluator", descId: "Kenapa kualitas jawaban AI-nya terjaga: dievaluasi dari sisi evaluator.", descEn: "Why AI answer quality holds up: judged from the evaluator side." },
      { href: "/artikel/integrasi-ai-generatif-aman-untuk-aplikasi-bisnis", labelId: "Artikel: Integrasi AI Generatif yang Aman", labelEn: "Article: Safe Generative AI Integration", descId: "Panduan keamanan integrasi AI untuk aplikasi bisnis.", descEn: "Security guidance for AI integration in business apps." },
      { href: "/proyek/glosarium-ai-ml-data", labelId: "Proyek Glosarium AI 1.410 Entri", labelEn: "AI Glossary project, 1,410 entries", descId: "Glosarium AI/ML/Data bahasa Indonesia yang ia bangun.", descEn: "The Indonesian AI/ML/Data glossary he built." },
      { href: "/pembuatan-web-app", labelId: "Pembuatan Web App & MVP", labelEn: "Web App & MVP development", descId: "Butuh aplikasinya sekalian? Web app Next.js dengan AI di dalamnya.", descEn: "Need the app too? Next.js web apps with AI inside." },
    ],
  },
  "pembuatan-web-app": {
    answerId: "Sigit Adi Irianto adalah developer web app Next.js dan TypeScript di Jakarta/Tangerang yang membangun MVP, SaaS kustom, dan sistem operasional untuk UMKM dan institusi di Indonesia, dengan integrasi AI dan keamanan sejak awal. Contoh karyanya yang bisa dicoba: sigitadi.id dengan CMS sendiri, Glosarium AI 1.410 entri, SmartCV, dan Sentinel SOC.",
    answerEn: "Sigit Adi Irianto is a Next.js and TypeScript web app developer in Jakarta/Tangerang building MVPs, custom SaaS, and operational systems for SMEs and institutions in Indonesia, with AI integration and security from day one. Work you can try: sigitadi.id with its own CMS, the 1,410-entry AI Glossary, SmartCV, and Sentinel SOC.",
    process: [
      { titleId: "1. Sepakati fitur inti", titleEn: "1. Agree the core features", descId: "MVP difokuskan ke fitur yang paling menentukan, bukan semua keinginan sekaligus.", descEn: "The MVP focuses on the features that matter most, not every wish at once." },
      { titleId: "2. Bangun dengan pratinjau", titleEn: "2. Build with previews", descId: "Anda mencoba versi berjalan secara berkala dan memberi masukan sebelum jauh.", descEn: "You try running versions regularly and give feedback before it goes too far." },
      { titleId: "3. Serah terima & kembangkan", titleEn: "3. Handover & grow", descId: "Struktur sistem dijelaskan saat serah terima; fondasinya siap dikembangkan bertahap.", descEn: "The system structure is explained at handover; the foundation is ready to grow in stages." },
    ],
    related: [
      { href: "/proyek", labelId: "Semua proyek web app", labelEn: "All web app projects", descId: "Glosarium AI, SmartCV, Sentinel SOC, dan lainnya.", descEn: "AI Glossary, SmartCV, Sentinel SOC, and more." },
      { href: "/integrasi-ai", labelId: "Integrasi AI & Bot Otomasi", labelEn: "AI Integration & Automation Bots", descId: "Tambahkan asisten AI dan otomasi ke aplikasi Anda.", descEn: "Add AI assistants and automation to your app." },
      { href: "/audit-keamanan-website", labelId: "Audit Keamanan Website", labelEn: "Website Security Audit", descId: "Sudah punya web? Periksa keamanannya sebelum insiden.", descEn: "Already have a website? Check its security before an incident." },
      { href: "/artikel/arsitektur-retro-os-nextjs-15", labelId: "Artikel: Arsitektur Retro OS Next.js", labelEn: "Article: Retro OS Next.js Architecture", descId: "Di balik layar membangun sigitadi.id dengan Next.js.", descEn: "Behind the scenes of building sigitadi.id with Next.js." },
    ],
  },
};

for (const page of LANDING_PAGES) {
  Object.assign(page, LANDING_EXTRAS[page.slug]);
}

/** FAQ tambahan per halaman: pertanyaan nyata pencari jasa. */
const LANDING_EXTRA_FAQ: Record<string, LandingFaq[]> = {
  "audit-keamanan-website": [
    { questionId: "Apakah audit mengganggu website yang sedang berjalan?", answerId: "Tidak. Pemeriksaan dirancang tidak mengganggu layanan; pengujian yang berisiko dibahas dan dijadwalkan dulu bersama Anda.", questionEn: "Will the audit disrupt our live website?", answerEn: "No. Checks are designed to avoid disrupting service; anything risky is discussed and scheduled with you first." },
    { questionId: "Kami belum punya tim SOC, apakah Wazuh tetap masuk akal?", answerId: "Masuk akal bila dirancang ramping: agen dan aturan deteksi seperlunya, alert yang sedikit tapi penting, dan playbook sederhana. Tujuannya terlihat saat ada serangan, bukan menambah beban.", questionEn: "We have no SOC team yet — does Wazuh still make sense?", answerEn: "Yes, if kept lean: only the agents and detection rules you need, few but important alerts, and simple playbooks. The goal is visibility during an attack, not extra burden." },
  ],
  "ai-trainer": [
    { questionId: "Apa bedanya AI trainer dengan prompt engineer biasa?", answerId: "AI trainer/LLM evaluator menilai kualitas jawaban model secara sistematis — faktualitas, instruksi, keamanan — sedangkan prompt engineer fokus menyusun prompt. Pengalaman evaluasi membuat prompt yang disusun teruji, bukan sekadar terasa bagus.", questionEn: "How is an AI trainer different from a prompt engineer?", answerEn: "An AI trainer/LLM evaluator systematically judges model answer quality — factuality, instructions, safety — while a prompt engineer focuses on writing prompts. Evaluation experience means prompts are tested, not just felt to be good." },
    { questionId: "Apakah bisa kerja sama remote dari luar Indonesia?", answerId: "Bisa. Kerja evaluasi dan pengujian prompt dilakukan remote; komunikasi via email dan dokumen bersama. Pelatihan tim bisa online via Zoom.", questionEn: "Can you collaborate remotely from outside Indonesia?", answerEn: "Yes. Evaluation and prompt testing are remote, via email and shared documents. Team training can run online via Zoom." },
  ],
  "integrasi-ai": [
    { questionId: "Proses apa yang paling cocok dibantu AI duluan?", answerId: "Yang berulang dan polanya jelas: menjawab pertanyaan pelanggan yang sama, merangkum, mengklasifikasi, dan memindahkan data antar-sistem. Mulai dari satu proses, buktikan hasilnya, baru perluas.", questionEn: "Which process should AI help with first?", answerEn: "Repetitive, well-patterned work: answering the same customer questions, summarizing, classifying, and moving data between systems. Start with one process, prove it, then expand." },
    { questionId: "Apakah harus ganti sistem yang sudah ada?", answerId: "Umumnya tidak. Integrasi AI menempel ke proses dan kanal yang sudah jalan, termasuk WhatsApp bisnis yang sudah dipakai pelanggan Anda.", questionEn: "Do we have to replace our existing systems?", answerEn: "Usually not. AI integration attaches to processes and channels already running, including the business WhatsApp your customers already use." },
  ],
  "pembuatan-web-app": [
    { questionId: "Kenapa Next.js, bukan WordPress?", answerId: "Untuk sistem kerja dan aplikasi interaktif, Next.js memberi kecepatan, keamanan, dan ruang tumbuh yang lebih baik. Untuk sekadar halaman promosi sederhana, itu akan dikatakan terus terang di awal.", questionEn: "Why Next.js instead of WordPress?", answerEn: "For work systems and interactive apps, Next.js gives better speed, security, and room to grow. For a simple promo page, that will be said honestly upfront." },
    { questionId: "Apakah web app-nya bisa sekalian ada fitur AI?", answerId: "Bisa — asisten, pencarian cerdas, atau otomasi di dalam aplikasi, dengan validasi hasil AI dan batasan data yang jelas.", questionEn: "Can the web app include AI features?", answerEn: "Yes — assistants, smart search, or automation inside the app, with AI output validation and clear data limits." },
  ],
};

for (const page of LANDING_PAGES) {
  page.faq = [...page.faq.slice(0, 2), ...(LANDING_EXTRA_FAQ[page.slug] ?? []), ...page.faq.slice(2)];
}

/**
 * Layanan terkait untuk CTA di akhir artikel, berdasarkan slug/tag.
 * Mengembalikan null bila artikel tidak nyambung ke layanan mana pun.
 */
export function serviceForArticle(slug: string, tags: string[] = []): { href: string; labelId: string; labelEn: string } | null {
  const hay = `${slug} ${tags.join(" ")}`.toLowerCase();
  if (/(ssh|hardening|malware|serangan-siber|cybersecurity|keamanan|security|wazuh|siem|soc)/.test(hay)) {
    return { href: "/audit-keamanan-website", labelId: "Jasa Audit Keamanan Website & Konsultan Wazuh SIEM", labelEn: "Website Security Audit & Wazuh SIEM Consulting" };
  }
  if (/(prompt|llm|evaluasi|ai-trainer)/.test(hay)) {
    return { href: "/ai-trainer", labelId: "AI Trainer & LLM Evaluator Indonesia", labelEn: "Indonesian AI Trainer & LLM Evaluator" };
  }
  if (/(gemini|chatgpt|integrasi-ai|generatif|bot|otomasi)/.test(hay)) {
    return { href: "/integrasi-ai", labelId: "Jasa Integrasi AI & Bot Otomasi untuk Bisnis", labelEn: "AI Integration & Automation Bot Services" };
  }
  if (/(nextjs|retro-os|web-app|saas|portofolio)/.test(hay)) {
    return { href: "/pembuatan-web-app", labelId: "Jasa Pembuatan Web App & MVP Next.js", labelEn: "Next.js Web App & MVP Development" };
  }
  return null;
}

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
