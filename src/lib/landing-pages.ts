/**
 * Halaman layanan keyword (selain /narasumber): audit keamanan website,
 * AI trainer, integrasi AI, pembuatan aplikasi web, pembuatan website,
 * konsultan Wazuh SIEM,
 * pelatihan prompt engineering, chatbot WhatsApp AI, keamanan siber UMKM,
 * otomasi workflow AI, jasa evaluasi LLM.
 *
 * Fakta terverifikasi dari profil & sertifikat publik Sigit Adi Irianto.
 * Jangan menambah klaim, harga, atau testimoni tanpa bukti.
 * Kontak hanya email + Agency Hub — tanpa nomor WhatsApp/telepon.
 */

import { SERVICE_SUMMARIES, type ServiceSummary } from "@/lib/service-summary";

export const LANDING_CONTACT_EMAIL = "x@sigitadi.id";
export const LANDING_AGENCY_URL = "https://agency.sigitadi.id/";

/** Tautan undangan/penawaran: Agency Hub dengan paket layanan terpilih otomatis. */
export function agencyUrlForService(slug: string): string {
  return `${LANDING_AGENCY_URL}?layanan=${encodeURIComponent(slug)}`;
}

/** Label CTA undangan yang natural per layanan (satu CTA utama per halaman). */
export function inviteLabelForService(slug: string, isEn: boolean): string {
  if (slug === "narasumber") return isEn ? "Invite as Speaker" : "Undang sebagai Narasumber";
  if (slug === "pelatihan-prompt-engineering") return isEn ? "Book Prompt Engineering Training" : "Undang Pelatihan Prompt Engineering";
  if (slug === "konsultan-wazuh-siem") return isEn ? "Request a Wazuh SIEM Quote" : "Minta Penawaran Konsultan Wazuh SIEM";
  if (slug === "audit-keamanan-website") return isEn ? "Request a Security Audit Quote" : "Minta Penawaran Audit Keamanan";
  if (slug === "jasa-evaluasi-llm") return isEn ? "Request an LLM Evaluation Quote" : "Minta Penawaran Evaluasi LLM";
  if (slug === "integrasi-ai") return isEn ? "Request an AI Integration Quote" : "Minta Penawaran Integrasi AI";
  if (slug === "pembuatan-web-app") return isEn ? "Request a Web Application Quote" : "Minta Penawaran Aplikasi Web";
  if (slug === "pembuatan-website") return isEn ? "Request a Website Quote" : "Minta Penawaran Website";
  if (slug === "otomasi-workflow-ai") return isEn ? "Request an AI Automation Quote" : "Minta Penawaran Otomasi AI";
  if (slug === "chatbot-whatsapp-ai") return isEn ? "Request a WhatsApp Chatbot Quote" : "Minta Penawaran Chatbot WhatsApp";
  if (slug === "keamanan-siber-umkm") return isEn ? "Request an SME Security Quote" : "Minta Penawaran Keamanan UMKM";
  if (slug === "ai-trainer") return isEn ? "Hire an AI Trainer" : "Undang AI Trainer";
  return isEn ? "Request a Quote" : "Minta Penawaran";
}

export interface LandingTopic { titleId: string; titleEn: string; descId: string; descEn: string }
export interface LandingProof { titleId: string; titleEn: string; issuer: string; detailId: string; detailEn: string }
export interface LandingFaq { questionId: string; answerId: string; questionEn: string; answerEn: string }
export interface LandingRelated { href: string; labelId: string; labelEn: string; descId: string; descEn: string }
/** Tautan kontekstual di dalam isi halaman (bukan kartu terkait/CTA). */
export interface LandingContextualLink {
  href: string;
  beforeId: string; anchorId: string; afterId: string;
  beforeEn: string; anchorEn: string; afterEn: string;
}
export interface LandingStep { titleId: string; titleEn: string; descId: string; descEn: string }

export interface LandingPage {
  slug: string;
  /** Slug preselect Agency Hub bila beda dari slug halaman (taksonomi Agency). */
  agencySlug?: string;
  path: string;
  metaTitle: string;
  metaTitleEn: string;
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
  serviceNameEn: string;
  serviceType: string;
  jobTitle: string;
  llmsLine: string;
  process?: LandingStep[];
  /** Kotak ringkasan di bawah intro (dari service-summary.ts). */
  summary?: ServiceSummary;
  related?: LandingRelated[];
  contextualLink?: LandingContextualLink;
  /** Tautan kontekstual badan tambahan (audit halaman prioritas 28 Des 2026). */
  contextualLinks?: LandingContextualLink[];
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
    metaTitle: "Jasa Audit Keamanan Website & Hardening Server",
    metaTitleEn: "Website Security Audit & Server Hardening Services",
    metaDescription:
      "Audit keamanan website dan hardening server oleh Sigit Adi Irianto, SOC Analyst berpengalaman di kementerian dan swasta. Jakarta, Tangerang, dan remote Indonesia.",
    keywords: ["jasa audit keamanan website", "audit keamanan web", "hardening server Linux", "SOC analyst freelance", "pentest website Indonesia"],
    ogTitle: "Audit Keamanan Website & Hardening Server",
    ogSubtitle: "Audit keamanan web dan hardening server dari pengalaman SOC Analyst — Jakarta/Tangerang & remote.",
    ogBadge: "SIGITOS // AUDIT KEAMANAN",
    eyebrowId: "Cybersecurity // Audit Keamanan",
    eyebrowEn: "Cybersecurity // Security Audit",
    h1Id: "Jasa Audit Keamanan Website & Hardening Server di Indonesia",
    h1En: "Website Security Audit & Server Hardening in Indonesia",
    introId:
      "Kebanyakan celah website baru ketahuan setelah ada yang masuk. Saya memeriksa keamanan website, mengeraskan (hardening) server Linux, dan memasang monitoring Wazuh SIEM untuk perusahaan dan institusi di Indonesia, onsite Jakarta/Tangerang atau remote — laporannya berupa urutan perbaikan yang bisa dikerjakan tim, bukan daftar celah mentah.",
    introEn:
      "Most website holes are only found after someone has already got in. I audit website security, harden Linux servers, and set up Wazuh SIEM monitoring for companies and institutions in Indonesia, onsite in Jakarta/Tangerang or remote — the report reads as a fix order a team can work through, not a raw list of holes.",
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
      { titleId: "Sertifikat SOC Analyst — Cyber Academy Indonesia", titleEn: "SOC Analyst Certificate — Cyber Academy Indonesia", issuer: "Cyber Academy Indonesia", detailId: "Des 2024 · ID kredensial CSOC01112244312, dapat diverifikasi resmi", detailEn: "Dec 2024 · credential ID CSOC01112244312, officially verifiable" },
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
    serviceName: "Audit Keamanan Website & Hardening Server",
    serviceNameEn: "Website Security Audit & Server Hardening",
    serviceType: "Audit keamanan website dan hardening server",
    jobTitle: "SOC Analyst, AI Trainer & LLM Evaluator",
    llmsLine: "Audit keamanan website dan hardening server; bukti: SOC Analyst Prospera dan koordinator incident handling Kemendagri.",
  },
  {
    slug: "ai-trainer",
    path: "/ai-trainer",
    metaTitle: "AI Trainer & LLM Evaluator Indonesia",
    metaTitleEn: "AI Trainer & LLM Evaluator in Indonesia",
    metaDescription:
      "Sigit Adi Irianto, AI Trainer & LLM Evaluator sejak Juni 2024: evaluasi LLM bahasa Indonesia dan pasangan prompt-respons, prompt engineering, dan pelatihan AI tools.",
    keywords: ["AI trainer Indonesia", "LLM evaluator Indonesia", "jasa evaluasi LLM bahasa Indonesia", "prompt engineering", "Indonesian LLM evaluator", "RLHF evaluator"],
    ogTitle: "AI Trainer & LLM Evaluator",
    ogSubtitle: "Evaluasi LLM bahasa Indonesia dan prompt engineering — menilai pasangan prompt-respons sejak Juni 2024.",
    ogBadge: "SIGITOS // AI TRAINER",
    eyebrowId: "Artificial Intelligence // Evaluasi LLM",
    eyebrowEn: "Artificial Intelligence // LLM Evaluation",
    h1Id: "AI Trainer & LLM Evaluator Bahasa Indonesia",
    h1En: "Indonesian AI Trainer & LLM Evaluator",
    introId:
      "Sejak Juni 2024 pekerjaan harian saya menilai jawaban AI untuk platform evaluasi: faktualitas, kepatuhan instruksi, keamanan, dan kewajaran bahasa Indonesianya. Tim yang membangun atau memakai LLM berbahasa Indonesia biasanya datang dengan masalah yang sama — jawabannya lancar, tapi kadang salah dengan percaya diri.",
    introEn:
      "Since June 2024 my day job has been judging AI answers for evaluation platforms: factuality, instruction-following, safety, and natural Indonesian. Teams building or using Indonesian-language LLMs tend to arrive with the same problem — the answers read fluently, but are sometimes confidently wrong.",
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
      { titleId: "AI Trainer & LLM Evaluator — Freelance", titleEn: "AI Trainer & LLM Evaluator — Freelance", issuer: "Multiple AI Evaluation Platforms", detailId: "Jun 2024–sekarang · menilai pasangan prompt-respons untuk platform evaluasi", detailEn: "Jun 2024–present · judging prompt-response pairs for evaluation platforms" },
      { titleId: "Narasumber Bimtek Mastering AI Tools and Prompt Engineering", titleEn: "Speaker, Mastering AI Tools and Prompt Engineering Guidance", issuer: "PLATINDO Pusat Pelatihan", detailId: "Zoom · 26–27 November 2025 · No. 11.127/ZOOM/PLATINDO/XI/2025", detailEn: "Zoom · 26–27 November 2025 · No. 11.127/ZOOM/PLATINDO/XI/2025" },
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
    serviceNameEn: "AI Trainer & LLM Evaluator",
    serviceType: "Evaluasi LLM bahasa Indonesia, prompt engineering, pelatihan AI tools",
    jobTitle: "AI Trainer & LLM Evaluator, SOC Analyst",
    llmsLine: "AI Trainer & LLM Evaluator sejak Jun 2024, menilai pasangan prompt-respons; evaluasi LLM bahasa Indonesia dan prompt engineering.",
  },
  {
    slug: "integrasi-ai",
    path: "/integrasi-ai",
    metaTitle: "Jasa Integrasi AI & Bot Otomasi untuk Bisnis",
    metaTitleEn: "AI Integration & Automation Bot Services for Business",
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
      "AI yang cuma jadi demo biasanya mati di bulan kedua. Saya menghubungkan AI ke proses yang memang jalan tiap hari — menjawab pelanggan, merapikan alur kerja, mengotomasi tugas berulang, termasuk sistem WhatsApp untuk bisnis — untuk UMKM dan institusi di Indonesia, dengan batas data yang jelas dan serah-terima ke admin manusia.",
    introEn:
      "AI that only works as a demo usually dies in month two. I connect AI to processes that already run every day — answering customers, tidying workflows, automating repetitive tasks, including business WhatsApp systems — for SMEs and institutions in Indonesia, with clear data limits and handover to a human admin.",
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
    serviceNameEn: "AI Integration & Business Automation Bots",
    serviceType: "Integrasi AI, bot otomasi, sistem WhatsApp untuk bisnis, workflow LLM",
    jobTitle: "AI Trainer & LLM Evaluator, SOC Analyst",
    llmsLine: "Integrasi AI, bot otomasi, dan sistem WhatsApp untuk bisnis dengan perhatian keamanan data.",
  },
  {
    slug: "pembuatan-web-app",
    agencySlug: "pembuatan-aplikasi-web",
    path: "/pembuatan-web-app",
    metaTitle: "Jasa Pembuatan Aplikasi Web",
    metaTitleEn: "Web Application Development Services",
    metaDescription:
      "Jasa pembuatan aplikasi web oleh Sigit Adi Irianto, teknologi disesuaikan kebutuhan proyek: sistem login, peran pengguna, data, dashboard, dan laporan untuk UMKM dan institusi. Paket MVP, Standar, atau Lengkap.",
    keywords: ["jasa pembuatan aplikasi web", "pembuatan aplikasi web Indonesia", "aplikasi web dashboard", "sistem dashboard bisnis", "pengembangan SaaS kustom", "aplikasi web untuk UMKM"],
    ogTitle: "Pembuatan Aplikasi Web",
    ogSubtitle: "Aplikasi web: login, data, dashboard, laporan — teknologi disesuaikan kebutuhan, dengan AI dan keamanan sejak awal.",
    ogBadge: "SIGITOS // APLIKASI WEB",
    eyebrowId: "Website & Aplikasi // Aplikasi Web",
    eyebrowEn: "Website & Applications // Web Application",
    h1Id: "Jasa Pembuatan Aplikasi Web di Indonesia",
    h1En: "Web Application Development in Indonesia",
    introId:
      "Kalau kebutuhannya login, peran pengguna, data yang diolah, dashboard, dan laporan, itu aplikasi web — bukan website. Saya membangunnya untuk UMKM dan institusi di Jakarta/Tangerang maupun remote se-Indonesia, dengan ukuran paket MVP, Standar, atau Lengkap, dan keamanan dipikirkan sejak awal, bukan ditempel di akhir.",
    introEn:
      "If the need is login, user roles, processed data, dashboards, and reports, that is a web application — not a website. I build them for SMEs and institutions in Jakarta/Tangerang and remotely across Indonesia, in MVP, Standard, or Complete scope, with security considered from the start, not bolted on at the end.",
    topicsHeadingId: "Layanan yang Dikerjakan",
    topicsHeadingEn: "Services Offered",
    topics: [
      { titleId: "Sistem Login, Peran & Data", titleEn: "Login, Roles & Data Systems", descId: "Pengguna masuk dengan akun dan peran masing-masing; data tersimpan rapi dan hanya terlihat oleh yang berhak.", descEn: "Users sign in with their own accounts and roles; data stays tidy and visible only to those entitled." },
      { titleId: "Paket MVP, Standar, Lengkap", titleEn: "MVP, Standard, Complete Packages", descId: "Mulai dari Paket MVP yang ramping untuk menguji ide, naik ke Standar, atau langsung Lengkap — ukuran ruang lingkupnya, bukan jenis layanan berbeda.", descEn: "Start with a lean MVP package to test the idea, step up to Standard, or go Complete — a scope size, not a different service." },
      { titleId: "Pengembangan SaaS Kustom", titleEn: "Custom SaaS Development", descId: "Sistem berlangganan dan dashboard operasional sesuai proses bisnis Anda, bukan template generik.", descEn: "Subscription systems and operational dashboards shaped to your business process, not generic templates." },
      { titleId: "Aplikasi Web + Integrasi AI", titleEn: "Web Applications + AI Integration", descId: "Fitur AI di dalam aplikasi: asisten, pencarian cerdas, dan otomasi — dengan validasi hasil.", descEn: "AI features inside the app: assistants, smart search, and automation — with output validation." },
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
    audienceId: "UMKM dan institusi yang prosesnya sudah jalan dan butuh sistem kerja digital yang aman dan bisa tumbuh. Kalau kebutuhan Anda tampil dan ditemukan orang, itu layanan pembuatan website.",
    audienceEn: "SMEs and institutions with running processes that need a secure digital work system that can grow. If you need to be seen and found, that is the website development service.",
    faq: [
      { questionId: "Apa bedanya aplikasi web dengan website?", answerId: "Website buat tampil dan ditemukan orang: halaman profil, landing page, toko online. Aplikasi web buat menjalankan proses: ada login, peran pengguna, data, dashboard, dan laporan. Kalau ragu, ceritakan kebutuhan Anda, nanti diarahkan ke layanan yang tepat.", questionEn: "How is a web application different from a website?", answerEn: "A website is for being seen and found: profile pages, landing pages, online stores. A web application runs a process: login, user roles, data, dashboards, and reports. If unsure, describe your need and you will be pointed to the right service." },
      { questionId: "Paket MVP, Standar, dan Lengkap bedanya apa?", answerId: "Itu ukuran ruang lingkup aplikasi yang sama. Paket MVP versi pertama yang ramping untuk menguji ide ke pengguna nyata; Standar menambah fitur dan peran yang lebih lengkap; Lengkap sistem utuh dengan integrasi dan laporan menyeluruh. Fondasinya sama-sama siap dikembangkan.", questionEn: "What differs between the MVP, Standard, and Complete packages?", answerEn: "They are scope sizes of the same application. The MVP package is a lean first version to test the idea with real users; Standard adds fuller features and roles; Complete is the whole system with integrations and thorough reporting. All share a foundation ready to grow." },
      costFaq("fitur inti, integrasi yang dibutuhkan, dan target waktu", "core features, integrations needed, and target timeline"),
      contactFaq("proses yang mau dirapikan, siapa penggunanya, dan data apa yang diolah", "the process to streamline, who will use it, and what data it handles"),
    ],
    ctaHeadingId: "Mulai Proyek Aplikasi Web",
    ctaHeadingEn: "Start a Web Application Project",
    serviceName: "Pembuatan Aplikasi Web",
    serviceNameEn: "Web Application Development",
    serviceType: "Pembuatan aplikasi web, teknologi disesuaikan kebutuhan: login, peran pengguna, data, dashboard, laporan, SaaS kustom, integrasi AI; paket MVP, Standar, Lengkap",
    jobTitle: "AI Trainer & LLM Evaluator, SOC Analyst",
    llmsLine: "Pembuatan aplikasi web untuk UMKM dan institusi, teknologi disesuaikan kebutuhan proyek: login, peran, data, dashboard, laporan; paket MVP/Standar/Lengkap, integrasi AI dan keamanan sejak awal.",
  },
  {
    slug: "pembuatan-website",
    agencySlug: "pembuatan-website",
    path: "/pembuatan-website",
    metaTitle: "Jasa Pembuatan Website untuk UMKM & Bisnis",
    metaTitleEn: "Website Development Services for Small Businesses",
    metaDescription:
      "Pembuatan website profil perusahaan, landing page, portofolio, dan toko online oleh Sigit Adi Irianto: halaman rapi, konten bisa dikelola sendiri lewat CMS, cepat dan aman. Jakarta, Tangerang, remote Indonesia.",
    keywords: ["jasa pembuatan website", "pembuatan website UMKM", "website profil perusahaan", "jasa landing page", "toko online", "website portofolio"],
    ogTitle: "Pembuatan Website untuk UMKM & Bisnis",
    ogSubtitle: "Website profil, landing page, portofolio, dan toko online yang rapi, cepat, dan mudah dikelola sendiri.",
    ogBadge: "SIGITOS // WEBSITE",
    eyebrowId: "Website & Aplikasi // Pembuatan Website",
    eyebrowEn: "Website & Applications // Website Development",
    h1Id: "Jasa Pembuatan Website untuk UMKM & Bisnis di Indonesia",
    h1En: "Website Development for SMEs & Businesses in Indonesia",
    introId:
      "Website itu etalase: profil perusahaan, landing page, portofolio, sampai toko online yang membuat orang percaya lalu menghubungi. Saya membuat website untuk UMKM, profesional, dan organisasi di Indonesia dengan CMS yang bisa dikelola sendiri tanpa paham teknis, cepat, dan rapi dibuka di HP.",
    introEn:
      "A website is a storefront: company profile, landing page, portfolio, through to an online store that makes people trust you and reach out. I build websites for SMEs, professionals, and organizations in Indonesia with a CMS you can manage without technical skills — fast, and tidy on phones.",
    topicsHeadingId: "Jenis Website yang Dikerjakan",
    topicsHeadingEn: "Website Types Offered",
    topics: [
      { titleId: "Website Profil Perusahaan", titleEn: "Company Profile Websites", descId: "Halaman tentang, layanan, dan kontak yang membuat calon klien percaya sebelum menghubungi Anda.", descEn: "About, services, and contact pages that build trust before prospects reach out." },
      { titleId: "Landing Page", titleEn: "Landing Pages", descId: "Satu halaman fokus untuk promosi, acara, atau penawaran, dengan ajakan bertindak yang jelas.", descEn: "One focused page for a promotion, event, or offer, with a clear call to action." },
      { titleId: "Website Portofolio", titleEn: "Portfolio Websites", descId: "Galeri karya dan rekam jejak yang rapi untuk profesional dan kreator, mudah diperbarui sendiri.", descEn: "Tidy work galleries and track records for professionals and creators, easy to update yourself." },
      { titleId: "Toko Online & Katalog", titleEn: "Online Stores & Catalogs", descId: "Katalog produk dengan kategori dan halaman detail, terhubung ke kanal pemesanan yang Anda pakai.", descEn: "Product catalogs with categories and detail pages, connected to the ordering channels you use." },
      { titleId: "CMS Kelola Sendiri", titleEn: "Self-Managed CMS", descId: "Ubah teks, foto, dan halaman sendiri lewat panel admin, tanpa menunggu developer untuk hal kecil.", descEn: "Edit text, photos, and pages yourself through an admin panel, without waiting on a developer for small things." },
    ],
    proofHeadingId: "Rekam Jejak Terverifikasi",
    proofHeadingEn: "Verified Track Record",
    proof: [
      { titleId: "sigitadi.id — Website Portofolio Sendiri", titleEn: "sigitadi.id — His Own Portfolio Website", issuer: "Next.js, React, TypeScript", detailId: "Portofolio interaktif dengan CMS/admin sendiri, dipakai dan dirawat setiap hari", detailEn: "Interactive portfolio with its own CMS/admin, used and maintained daily" },
      { titleId: "Agency Hub Studio", titleEn: "Agency Hub Studio", issuer: "agency.sigitadi.id", detailId: "Portal proyek & permintaan klien tempat proyek website Anda dikelola transparan", detailEn: "Project and client-request portal where your website project is managed transparently" },
      { titleId: "Glosarium AI & Proyek Web Lainnya", titleEn: "AI Glossary & Other Web Projects", issuer: "sigitadi.id/proyek", detailId: "Contoh website konten yang sudah terbit dan bisa dibuka", detailEn: "Published content websites you can open" },
    ],
    proofLinkHref: "/proyek",
    proofLinkId: "Lihat Proyek",
    proofLinkEn: "See Projects",
    formatId: "Pengerjaan remote dengan pratinjau berkala yang bisa Anda buka di HP; onsite Jakarta/Tangerang untuk diskusi bila perlu.",
    formatEn: "Remote delivery with regular previews you can open on your phone; onsite in Jakarta/Tangerang for discussions if needed.",
    audienceId: "UMKM, profesional, dan organisasi yang butuh wajah digital yang meyakinkan dan mudah dikelola. Kalau butuh login, data, dan dashboard, itu layanan pembuatan aplikasi web.",
    audienceEn: "SMEs, professionals, and organizations needing a credible, easy-to-manage digital face. If you need login, data, and dashboards, that is the web application service.",
    faq: [
      { questionId: "Apa bedanya website dengan aplikasi web?", answerId: "Website buat tampil dan ditemukan orang: halaman profil, landing page, portofolio, toko online. Aplikasi web buat menjalankan proses: login, peran pengguna, data, dashboard, laporan. Kalau ragu, ceritakan kebutuhan Anda, nanti diarahkan ke layanan yang tepat.", questionEn: "How is a website different from a web application?", answerEn: "A website is for being seen and found: profile pages, landing pages, portfolios, online stores. A web application runs a process: login, user roles, data, dashboards, reports. If unsure, describe your need and you will be pointed to the right service." },
      { questionId: "Apakah saya bisa mengubah isi website sendiri?", answerId: "Bisa. Website dilengkapi CMS/panel admin untuk mengubah teks, foto, dan halaman. Saat serah terima Anda diajari cara pakainya.", questionEn: "Can I update the website content myself?", answerEn: "Yes. The website includes a CMS/admin panel for editing text, photos, and pages. You are shown how to use it at handover." },
      costFaq("jenis website, jumlah halaman, dan materi yang sudah ada", "website type, page count, and materials you already have"),
      contactFaq("jenis website yang dibutuhkan, halaman apa saja, dan tujuan pemasarannya", "the website type you need, which pages, and your marketing goal"),
    ],
    ctaHeadingId: "Mulai Proyek Website",
    ctaHeadingEn: "Start a Website Project",
    serviceName: "Pembuatan Website untuk UMKM & Bisnis",
    serviceNameEn: "Website Development for Small Businesses",
    serviceType: "Pembuatan website profil perusahaan, landing page, portofolio, toko online dan katalog dengan CMS kelola sendiri",
    jobTitle: "AI Trainer & LLM Evaluator, SOC Analyst",
    llmsLine: "Pembuatan website profil perusahaan, landing page, portofolio, dan toko online untuk UMKM dan bisnis, dengan CMS kelola sendiri, cepat dan aman.",
  },
  {
    slug: "konsultan-wazuh-siem",
    path: "/konsultan-wazuh-siem",
    metaTitle: "Konsultan Wazuh SIEM & Monitoring SOC Indonesia",
    metaTitleEn: "Wazuh SIEM Consultant & SOC Monitoring in Indonesia",
    metaDescription:
      "Konsultasi dan implementasi Wazuh SIEM oleh Sigit Adi Irianto: pemasangan agen, contoh dashboard monitoring SOC, aturan deteksi, triage alert, dan playbook incident response. Pengalaman SOC di kementerian dan swasta, Jakarta/Tangerang dan remote Indonesia.",
    keywords: ["konsultan Wazuh SIEM Indonesia", "jasa implementasi Wazuh", "monitoring SOC", "SIEM open source", "freelance SOC analyst Wazuh", "deteksi serangan server"],
    ogTitle: "Konsultan Wazuh SIEM & Monitoring SOC",
    ogSubtitle: "Implementasi Wazuh SIEM, aturan deteksi, dan playbook triage dari pengalaman SOC Analyst — Jakarta/Tangerang & remote.",
    ogBadge: "SIGITOS // WAZUH SIEM",
    eyebrowId: "Cybersecurity // SIEM & SOC",
    eyebrowEn: "Cybersecurity // SIEM & SOC",
    h1Id: "Konsultan Wazuh SIEM & Monitoring Keamanan SOC di Indonesia",
    h1En: "Wazuh SIEM Consultant & SOC Security Monitoring in Indonesia",
    introId:
      "Kebanyakan organisasi baru tahu servernya diserang setelah kejadian, karena log-nya memang tidak ada yang membaca. Saya pasang Wazuh — monitoring keamanan open source — dari agen di server sampai alur triage yang sanggup dijalankan tim kecil, bukan tim SOC 24 jam, onsite Jakarta/Tangerang atau remote.",
    introEn:
      "Most organizations learn their server was attacked only after the fact, because nobody reads the logs. I deploy Wazuh — open-source security monitoring — from server agents to a triage flow a small team can actually run, not a 24-hour SOC, onsite in Jakarta/Tangerang or remote.",
    topicsHeadingId: "Layanan yang Dikerjakan",
    topicsHeadingEn: "Services Offered",
    topics: [
      { titleId: "Implementasi Wazuh SIEM", titleEn: "Wazuh SIEM Implementation", descId: "Pemasangan manager dan agen, pengumpulan log server/aplikasi, dan dashboard monitoring yang siap dibaca tim. Contoh dashboard monitoring yang saya susun biasanya berisi panel alert per tingkat keparahan, agen yang offline, percobaan login gagal, perubahan file penting, dan daftar insiden yang belum ditutup — lima hal yang menentukan apakah hari ini aman atau ada yang harus dikejar.", descEn: "Manager and agent deployment, server/application log collection, and a monitoring dashboard your team can actually read. A monitoring dashboard I build typically shows alerts by severity, offline agents, failed logins, important file changes, and open incidents — the five things that tell you whether today is safe or something needs chasing." },
      { titleId: "Aturan Deteksi & Tuning Alert", titleEn: "Detection Rules & Alert Tuning", descId: "Aturan deteksi disesuaikan ancaman nyata Anda, lalu di-tuning agar alert yang muncul sedikit tapi penting — bukan banjir notifikasi.", descEn: "Detection rules matched to your real threats, tuned so alerts are few but important — not a notification flood." },
      { titleId: "Playbook Triage & Incident Response", titleEn: "Triage & Incident Response Playbooks", descId: "Langkah baku saat alert berbunyi: siapa memeriksa apa, kapan eskalasi, dan bagaimana mencatat insiden.", descEn: "Standard steps when an alert fires: who checks what, when to escalate, and how to record the incident." },
      { titleId: "Pendampingan SOC untuk Tim Kecil", titleEn: "SOC Support for Small Teams", descId: "Membantu tim IT yang merangkap keamanan agar monitoring jalan tanpa harus merekrut tim SOC penuh.", descEn: "Helping IT teams who also cover security keep monitoring running without hiring a full SOC team." },
    ],
    proofHeadingId: "Rekam Jejak Terverifikasi",
    proofHeadingEn: "Verified Track Record",
    proof: [
      { titleId: "Incident Handling Operational Coordinator — Kementerian Dalam Negeri RI", titleEn: "Incident Handling Operational Coordinator — Ministry of Home Affairs", issuer: "Kemendagri", detailId: "Okt–Des 2024 · triage alert Wazuh SIEM & FortiWeb WAF", detailEn: "Oct–Dec 2024 · Wazuh SIEM & FortiWeb WAF alert triage" },
      { titleId: "SOC Analyst — PT. Prospera Consulting Engineers", titleEn: "SOC Analyst — PT. Prospera Consulting Engineers", issuer: "Jakarta (Hybrid)", detailId: "Jan–Sep 2025 · playbook incident response & baseline Wazuh", detailEn: "Jan–Sep 2025 · incident response playbooks & Wazuh baseline" },
      { titleId: "Sertifikat Security Monitoring dengan Wazuh & SOC Analyst", titleEn: "Wazuh Security Monitoring & SOC Analyst Certificates", issuer: "Taalenta / Cyber Academy Indonesia", detailId: "Okt 2024 (Wazuh) & Des 2024 (SOC, CSOC01112244312) · tercatat di halaman sertifikat", detailEn: "2024 · listed on the certificates page" },
    ],
    proofLinkHref: "/sertifikat",
    proofLinkId: "Sertifikat & Kredensial",
    proofLinkEn: "Certificates & Credentials",
    formatId: "Implementasi dan pendampingan bisa remote untuk seluruh Indonesia; onsite tersedia untuk Jakarta dan Tangerang.",
    formatEn: "Implementation and support can be done remotely across Indonesia; onsite available in Jakarta and Tangerang.",
    audienceId: "Perusahaan dan institusi yang punya server/aplikasi penting tapi belum punya mata yang mengawasi log keamanannya.",
    audienceEn: "Companies and institutions with important servers/apps but no eyes watching their security logs yet.",
    faq: [
      { questionId: "Kenapa Wazuh, bukan SIEM komersial?", answerId: "Wazuh open source, jadi biaya lisensi nol dan kemampuannya cukup untuk kebanyakan organisasi: deteksi intrusi, monitoring integritas file, dan kepatuhan. Biaya Anda pindah ke implementasi dan tuning yang benar, bukan lisensi tahunan.", questionEn: "Why Wazuh instead of a commercial SIEM?", answerEn: "Wazuh is open source, so license cost is zero and its capabilities cover most organizations: intrusion detection, file-integrity monitoring, and compliance. Your budget goes to correct implementation and tuning, not annual licenses." },
      { questionId: "Contoh dashboard monitoring Wazuh isinya apa saja?", answerId: "Yang paling sering saya pakai: ringkasan alert 24 jam per tingkat keparahan, status agen tiap server (online atau putus), percobaan login gagal terbanyak, perubahan file konfigurasi penting, dan insiden yang belum ditutup beserta umurnya. Dashboard yang baik menjawab tiga pertanyaan dalam sepuluh detik: ada serangan atau tidak, server mana yang buta, dan apa yang harus dikerjakan duluan. Panel lain menyusul sesuai kebutuhan, bukan ditumpuk dari awal.", questionEn: "What does a Wazuh monitoring dashboard actually show?", answerEn: "The panels I use most: 24-hour alerts by severity, per-server agent status (online or disconnected), top failed-login sources, important configuration file changes, and open incidents with their age. A good dashboard answers three questions in ten seconds: is there an attack, which server is blind, and what must be done first. Other panels follow as needed, not piled up from day one." },
      { questionId: "Server apa saja yang bisa dimonitor?", answerId: "Umumnya Linux dan Windows, plus log aplikasi web. Di awal kita petakan aset mana yang paling penting dimonitor duluan, tidak harus semuanya sekaligus.", questionEn: "Which servers can be monitored?", answerEn: "Typically Linux and Windows, plus web application logs. We first map which assets matter most; not everything has to be monitored at once." },
      costFaq("jumlah server/agen, aturan deteksi yang dibutuhkan, dan kebutuhan pendampingan", "the number of servers/agents, detection rules needed, and support needs"),
      contactFaq("jumlah server yang mau dimonitor dan kondisi monitoring Anda sekarang", "how many servers to monitor and your current monitoring setup"),
    ],
    ctaHeadingId: "Mulai Monitoring Wazuh",
    ctaHeadingEn: "Start Wazuh Monitoring",
    serviceName: "Konsultan Wazuh SIEM & Monitoring SOC",
    serviceNameEn: "Wazuh SIEM Consulting & SOC Monitoring",
    serviceType: "Konsultasi dan implementasi Wazuh SIEM, aturan deteksi, playbook triage dan incident response",
    jobTitle: "SOC Analyst, AI Trainer & LLM Evaluator",
    llmsLine: "Konsultasi & implementasi Wazuh SIEM: agen, aturan deteksi, triage alert, playbook incident response; bukti: incident handling Kemendagri dan SOC Analyst Prospera.",
  },
  {
    slug: "pelatihan-prompt-engineering",
    path: "/pelatihan-prompt-engineering",
    metaTitle: "Pelatihan Prompt Engineering & AI Tools untuk Perusahaan",
    metaTitleEn: "Prompt Engineering & AI Tools Training for Teams",
    metaDescription:
      "Training prompt engineering dan AI tools untuk karyawan dan tim oleh Sigit Adi Irianto, narasumber bimtek resmi dan AI Trainer & LLM Evaluator sejak 2024. Onsite Jakarta/Tangerang dan online via Zoom.",
    keywords: ["pelatihan prompt engineering perusahaan", "training AI tools karyawan", "bimtek AI tools", "workshop prompt engineering", "trainer prompt engineering Indonesia", "pelatihan ChatGPT untuk perusahaan"],
    ogTitle: "Pelatihan Prompt Engineering & AI Tools",
    ogSubtitle: "Training prompt engineering praktis untuk tim — dari narasumber bimtek resmi dan evaluator LLM.",
    ogBadge: "SIGITOS // PROMPT TRAINING",
    eyebrowId: "Artificial Intelligence // Pelatihan Tim",
    eyebrowEn: "Artificial Intelligence // Team Training",
    h1Id: "Pelatihan Prompt Engineering & AI Tools untuk Perusahaan",
    h1En: "Prompt Engineering & AI Tools Training for Companies",
    introId:
      "Karyawan yang asal bertanya ke AI akan mendapat jawaban asal — itu hampir selalu titik mulainya. Saya melatih tim perusahaan, instansi, dan komunitas di Indonesia memakai prompt engineering dan AI tools secara praktis, onsite Jakarta/Tangerang atau online via Zoom: menyusun instruksi yang jelas, memeriksa kebenaran hasil, dan menjaga data perusahaan tetap aman.",
    introEn:
      "Employees who ask AI carelessly get careless answers — that is almost always where it starts. I train teams from companies, agencies, and communities in Indonesia in practical prompt engineering and AI tools, onsite in Jakarta/Tangerang or online via Zoom: writing clear instructions, verifying output, and keeping company data safe.",
    topicsHeadingId: "Materi Pelatihan",
    topicsHeadingEn: "Training Material",
    topics: [
      { titleId: "Dasar Prompt Engineering yang Praktis", titleEn: "Practical Prompt Engineering Basics", descId: "Struktur prompt yang jelas: peran, konteks, batasan, dan format hasil — langsung latihan dengan pekerjaan peserta sendiri.", descEn: "Clear prompt structure: role, context, constraints, and output format — practiced directly on participants' own work." },
      { titleId: "AI Tools untuk Kerja Harian", titleEn: "AI Tools for Daily Work", descId: "Memakai AI untuk menulis, merangkum, menganalisis, dan menyusun dokumen, dengan alur yang bisa diulang tim.", descEn: "Using AI to write, summarize, analyze, and draft documents, with workflows the team can repeat." },
      { titleId: "Memeriksa Kebenaran Hasil AI", titleEn: "Verifying AI Output", descId: "Cara mengenali halusinasi dan jawaban yang terdengar yakin tapi salah, belajar dari pengalaman evaluasi LLM.", descEn: "How to spot hallucinations and confident-but-wrong answers, drawn from LLM evaluation experience." },
      { titleId: "Keamanan Data Saat Memakai AI", titleEn: "Data Safety When Using AI", descId: "Data apa yang tidak boleh dimasukkan ke AI publik, dan kebiasaan aman untuk karyawan non-teknis.", descEn: "What data must never go into public AI tools, and safe habits for non-technical employees." },
    ],
    proofHeadingId: "Rekam Jejak Terverifikasi",
    proofHeadingEn: "Verified Track Record",
    proof: [
      { titleId: "Narasumber Bimtek Mastering AI Tools and Prompt Engineering", titleEn: "Speaker, Mastering AI Tools and Prompt Engineering Guidance", issuer: "PLATINDO Pusat Pelatihan", detailId: "Zoom · 26–27 November 2025 · sertifikat resmi", detailEn: "Zoom · 26–27 November 2025 · official certificate" },
      { titleId: "AI Trainer & LLM Evaluator — Freelance", titleEn: "AI Trainer & LLM Evaluator — Freelance", issuer: "Multiple AI Evaluation Platforms", detailId: "Jun 2024–sekarang · mengevaluasi pasangan prompt-respons", detailEn: "Jun 2024–present · evaluating prompt-response pairs" },
      { titleId: "Proyek PromptMatrix 2.0", titleEn: "PromptMatrix 2.0 Project", issuer: "sigitadi.id/proyek", detailId: "Platform benchmarking prompt multi-LLM untuk pengujian prompt", detailEn: "Multi-LLM prompt benchmarking platform for prompt testing" },
    ],
    proofLinkHref: "/sertifikat",
    proofLinkId: "Sertifikat Narasumber",
    proofLinkEn: "Speaker Certificates",
    formatId: "Pelatihan onsite untuk Jakarta dan Tangerang, atau online via Zoom untuk peserta di mana pun; materi disesuaikan bidang kerja peserta.",
    formatEn: "Onsite training in Jakarta and Tangerang, or online via Zoom for participants anywhere; material tailored to participants' field.",
    audienceId: "Perusahaan, instansi, dan komunitas yang ingin karyawannya memakai AI dengan benar — bukan sekadar ikut tren.",
    audienceEn: "Companies, agencies, and communities that want employees using AI properly — not just following the trend.",
    faq: [
      { questionId: "Pesertanya harus paham teknologi dulu?", answerId: "Tidak. Materi dirancang untuk karyawan umum; yang teknis disesuaikan levelnya. Latihannya memakai contoh pekerjaan peserta sendiri.", questionEn: "Do participants need a technical background?", answerEn: "No. Material is designed for general employees, with technical depth adjusted to the group. Exercises use participants' own work examples." },
      { questionId: "Apakah materi bisa disesuaikan industri kami?", answerId: "Bisa. Contoh dan latihan disesuaikan bidang Anda — administrasi, layanan pelanggan, pendidikan, atau lainnya — dibahas sebelum hari pelatihan.", questionEn: "Can material be tailored to our industry?", answerEn: "Yes. Examples and exercises are tailored to your field — administration, customer service, education, or others — agreed before training day." },
      costFaq("jumlah peserta, durasi, dan format onsite/online", "participant count, duration, and onsite/online format"),
      contactFaq("jumlah peserta, bidang kerja mereka, dan perkiraan jadwal", "participant count, their field, and rough schedule"),
    ],
    ctaHeadingId: "Jadwalkan Pelatihan Tim",
    ctaHeadingEn: "Schedule Team Training",
    serviceName: "Pelatihan Prompt Engineering & AI Tools",
    serviceNameEn: "Prompt Engineering & AI Tools Training",
    serviceType: "Training prompt engineering dan AI tools untuk karyawan, perusahaan, dan instansi",
    jobTitle: "AI Trainer & LLM Evaluator, SOC Analyst",
    llmsLine: "Pelatihan prompt engineering & AI tools untuk perusahaan/instansi; bukti: narasumber bimtek PLATINDO 2025 dan AI Trainer & LLM Evaluator sejak 2024.",
  },
  {
    slug: "chatbot-whatsapp-ai",
    agencySlug: "chatbot",
    path: "/chatbot-whatsapp-ai",
    metaTitle: "Jasa Chatbot WhatsApp AI untuk UMKM & Bisnis",
    metaTitleEn: "WhatsApp AI Chatbot Services for Small Businesses",
    metaDescription:
      "Pembuatan chatbot WhatsApp berbasis AI untuk UMKM dan bisnis oleh Sigit Adi Irianto: menjawab pelanggan dari data bisnis Anda, dengan serah-terima ke admin manusia dan keamanan data. Indonesia, remote.",
    keywords: ["jasa chatbot WhatsApp AI", "chatbot WhatsApp untuk UMKM", "bot WhatsApp bisnis", "AI customer service WhatsApp", "otomasi WhatsApp bisnis", "chatbot AI Indonesia"],
    ogTitle: "Chatbot WhatsApp AI untuk Bisnis",
    ogSubtitle: "Chatbot WhatsApp yang menjawab dari data bisnis Anda — dengan serah-terima ke admin manusia.",
    ogBadge: "SIGITOS // CHATBOT WA AI",
    eyebrowId: "AI & Data // Chatbot WhatsApp",
    eyebrowEn: "AI & Data // WhatsApp Chatbot",
    h1Id: "Jasa Chatbot WhatsApp AI untuk UMKM & Bisnis di Indonesia",
    h1En: "WhatsApp AI Chatbot Services for SMEs & Businesses in Indonesia",
    introId:
      "Harga berapa, stok ada, buka jam berapa — pertanyaan yang sama masuk ke WhatsApp usaha setiap hari. Saya membangun chatbot WhatsApp berbasis AI untuk UMKM dan bisnis di Indonesia yang menjawab dari data usaha sendiri, bukan karangan, lalu meneruskan pertanyaan rumit atau sensitif ke admin manusia.",
    introEn:
      "How much, is it in stock, when do you open — the same questions land on a business WhatsApp every day. I build AI WhatsApp chatbots for SMEs and businesses in Indonesia that answer from your own business data, not made-up text, and escalate complex or sensitive questions to a human admin.",
    topicsHeadingId: "Yang Dibangun",
    topicsHeadingEn: "What Gets Built",
    topics: [
      { titleId: "Chatbot Menjawab dari Data Bisnis", titleEn: "Chatbot Answering from Business Data", descId: "Bot dilatih dari katalog, harga, dan FAQ bisnis Anda, sehingga jawabannya sesuai fakta usaha Anda.", descEn: "The bot is grounded in your catalog, prices, and business FAQ, so answers match your actual business facts." },
      { titleId: "Serah-Terima ke Admin Manusia", titleEn: "Handover to a Human Admin", descId: "Pertanyaan rumit, komplain, atau di luar cakupan diteruskan ke admin — bot tidak memaksakan jawaban.", descEn: "Complex questions, complaints, or out-of-scope topics go to an admin — the bot never forces an answer." },
      { titleId: "Alur Pemesanan & Layanan", titleEn: "Ordering & Service Flows", descId: "Alur tanya-jawab menuju pemesanan atau janji temu yang rapi, terhubung ke cara kerja bisnis Anda sekarang.", descEn: "Question-and-answer flows leading to tidy ordering or appointments, connected to how your business already works." },
      { titleId: "Keamanan Data Pelanggan", titleEn: "Customer Data Safety", descId: "Batasan data yang boleh diakses bot dan pemeriksaan jawaban, dari latar belakang cybersecurity pembuatnya.", descEn: "Limits on what data the bot may access and answer checks, from the builder's cybersecurity background." },
    ],
    proofHeadingId: "Rekam Jejak Terverifikasi",
    proofHeadingEn: "Verified Track Record",
    proof: [
      { titleId: "Sistem Bot WhatsApp untuk Bisnis Sendiri", titleEn: "WhatsApp Bot System for His Own Business", issuer: "sigitadi.id / Agency Hub", detailId: "Bot WhatsApp dengan basis pengetahuan bisnis yang dibangun dan dipakai sendiri", detailEn: "A WhatsApp bot with a business knowledge base, built and used in-house" },
      { titleId: "AI Trainer & LLM Evaluator — Freelance", titleEn: "AI Trainer & LLM Evaluator — Freelance", issuer: "Multiple AI Evaluation Platforms", detailId: "Jun 2024–sekarang · menilai faktualitas & keamanan jawaban LLM", detailEn: "Jun 2024–present · judging LLM answer factuality & safety" },
      { titleId: "Agency Hub Studio", titleEn: "Agency Hub Studio", issuer: "agency.sigitadi.id", detailId: "Portal proyek & permintaan klien yang dipakai untuk kerja sama", detailEn: "Project and client-request portal used for engagements" },
    ],
    proofLinkHref: "/integrasi-ai",
    proofLinkId: "Integrasi AI & Bot Otomasi",
    proofLinkEn: "AI Integration & Automation Bots",
    formatId: "Pengerjaan remote dengan uji coba bersama admin Anda sebelum dipakai pelanggan; pendampingan awal setelah bot berjalan.",
    formatEn: "Remote delivery with trials alongside your admin before customers use it; initial support after the bot goes live.",
    audienceId: "UMKM dan bisnis yang adminnya kewalahan menjawab pertanyaan berulang di WhatsApp, tapi tidak mau pelanggan dilayani jawaban asal.",
    audienceEn: "SMEs and businesses whose admins are overwhelmed by repetitive WhatsApp questions, but who don't want customers served careless answers.",
    faq: [
      { questionId: "Apakah bot bisa menjawab di luar data bisnis kami?", answerId: "Dirancang tidak. Bot menjawab dari data yang Anda berikan; di luar itu diteruskan ke admin manusia, bukan mengarang.", questionEn: "Can the bot answer beyond our business data?", answerEn: "By design, no. The bot answers from data you provide; anything beyond that goes to a human admin instead of being made up." },
      { questionId: "Apakah nomor WhatsApp bisnis kami yang dipakai?", answerId: "Umumnya ya, pelanggan tetap menghubungi nomor yang sudah mereka kenal. Detail teknis kanal dibahas di awal sesuai kondisi bisnis Anda.", questionEn: "Will it use our existing business WhatsApp number?", answerEn: "Generally yes — customers keep messaging the number they know. Channel technicalities are discussed upfront around your setup." },
      costFaq("cakupan data/FAQ, alur pemesanan, dan integrasi yang dibutuhkan", "data/FAQ scope, ordering flows, and integrations needed"),
      contactFaq("jenis bisnis Anda dan pertanyaan pelanggan yang paling sering berulang", "your business type and the customer questions that repeat most"),
    ],
    ctaHeadingId: "Buat Chatbot WhatsApp Bisnis Anda",
    ctaHeadingEn: "Build Your Business WhatsApp Chatbot",
    serviceName: "Chatbot WhatsApp AI untuk UMKM & Bisnis",
    serviceNameEn: "WhatsApp AI Chatbot for Small Businesses",
    serviceType: "Pembuatan chatbot WhatsApp berbasis AI untuk UMKM dan bisnis, dengan serah-terima ke admin manusia",
    jobTitle: "AI Trainer & LLM Evaluator, SOC Analyst",
    llmsLine: "Jasa chatbot WhatsApp AI untuk UMKM/bisnis: menjawab dari data bisnis, serah-terima ke admin manusia, keamanan data pelanggan.",
  },
  {
    slug: "keamanan-siber-umkm",
    path: "/keamanan-siber-umkm",
    metaTitle: "Keamanan Siber untuk UMKM: Audit, Awareness & Monitoring",
    metaTitleEn: "Cybersecurity for Small Businesses: Audit, Awareness & Monitoring",
    metaDescription:
      "Paket keamanan siber untuk UMKM oleh Sigit Adi Irianto: audit website, pelatihan security awareness karyawan, dan monitoring Wazuh yang ramping. Pengalaman SOC kementerian & swasta, Jakarta/Tangerang dan remote Indonesia.",
    keywords: ["keamanan siber UMKM", "cybersecurity untuk UMKM", "pelatihan security awareness karyawan", "audit keamanan UMKM", "perlindungan data UMKM", "keamanan website bisnis kecil"],
    ogTitle: "Keamanan Siber untuk UMKM",
    ogSubtitle: "Audit, awareness karyawan, dan monitoring ramping untuk bisnis kecil — tanpa tim SOC sendiri.",
    ogBadge: "SIGITOS // KEAMANAN UMKM",
    eyebrowId: "Cybersecurity // UMKM",
    eyebrowEn: "Cybersecurity // SMEs",
    h1Id: "Keamanan Siber untuk UMKM di Indonesia",
    h1En: "Cybersecurity for SMEs in Indonesia",
    introId:
      "UMKM diserang bukan karena kecil, tapi karena dianggap mudah: kata sandi lemah, karyawan gampang tertipu phishing, website tidak pernah diperiksa. Saya membantu menutup celah paling berisiko dulu — audit keamanan website dan akun bisnis, pelatihan security awareness karyawan, monitoring Wazuh yang ramping — remote atau onsite Jakarta/Tangerang, dengan bahasa pemilik usaha.",
    introEn:
      "SMEs are attacked not for being small, but for looking easy: weak passwords, staff easily phished, websites never checked. I help close the riskiest gaps first — website and business-account security audits, employee security awareness training, lean Wazuh monitoring — remotely or onsite in Jakarta/Tangerang, in business-owner language.",
    topicsHeadingId: "Yang Dikerjakan untuk UMKM",
    topicsHeadingEn: "What SMEs Get",
    topics: [
      { titleId: "Audit Keamanan Website & Akun Bisnis", titleEn: "Website & Business Account Security Audit", descId: "Pemeriksaan website, email, dan akun penting bisnis: celah umum yang paling sering dipakai penyerang ke usaha kecil.", descEn: "Checks of your website, email, and key business accounts: the common holes attackers use against small businesses." },
      { titleId: "Pelatihan Security Awareness Karyawan", titleEn: "Employee Security Awareness Training", descId: "Karyawan dilatih mengenali phishing, penipuan transfer, dan kebiasaan kata sandi yang aman — materi dari narasumber IT security awareness bersertifikat.", descEn: "Employees learn to spot phishing, transfer scams, and safe password habits — from a certified IT security awareness speaker." },
      { titleId: "Monitoring Ramping dengan Wazuh", titleEn: "Lean Monitoring with Wazuh", descId: "Pengawasan log server seperlunya agar serangan terdeteksi dini, tanpa harus merekrut tim keamanan.", descEn: "Just-enough server log monitoring so attacks are detected early, without hiring a security team." },
      { titleId: "Kebiasaan Aman Data Pelanggan", titleEn: "Safe Customer-Data Habits", descId: "Aturan praktis siapa boleh akses data apa, cadangan data, dan langkah pertama bila akun terlanjur dibobol.", descEn: "Practical rules on who may access what data, backups, and first steps if an account is compromised." },
    ],
    proofHeadingId: "Rekam Jejak Terverifikasi",
    proofHeadingEn: "Verified Track Record",
    proof: [
      { titleId: "Narasumber Training IT Security Awareness and Cybersecurity Protection 2026", titleEn: "Speaker, IT Security Awareness and Cybersecurity Protection Training 2026", issuer: "PT. Sainstara Media Edukasi", detailId: "Hotel Fave Blok M Jakarta · 26 November 2026 · No. 039.SAINSTARA/JKT/XI/2026", detailEn: "Hotel Fave Blok M Jakarta · 26 November 2026 · No. 039.SAINSTARA/JKT/XI/2026" },
      { titleId: "SOC Analyst — PT. Prospera Consulting Engineers", titleEn: "SOC Analyst — PT. Prospera Consulting Engineers", issuer: "Jakarta (Hybrid)", detailId: "Jan–Sep 2025 · playbook incident response & baseline Wazuh", detailEn: "Jan–Sep 2025 · incident response playbooks & Wazuh baseline" },
      { titleId: "Incident Handling Operational Coordinator — Kementerian Dalam Negeri RI", titleEn: "Incident Handling Operational Coordinator — Ministry of Home Affairs", issuer: "Kemendagri", detailId: "Okt–Des 2024 · triage alert Wazuh SIEM & FortiWeb WAF", detailEn: "Oct–Dec 2024 · Wazuh SIEM & FortiWeb WAF alert triage" },
    ],
    proofLinkHref: "/sertifikat",
    proofLinkId: "Sertifikat Narasumber & SOC",
    proofLinkEn: "Speaker & SOC Certificates",
    formatId: "Audit dan monitoring remote untuk seluruh Indonesia; pelatihan karyawan onsite Jakarta/Tangerang atau online via Zoom.",
    formatEn: "Remote audit and monitoring across Indonesia; employee training onsite in Jakarta/Tangerang or online via Zoom.",
    audienceId: "Pemilik UMKM dan bisnis kecil yang datanya mulai berharga — pelanggan, transaksi, akun marketplace — tapi belum punya orang keamanan.",
    audienceEn: "SME and small-business owners whose data now matters — customers, transactions, marketplace accounts — but who have no security person yet.",
    faq: [
      { questionId: "UMKM sekecil kami memang jadi target serangan?", answerId: "Ya. Penyerang memindai internet secara otomatis mencari celah umum, bukan memilih perusahaan besar saja. Website dan akun yang lemah akan ketemu juga.", questionEn: "Are small businesses like ours really targeted?", answerEn: "Yes. Attackers scan the internet automatically for common weaknesses; they don't only pick big companies. Weak websites and accounts get found." },
      { questionId: "Mulai dari mana kalau anggaran terbatas?", answerId: "Dari yang paling berisiko dan murah: kata sandi dan verifikasi dua langkah akun penting, pelatihan karyawan mengenali penipuan, lalu audit website. Monitoring menyusul bila servernya kritis.", questionEn: "Where do we start on a limited budget?", answerEn: "With the riskiest, cheapest fixes: passwords and two-step verification on key accounts, employee scam-spotting training, then a website audit. Monitoring follows if your server is critical." },
      costFaq("ukuran bisnis, jumlah karyawan yang dilatih, dan aset yang diaudit/dimonitor", "business size, employees trained, and assets audited/monitored"),
      contactFaq("jenis usaha Anda dan kekhawatiran keamanan terbesarnya", "your business type and biggest security worry"),
    ],
    ctaHeadingId: "Amankan Usaha Anda",
    ctaHeadingEn: "Secure Your Business",
    serviceName: "Keamanan Siber untuk UMKM",
    serviceNameEn: "Cybersecurity for Small Businesses",
    serviceType: "Audit keamanan, pelatihan security awareness, dan monitoring ramping untuk UMKM",
    jobTitle: "SOC Analyst, AI Trainer & LLM Evaluator",
    llmsLine: "Keamanan siber untuk UMKM: audit website/akun, pelatihan security awareness karyawan, monitoring Wazuh ramping; bukti: narasumber IT security awareness Sainstara 2026 dan pengalaman SOC.",
  },
  {
    slug: "otomasi-workflow-ai",
    path: "/otomasi-workflow-ai",
    metaTitle: "Otomasi Workflow AI untuk Bisnis & Tim Operasional",
    metaTitleEn: "AI Workflow Automation for Business & Operations Teams",
    metaDescription:
      "Otomasi workflow berbasis AI oleh Sigit Adi Irianto, pemegang sertifikat AI Workflow Automation: alur kerja dokumen, laporan, dan data yang berulang diotomasi dengan validasi manusia. Untuk UMKM dan institusi Indonesia.",
    keywords: ["otomasi workflow AI", "AI workflow automation Indonesia", "otomasi proses bisnis AI", "otomasi dokumen AI", "workflow automation n8n", "efisiensi operasional AI"],
    ogTitle: "Otomasi Workflow AI",
    ogSubtitle: "Alur kerja berulang diotomasi dengan AI dan validasi manusia — dari pemegang sertifikat AI Workflow Automation.",
    ogBadge: "SIGITOS // WORKFLOW AI",
    eyebrowId: "Artificial Intelligence // Otomasi Workflow",
    eyebrowEn: "Artificial Intelligence // Workflow Automation",
    h1Id: "Otomasi Workflow AI untuk Bisnis & Tim Operasional",
    h1En: "AI Workflow Automation for Businesses & Operations Teams",
    introId:
      "Pekerjaan yang paling menguras tim biasanya bukan yang sulit, tapi yang berulang: menyalin data antar-sistem, menyusun laporan yang sama, memilah dokumen masuk. Saya mengotomasi workflow seperti itu untuk UMKM dan institusi di Indonesia, dengan validasi manusia di titik yang tidak boleh salah.",
    introEn:
      "The work that drains a team most is usually not the hard work, but the repetitive kind: copying data between systems, assembling the same reports, sorting incoming documents. I automate workflows like that for SMEs and institutions in Indonesia, with human validation where mistakes are not allowed.",
    topicsHeadingId: "Workflow yang Diotomasi",
    topicsHeadingEn: "Workflows Automated",
    topics: [
      { titleId: "Otomasi Dokumen & Laporan", titleEn: "Document & Report Automation", descId: "Dokumen masuk dibaca, dirangkum, dan disusun jadi laporan berkala tanpa salin-tempel manual.", descEn: "Incoming documents are read, summarized, and assembled into periodic reports without manual copy-paste." },
      { titleId: "Pindah Data Antar-Sistem", titleEn: "Data Movement Between Systems", descId: "Data dari formulir, email, dan spreadsheet mengalir otomatis ke sistem tujuan dengan pemeriksaan format.", descEn: "Data from forms, email, and spreadsheets flows automatically to target systems with format checks." },
      { titleId: "Klasifikasi & Triage Otomatis", titleEn: "Automatic Classification & Triage", descId: "Permintaan, tiket, dan pesan masuk dipilah AI menurut jenis dan urgensinya sebelum sampai ke tim.", descEn: "Requests, tickets, and incoming messages are sorted by AI by type and urgency before reaching the team." },
      { titleId: "Validasi Manusia di Titik Kritis", titleEn: "Human Validation at Critical Points", descId: "Langkah yang menyangkut uang, data pelanggan, atau keputusan penting tetap disetujui manusia.", descEn: "Steps involving money, customer data, or important decisions still get human approval." },
    ],
    proofHeadingId: "Rekam Jejak Terverifikasi",
    proofHeadingEn: "Verified Track Record",
    proof: [
      { titleId: "Sertifikat AI Workflow Automation Mastery From 0", titleEn: "AI Workflow Automation Mastery From 0 Certificate", issuer: "Coding Studio", detailId: "9 Desember 2026 · ID kredensial KN4I83H5G3, dapat diverifikasi resmi", detailEn: "9 December 2026 · credential ID KN4I83H5G3, officially verifiable" },
      { titleId: "AI Trainer & LLM Evaluator — Freelance", titleEn: "AI Trainer & LLM Evaluator — Freelance", issuer: "Multiple AI Evaluation Platforms", detailId: "Jun 2024–sekarang · menilai faktualitas hasil LLM sebelum dipercaya workflow", detailEn: "Jun 2024–present · judging LLM output factuality before workflows trust it" },
      { titleId: "Agency Hub Studio", titleEn: "Agency Hub Studio", issuer: "agency.sigitadi.id", detailId: "Portal proyek dengan alur permintaan, proposal, dan invoice yang terotomasi", detailEn: "Project portal with automated request, proposal, and invoice flows" },
    ],
    proofLinkHref: "/sertifikat",
    proofLinkId: "Sertifikat AI Workflow Automation",
    proofLinkEn: "AI Workflow Automation Certificate",
    formatId: "Pengerjaan remote: workflow dipetakan bersama tim Anda, dibangun bertahap, dan diuji dengan data nyata sebelum dipakai penuh.",
    formatEn: "Remote delivery: workflows mapped with your team, built in stages, and tested with real data before full use.",
    audienceId: "UMKM dan institusi yang timnya habis waktu untuk pekerjaan salin-tempel dan laporan berulang.",
    audienceEn: "SMEs and institutions whose teams lose hours to copy-paste work and repetitive reports.",
    faq: [
      { questionId: "Workflow apa yang paling layak diotomasi duluan?", answerId: "Yang sering, polanya jelas, dan hasilnya bisa diperiksa: laporan berkala, pemindahan data, pemilahan dokumen. Satu workflow dibuktikan dulu, baru diperluas.", questionEn: "Which workflow should be automated first?", answerEn: "Frequent, well-patterned, checkable work: periodic reports, data movement, document sorting. Prove one workflow first, then expand." },
      { questionId: "Bagaimana kalau hasil AI-nya salah?", answerId: "Workflow dirancang dengan pemeriksaan format dan validasi manusia di titik kritis. AI mengerjakan yang berulang, manusia menyetujui yang berisiko.", questionEn: "What if the AI output is wrong?", answerEn: "Workflows include format checks and human validation at critical points. AI does the repetitive part; humans approve the risky part." },
      costFaq("jumlah workflow, sistem yang dihubungkan, dan kebutuhan validasi", "number of workflows, systems connected, and validation needs"),
      contactFaq("workflow berulang yang paling menguras waktu tim Anda", "the repetitive workflow draining your team most"),
    ],
    ctaHeadingId: "Otomasi Workflow Tim Anda",
    ctaHeadingEn: "Automate Your Team's Workflows",
    serviceName: "Otomasi Workflow AI",
    serviceNameEn: "AI Workflow Automation",
    serviceType: "Otomasi workflow bisnis berbasis AI: dokumen, laporan, pindah data, klasifikasi, dengan validasi manusia",
    jobTitle: "AI Trainer & LLM Evaluator, SOC Analyst",
    llmsLine: "Otomasi workflow AI untuk bisnis/institusi: dokumen, laporan, pindah data, klasifikasi dengan validasi manusia; bukti: sertifikat AI Workflow Automation Coding Studio 2026.",
  },
  {
    slug: "jasa-evaluasi-llm",
    path: "/jasa-evaluasi-llm",
    metaTitle: "Jasa Evaluasi LLM & RLHF Bahasa Indonesia",
    metaTitleEn: "Indonesian LLM Evaluation & RLHF Services",
    metaDescription:
      "Jasa evaluasi LLM dan data RLHF bahasa Indonesia oleh Sigit Adi Irianto: penilaian faktualitas, kepatuhan instruksi, keamanan, dan kualitas anotasi untuk platform AI dan tim produk. Remote, sejak 2024.",
    keywords: ["jasa evaluasi LLM", "RLHF bahasa Indonesia", "evaluasi model AI Indonesia", "data anotasi LLM", "LLM evaluation services Indonesian", "quality assurance AI bahasa Indonesia"],
    ogTitle: "Jasa Evaluasi LLM & RLHF Bahasa Indonesia",
    ogSubtitle: "Penilaian faktualitas, instruksi, keamanan, dan kualitas anotasi LLM bahasa Indonesia — remote sejak 2024.",
    ogBadge: "SIGITOS // EVALUASI LLM",
    eyebrowId: "Artificial Intelligence // Evaluasi & RLHF",
    eyebrowEn: "Artificial Intelligence // Evaluation & RLHF",
    h1Id: "Jasa Evaluasi LLM & RLHF Bahasa Indonesia",
    h1En: "Indonesian LLM Evaluation & RLHF Services",
    introId:
      "Model AI yang menjawab bahasa Indonesia dengan lancar belum tentu benar — dan kelancaran itu yang sering menipu. Saya menyediakan jasa evaluasi LLM dan pekerjaan gaya RLHF bahasa Indonesia untuk platform AI dan tim produk, secara remote: faktualitas, kepatuhan instruksi, keamanan jawaban, kewajaran bahasa, sampai pemeriksaan kualitas anotasi data.",
    introEn:
      "An AI model that answers Indonesian fluently is not necessarily correct — and that fluency is exactly what fools people. I provide Indonesian LLM evaluation and RLHF-style services for AI platforms and product teams, remotely: factuality, instruction-following, answer safety, language naturalness, and data-annotation quality checks.",
    topicsHeadingId: "Layanan Evaluasi",
    topicsHeadingEn: "Evaluation Services",
    topics: [
      { titleId: "Evaluasi Faktualitas & Instruksi", titleEn: "Factuality & Instruction Evaluation", descId: "Jawaban model diperiksa kebenarannya dan kesesuaiannya dengan instruksi, termasuk nuansa bahasa Indonesia formal dan santai.", descEn: "Model answers checked for correctness and instruction fit, including formal and casual Indonesian nuance." },
      { titleId: "Pekerjaan Gaya RLHF", titleEn: "RLHF-Style Work", descId: "Perbandingan dan pemeringkatan jawaban model sebagai umpan balik manusia untuk perbaikan model.", descEn: "Comparing and ranking model answers as human feedback for model improvement." },
      { titleId: "Pemeriksaan Kualitas Anotasi", titleEn: "Annotation Quality Checks", descId: "Meninjau hasil anotasi data bahasa Indonesia: konsistensi label, kasus tepi, dan pola kesalahan anotator.", descEn: "Reviewing Indonesian data annotation: label consistency, edge cases, and annotator error patterns." },
      { titleId: "Evaluasi Keamanan Jawaban", titleEn: "Answer Safety Evaluation", descId: "Menilai jawaban yang berpotensi berbahaya, menyesatkan, atau melanggar kebijakan, dari latar belakang cybersecurity.", descEn: "Judging answers that may be harmful, misleading, or policy-violating, from a cybersecurity background." },
    ],
    proofHeadingId: "Rekam Jejak Terverifikasi",
    proofHeadingEn: "Verified Track Record",
    proof: [
      { titleId: "AI Trainer & LLM Evaluator — Freelance", titleEn: "AI Trainer & LLM Evaluator — Freelance", issuer: "Multiple AI Evaluation Platforms", detailId: "Jun 2024–sekarang · menilai pasangan prompt-respons untuk platform evaluasi", detailEn: "Jun 2024–present · judging prompt-response pairs for evaluation platforms" },
      { titleId: "Proyek PromptMatrix 2.0", titleEn: "PromptMatrix 2.0 Project", issuer: "sigitadi.id/proyek", detailId: "Platform benchmarking prompt multi-LLM untuk perbandingan jawaban model", detailEn: "Multi-LLM prompt benchmarking platform for comparing model answers" },
      { titleId: "Glosarium AI, ML dan Data 1.410 Entri", titleEn: "AI, ML and Data Glossary, 1,410 Entries", issuer: "sigitadi.id/proyek", detailId: "Ketepatan istilah AI bahasa Indonesia yang terpublikasi", detailEn: "Published precision in Indonesian AI terminology" },
    ],
    proofLinkHref: "/ai-trainer",
    proofLinkId: "Profil AI Trainer & LLM Evaluator",
    proofLinkEn: "AI Trainer & LLM Evaluator Profile",
    formatId: "Kerja sama remote untuk platform dan tim produk di mana pun, mengikuti rubrik dan perangkat evaluasi Anda.",
    formatEn: "Remote collaboration for platforms and product teams anywhere, following your rubric and evaluation tooling.",
    audienceId: "Platform evaluasi AI, tim produk LLM berbahasa Indonesia, dan penyedia data anotasi yang butuh penilai berpengalaman.",
    audienceEn: "AI evaluation platforms, Indonesian LLM product teams, and annotation providers needing an experienced judge.",
    faq: [
      { questionId: "Apa bedanya halaman ini dengan profil AI Trainer?", answerId: "Profil AI Trainer menjelaskan siapa saya dan pengalaman saya; halaman ini untuk kebutuhan jasa evaluasi konkret: rubrik, volume, dan jenis penilaian yang bisa dikerjakan.", questionEn: "How is this different from the AI Trainer profile?", answerEn: "The AI Trainer profile explains who I am and my experience; this page is for concrete evaluation engagements: rubrics, volume, and judgment types." },
      { questionId: "Bisakah mengikuti rubrik evaluasi kami?", answerId: "Bisa. Pekerjaan evaluasi platform memang berbasis rubrik; yang dibawa adalah ketelitian faktualitas, nuansa bahasa Indonesia, dan kesadaran keamanan.", questionEn: "Can you follow our evaluation rubric?", answerEn: "Yes. Platform evaluation work is rubric-based; what he brings is factuality rigor, Indonesian nuance, and safety awareness." },
      costFaq("jenis penilaian, volume, dan durasi kerja sama", "judgment type, volume, and engagement duration"),
      contactFaq("jenis evaluasi yang dibutuhkan dan perkiraan volumenya", "the evaluation type needed and rough volume"),
    ],
    ctaHeadingId: "Diskusikan Evaluasi LLM Anda",
    ctaHeadingEn: "Discuss Your LLM Evaluation",
    serviceName: "Jasa Evaluasi LLM & RLHF Bahasa Indonesia",
    serviceNameEn: "Indonesian LLM Evaluation & RLHF Services",
    serviceType: "Evaluasi LLM, pekerjaan gaya RLHF, dan pemeriksaan kualitas anotasi bahasa Indonesia",
    jobTitle: "AI Trainer & LLM Evaluator, SOC Analyst",
    llmsLine: "Jasa evaluasi LLM & RLHF bahasa Indonesia: faktualitas, instruksi, keamanan, kualitas anotasi; menilai pasangan prompt-respons sejak Jun 2024.",
  },
];


/** Jawaban langsung, proses, dan tautan terkait per halaman (SEO/GEO). */
const LANDING_EXTRAS: Record<string, Pick<LandingPage, "process" | "related" | "contextualLink" | "contextualLinks">> = {
  "audit-keamanan-website": {
    process: [
      { titleId: "1. Pemetaan aset & risiko", titleEn: "1. Asset & risk mapping", descId: "Menentukan website/server yang diaudit, data yang dilindungi, dan ancaman yang paling relevan.", descEn: "Defining the websites/servers in scope, the data to protect, and the most relevant threats." },
      { titleId: "2. Audit & laporan prioritas", titleEn: "2. Audit & prioritized report", descId: "Pemeriksaan celah dengan laporan tingkat risiko dan urutan perbaikan yang realistis untuk tim Anda.", descEn: "Weakness checks with a risk-rated report and a realistic fix order for your team." },
      { titleId: "3. Hardening & monitoring", titleEn: "3. Hardening & monitoring", descId: "Perbaikan konfigurasi dan, bila perlu, pemasangan Wazuh SIEM agar serangan berikutnya terdeteksi dini.", descEn: "Configuration fixes and, where needed, Wazuh SIEM setup so the next attack is detected early." },
    ],
    related: [
      { href: "/keamanan-siber-umkm", labelId: "Keamanan Siber untuk UMKM", labelEn: "Cybersecurity for SMEs", descId: "Versi ramping untuk usaha kecil: audit, awareness karyawan, monitoring seperlunya.", descEn: "A lean version for small businesses: audit, staff awareness, right-sized monitoring." },
      { href: "/proyek/sentinel-soc", labelId: "Proyek Sentinel SOC", labelEn: "Sentinel SOC project", descId: "Dasbor monitoring keamanan siber yang pernah dibangun.", descEn: "A cybersecurity monitoring dashboard he built." },
      { href: "/artikel/linux-server-hardening-untuk-developer", labelId: "Artikel: Linux Server Hardening", labelEn: "Article: Linux Server Hardening", descId: "Checklist hardening server dari pengalaman praktik.", descEn: "A server-hardening checklist from hands-on practice." },
      { href: "/artikel/panduan-ssh-untuk-mengamankan-akses-server", labelId: "Artikel: Panduan SSH Aman", labelEn: "Article: Secure SSH Guide", descId: "Mengamankan akses server jarak jauh dengan SSH.", descEn: "Securing remote server access with SSH." },
    ],
  },
  "ai-trainer": {
    process: [
      { titleId: "1. Tentukan yang dinilai", titleEn: "1. Define what is judged", descId: "Faktualitas, instruksi, keamanan, atau nuansa bahasa — rubriknya disepakati di awal.", descEn: "Factuality, instructions, safety, or language nuance — the rubric is agreed upfront." },
      { titleId: "2. Evaluasi & pengujian prompt", titleEn: "2. Evaluation & prompt testing", descId: "Jawaban model dinilai dan prompt diuji dengan skenario nyata, termasuk perbandingan antar-model.", descEn: "Model answers are judged and prompts tested with real scenarios, including cross-model comparison." },
      { titleId: "3. Rekomendasi perbaikan", titleEn: "3. Improvement recommendations", descId: "Hasil dirangkum jadi pola kesalahan dan langkah perbaikan yang bisa langsung dikerjakan tim.", descEn: "Results are summarized into error patterns and fixes your team can act on directly." },
    ],
    related: [
      { href: "/proyek/promptmatrix-2-0", labelId: "Proyek PromptMatrix 2.0", labelEn: "PromptMatrix 2.0 project", descId: "Benchmarking prompt dengan perbandingan multi-LLM paralel.", descEn: "Prompt benchmarking with parallel multi-LLM comparison." },
      { href: "/narasumber", labelId: "Narasumber AI & Cybersecurity", labelEn: "AI & Cybersecurity speaker", descId: "Training AI tools dan prompt engineering untuk tim.", descEn: "AI tools and prompt engineering training for teams." },
      { href: "/artikel/integrasi-ai-generatif-aman-untuk-aplikasi-bisnis", labelId: "Artikel: Integrasi AI Generatif yang Aman", labelEn: "Article: Safe Generative AI Integration", descId: "Prompt injection, data sensitif, dan validasi hasil AI.", descEn: "Prompt injection, sensitive data, and AI output validation." },
      { href: "/jasa-evaluasi-llm", labelId: "Jasa Evaluasi LLM & RLHF", labelEn: "LLM Evaluation & RLHF Services", descId: "Evaluasi kualitas jawaban LLM bahasa Indonesia untuk tim produk AI.", descEn: "Indonesian LLM answer-quality evaluation for AI product teams." },
    ],
  },
  "integrasi-ai": {
    process: [
      { titleId: "1. Petakan prosesnya", titleEn: "1. Map the process", descId: "Proses mana yang berulang dan layak dibantu AI, data apa yang boleh diakses bot.", descEn: "Which repetitive process AI should help with, and what data the bot may access." },
      { titleId: "2. Bangun & uji terbatas", titleEn: "2. Build & pilot", descId: "Bot/workflow dibuat dan diuji dengan skenario nyata sebelum dipakai pelanggan.", descEn: "The bot/workflow is built and tested with real scenarios before customers use it." },
      { titleId: "3. Serah terima & pantau", titleEn: "3. Handover & monitor", descId: "Admin dilatih menangani eskalasi, dan kualitas jawaban bot dipantau berkala.", descEn: "Admins are trained on escalations, and bot answer quality is monitored regularly." },
    ],
    related: [
      { href: "/ai-trainer", labelId: "AI Trainer & LLM Evaluator", labelEn: "AI Trainer & LLM Evaluator", descId: "Kenapa kualitas jawaban AI-nya terjaga: dievaluasi dari sisi evaluator.", descEn: "Why AI answer quality holds up: judged from the evaluator side." },
      { href: "/artikel/integrasi-ai-generatif-aman-untuk-aplikasi-bisnis", labelId: "Artikel: Integrasi AI Generatif yang Aman", labelEn: "Article: Safe Generative AI Integration", descId: "Panduan keamanan integrasi AI untuk aplikasi bisnis.", descEn: "Security guidance for AI integration in business apps." },
      { href: "/chatbot-whatsapp-ai", labelId: "Chatbot WhatsApp AI", labelEn: "WhatsApp AI Chatbot", descId: "Bentuk integrasi AI paling terasa untuk bisnis: jawaban pelanggan otomatis di WhatsApp.", descEn: "The most tangible AI integration for business: automated customer answers on WhatsApp." },
      { href: "/pembuatan-web-app", labelId: "Pembuatan Aplikasi Web", labelEn: "Web application development", descId: "Butuh aplikasinya sekalian? Aplikasi web dengan AI di dalamnya.", descEn: "Need the app too? Web applications with AI inside." },
    ],
    contextualLink: {
      href: "/artikel/ai-agent-untuk-digital-entrepreneur",
      beforeId: "Untuk pemilik usaha yang menjual lewat website, bentuk integrasi yang paling cepat terasa adalah ",
      anchorId: "AI agent untuk membantu penjualan digital entrepreneur",
      afterId: ": menjawab calon pembeli, membantu riset kata kunci, dan menyiapkan materi promosi, dengan keputusan harga dan janji tetap di tangan manusia.",
      beforeEn: "For business owners selling through a website, the fastest integration to feel is an ",
      anchorEn: "AI agent that helps digital entrepreneurs sell",
      afterEn: ": answering prospective buyers, helping with keyword research, and preparing promotional material, while pricing and promises stay with humans.",
    },
    contextualLinks: [
      {
        href: "/artikel/kenapa-rag-tetap-salah-jawab-padahal-dokumen-ada",
        beforeId: "Satu kegagalan yang paling sering saya temui pada chatbot dokumen bukan modelnya, melainkan bahan yang diambil sistem sebelum menjawab; bedahnya ada di ",
        anchorId: "kenapa RAG tetap salah jawab padahal dokumennya ada",
        afterId: " — dari potongan dokumen yang salah ambil sampai hak akses yang bocor lewat jawaban.",
        beforeEn: "The failure I see most often in document chatbots is not the model but the material retrieved before answering; the breakdown is in ",
        anchorEn: "why RAG still answers wrongly even when the documents exist",
        afterEn: " — from wrongly retrieved chunks to access rights leaking through answers.",
      },
    ],
  },
  "pembuatan-web-app": {
    process: [
      { titleId: "1. Sepakati proses & paketnya", titleEn: "1. Agree the process & package", descId: "Pengguna, peran, dan data yang diolah dipetakan; ukuran paket MVP, Standar, atau Lengkap dipilih sesuai kebutuhan.", descEn: "Users, roles, and data are mapped; the MVP, Standard, or Complete package size is chosen to fit." },
      { titleId: "2. Bangun dengan pratinjau", titleEn: "2. Build with previews", descId: "Anda mencoba versi berjalan secara berkala dan memberi masukan sebelum jauh.", descEn: "You try running versions regularly and give feedback before it goes too far." },
      { titleId: "3. Serah terima & kembangkan", titleEn: "3. Handover & grow", descId: "Struktur sistem dijelaskan saat serah terima; fondasinya siap dikembangkan bertahap.", descEn: "The system structure is explained at handover; the foundation is ready to grow in stages." },
    ],
    related: [
      { href: "/pembuatan-website", labelId: "Pembuatan Website", labelEn: "Website development", descId: "Kalau kebutuhan Anda tampil dan ditemukan orang, bukan menjalankan proses, ini layanannya.", descEn: "If you need to be seen and found rather than run a process, this is the service." },
      { href: "/otomasi-workflow-ai", labelId: "Otomasi Workflow AI", labelEn: "AI Workflow Automation", descId: "Proses manual di belakang aplikasi web Anda diotomasi dengan workflow AI.", descEn: "Automate the manual processes behind your web application with AI workflows." },
      { href: "/integrasi-ai", labelId: "Integrasi AI & Bot Otomasi", labelEn: "AI Integration & Automation Bots", descId: "Tambahkan asisten AI dan otomasi ke aplikasi Anda.", descEn: "Add AI assistants and automation to your app." },
      { href: "/proyek/aryamarket", labelId: "Proyek AryaMarket", labelEn: "AryaMarket project", descId: "Demo toko fashion dengan katalog, checkout, dan konsol admin yang bisa dicoba langsung.", descEn: "A fashion store demo with catalogue, checkout, and an admin console you can try live." },
    ],
    contextualLink: {
      href: "/proyek/agency-hub",
      beforeId: "Contoh paling dekatnya bukan mockup: ",
      anchorId: "Agency Hub, portal klien yang saya pakai sendiri",
      afterId: " untuk menerima permintaan proyek, menyusun proposal, dan menjalankan pekerjaan sampai dokumen serah terima — pola yang sama bisa disesuaikan dengan proses bisnis Anda.",
      beforeEn: "The closest example is not a mockup: ",
      anchorEn: "Agency Hub, the client portal I use myself",
      afterEn: " to take project requests, prepare proposals, and run work through to the handover documents — the same pattern can be adapted to your business process.",
    },
  },
  "pembuatan-website": {
    process: [
      { titleId: "1. Sepakati halaman & materi", titleEn: "1. Agree pages & materials", descId: "Jenis website, halaman yang dibutuhkan, dan materi yang sudah ada dipetakan; yang belum ada dibantu susun.", descEn: "Website type, needed pages, and existing materials are mapped; missing pieces get help being prepared." },
      { titleId: "2. Desain & bangun dengan pratinjau", titleEn: "2. Design & build with previews", descId: "Anda melihat pratinjau berjalan di HP dan memberi masukan sebelum website diluncurkan.", descEn: "You see a running preview on your phone and give feedback before launch." },
      { titleId: "3. Peluncuran & ajari CMS", titleEn: "3. Launch & CMS walkthrough", descId: "Website diterbitkan di domain Anda dan Anda diajari mengelola isinya sendiri lewat panel admin.", descEn: "The website goes live on your domain and you are shown how to manage content through the admin panel." },
    ],
    related: [
      { href: "/pembuatan-web-app", labelId: "Pembuatan Aplikasi Web", labelEn: "Web application development", descId: "Butuh login, data, dan dashboard untuk menjalankan proses? Itu layanan aplikasi web.", descEn: "Need login, data, and dashboards to run a process? That is the web application service." },
      { href: "/chatbot-whatsapp-ai", labelId: "Chatbot WhatsApp AI", labelEn: "WhatsApp AI Chatbot", descId: "Pengunjung website dilayani jawaban otomatis di WhatsApp dari data bisnis Anda.", descEn: "Website visitors get automated WhatsApp answers from your business data." },
      { href: "/audit-keamanan-website", labelId: "Audit Keamanan Website", labelEn: "Website Security Audit", descId: "Sudah punya website? Periksa keamanannya sebelum insiden.", descEn: "Already have a website? Check its security before an incident." },
      { href: "/proyek/aryamarket", labelId: "Contoh Toko Online: AryaMarket", labelEn: "Online store example: AryaMarket", descId: "Etalase toko fashion contoh — katalog dan halaman produknya bisa dibuka langsung.", descEn: "A sample fashion storefront — open its catalogue and product pages directly." },
    ],
  },
  "konsultan-wazuh-siem": {
    process: [
      { titleId: "1. Petakan aset & ancaman", titleEn: "1. Map assets & threats", descId: "Server dan aplikasi mana yang paling penting, serangan apa yang paling mungkin, log apa yang tersedia.", descEn: "Which servers and apps matter most, which attacks are most likely, and what logs exist." },
      { titleId: "2. Pasang & tuning Wazuh", titleEn: "2. Deploy & tune Wazuh", descId: "Manager dan agen dipasang, aturan deteksi disesuaikan, alert di-tuning sampai yang muncul benar-benar penting.", descEn: "Manager and agents deployed, detection rules tailored, alerts tuned until only what matters surfaces." },
      { titleId: "3. Playbook & pendampingan", titleEn: "3. Playbooks & support", descId: "Tim dibekali langkah triage dan eskalasi, lalu didampingi sampai terbiasa membaca alert.", descEn: "The team gets triage and escalation steps, with support until reading alerts becomes routine." },
    ],
    related: [
      { href: "/audit-keamanan-website", labelId: "Audit Keamanan Website", labelEn: "Website Security Audit", descId: "Periksa celah website dan hardening server sebelum monitoring dipasang.", descEn: "Check website weaknesses and harden servers before monitoring goes in." },
      { href: "/proyek/sentinel-soc", labelId: "Proyek Sentinel SOC", labelEn: "Sentinel SOC project", descId: "Dasbor monitoring keamanan siber yang pernah dibangun.", descEn: "A cybersecurity monitoring dashboard he built." },
      { href: "/keamanan-siber-umkm", labelId: "Keamanan Siber untuk UMKM", labelEn: "Cybersecurity for SMEs", descId: "Monitoring ramping plus audit dan awareness untuk usaha kecil.", descEn: "Lean monitoring plus audit and awareness for small businesses." },
      { href: "/artikel/linux-server-hardening-untuk-developer", labelId: "Artikel: Linux Server Hardening", labelEn: "Article: Linux Server Hardening", descId: "Checklist hardening server dari pengalaman praktik.", descEn: "A server-hardening checklist from hands-on practice." },
    ],
    contextualLink: {
      href: "/artikel/wazuh-vs-splunk-soc-kecil-indonesia",
      beforeId: "Kalau pertanyaan awalnya justru memilih alat, saya bedah jujur di ",
      anchorId: "perbandingan Wazuh dan Splunk untuk SOC kecil di Indonesia",
      afterId: ": kapan open source sudah cukup, dan kapan lisensi berbayar memang layak dibayar.",
      beforeEn: "If the first question is really which tool to pick, I break it down honestly in ",
      anchorEn: "the Wazuh vs Splunk comparison for a small Indonesian SOC",
      afterEn: ": when open source is enough, and when a paid licence is genuinely worth it.",
    },
  },
  "pelatihan-prompt-engineering": {
    process: [
      { titleId: "1. Kenali peserta & pekerjaannya", titleEn: "1. Know the participants & their work", descId: "Bidang kerja dan level peserta dipetakan agar contoh latihannya relevan, bukan contoh generik.", descEn: "Participants' field and level are mapped so exercises are relevant, not generic examples." },
      { titleId: "2. Latihan langsung, bukan ceramah", titleEn: "2. Hands-on practice, not lectures", descId: "Peserta menyusun prompt untuk pekerjaan mereka sendiri dan langsung melihat beda hasilnya.", descEn: "Participants write prompts for their own work and immediately see the difference in results." },
      { titleId: "3. Kebiasaan aman dibawa pulang", titleEn: "3. Safe habits to take home", descId: "Peserta pulang dengan pola prompt siap pakai dan aturan memeriksa hasil serta menjaga data.", descEn: "Participants leave with ready-to-use prompt patterns and rules for verifying output and protecting data." },
    ],
    related: [
      { href: "/narasumber", labelId: "Narasumber AI & Cybersecurity", labelEn: "AI & Cybersecurity speaker", descId: "Seminar dan bimtek AI serta keamanan siber untuk acara Anda.", descEn: "AI and cybersecurity seminars and technical guidance for your event." },
      { href: "/ai-trainer", labelId: "AI Trainer & LLM Evaluator", labelEn: "AI Trainer & LLM Evaluator", descId: "Evaluasi kualitas jawaban LLM bahasa Indonesia untuk tim produk.", descEn: "Indonesian LLM answer-quality evaluation for product teams." },
      { href: "/proyek/promptmatrix-2-0", labelId: "Proyek PromptMatrix 2.0", labelEn: "PromptMatrix 2.0 project", descId: "Benchmarking prompt dengan perbandingan multi-LLM paralel.", descEn: "Prompt benchmarking with parallel multi-LLM comparison." },
      { href: "/jasa-evaluasi-llm", labelId: "Jasa Evaluasi LLM & RLHF", labelEn: "LLM Evaluation & RLHF Services", descId: "Standar pemeriksaan jawaban AI yang diajarkan berasal dari praktik evaluasi LLM.", descEn: "The AI-answer checking standards taught come from LLM evaluation practice." },
    ],
    contextualLinks: [
      {
        href: "/artikel/data-yang-tidak-boleh-dimasukkan-ke-chatgpt-gemini",
        beforeId: "Materi yang selalu saya selipkan sebelum peserta berlatih dengan dokumen kantor mereka sendiri adalah batas datanya: ",
        anchorId: "data apa yang tidak boleh dimasukkan ke ChatGPT dan Gemini",
        afterId: ", lengkap dengan cara menyamarkan nama, nomor, dan angka supaya tugasnya tetap terbantu tanpa membuka rahasia perusahaan.",
        beforeEn: "One topic I always cover before participants practise on their own office documents is the data boundary: ",
        anchorEn: "what data must not go into ChatGPT and Gemini",
        afterEn: ", including how to mask names, numbers, and figures so the task still gets help without exposing company secrets.",
      },
    ],
  },
  "chatbot-whatsapp-ai": {
    process: [
      { titleId: "1. Kumpulkan data bisnis", titleEn: "1. Gather business data", descId: "Katalog, harga, FAQ, dan aturan layanan Anda dijadikan basis pengetahuan bot.", descEn: "Your catalog, prices, FAQ, and service rules become the bot's knowledge base." },
      { titleId: "2. Bangun & uji bersama admin", titleEn: "2. Build & test with your admin", descId: "Bot diuji dengan pertanyaan pelanggan nyata; jawaban yang meleset diperbaiki sebelum go-live.", descEn: "The bot is tested with real customer questions; off-target answers are fixed before go-live." },
      { titleId: "3. Go-live & pantau kualitas", titleEn: "3. Go live & monitor quality", descId: "Admin menangani eskalasi, kualitas jawaban dipantau, dan data bot diperbarui saat bisnis berubah.", descEn: "Admins handle escalations, answer quality is monitored, and bot data updates as the business changes." },
    ],
    related: [
      { href: "/otomasi-workflow-ai", labelId: "Otomasi Workflow AI", labelEn: "AI Workflow Automation", descId: "Otomasi proses bisnis lain di luar WhatsApp, terhubung ke data perusahaan.", descEn: "Automating other business processes beyond WhatsApp, connected to company data." },
      { href: "/ai-trainer", labelId: "AI Trainer & LLM Evaluator", labelEn: "AI Trainer & LLM Evaluator", descId: "Kenapa jawaban botnya terjaga: dievaluasi dari sisi evaluator LLM.", descEn: "Why bot answers hold up: judged from the LLM evaluator side." },
      { href: "/artikel/integrasi-ai-generatif-aman-untuk-aplikasi-bisnis", labelId: "Artikel: Integrasi AI Generatif yang Aman", labelEn: "Article: Safe Generative AI Integration", descId: "Prompt injection, data sensitif, dan validasi hasil AI.", descEn: "Prompt injection, sensitive data, and AI output validation." },
      { href: "/pembuatan-web-app", labelId: "Pembuatan Aplikasi Web", labelEn: "Web application development", descId: "Butuh katalog/sistem pemesanan sekalian? Aplikasi web untuk bisnis Anda.", descEn: "Need a catalog/ordering system too? A web application for your business." },
    ],
    contextualLinks: [
      {
        href: "/artikel/kenapa-rag-tetap-salah-jawab-padahal-dokumen-ada",
        beforeId: "Kalau bot Anda sudah jalan tetapi jawabannya sering meleset padahal katalog dan SOP sudah dimasukkan, jangan buru-buru ganti model; periksa dulu lapisan kegagalannya seperti di ",
        anchorId: "diagnosis RAG salah jawab untuk chatbot dokumen",
        afterId: ", karena obat untuk dokumen basi berbeda dari obat untuk potongan yang salah ambil.",
        beforeEn: "If your bot already runs but answers often miss even though the catalog and SOPs are loaded, do not rush to swap models; check the failure layer first, as in ",
        anchorEn: "diagnosing wrong RAG answers in a document chatbot",
        afterEn: ", because the fix for stale documents differs from the fix for wrongly retrieved chunks.",
      },
    ],
  },
  "keamanan-siber-umkm": {
    process: [
      { titleId: "1. Cek celah paling berisiko", titleEn: "1. Check the riskiest gaps", descId: "Website, email, dan akun penting diperiksa; temuan diurutkan dari yang paling mungkin dipakai penyerang.", descEn: "Website, email, and key accounts checked; findings ordered by what attackers are most likely to use." },
      { titleId: "2. Latih karyawan", titleEn: "2. Train employees", descId: "Karyawan belajar mengenali phishing dan penipuan transfer dengan contoh yang dekat dengan pekerjaan mereka.", descEn: "Employees learn to spot phishing and transfer scams with examples close to their own work." },
      { titleId: "3. Pantau seperlunya", titleEn: "3. Monitor as needed", descId: "Bila servernya kritis, monitoring Wazuh ramping dipasang agar serangan berikutnya terdeteksi dini.", descEn: "If the server is critical, lean Wazuh monitoring is set up so the next attack is detected early." },
    ],
    related: [
      { href: "/audit-keamanan-website", labelId: "Audit Keamanan Website", labelEn: "Website Security Audit", descId: "Audit teknis mendalam dan hardening untuk website bisnis.", descEn: "Deep technical audit and hardening for business websites." },
      { href: "/konsultan-wazuh-siem", labelId: "Konsultan Wazuh SIEM", labelEn: "Wazuh SIEM Consultant", descId: "Implementasi monitoring keamanan open source yang ramping.", descEn: "Lean open-source security monitoring implementation." },
      { href: "/narasumber", labelId: "Narasumber AI & Cybersecurity", labelEn: "AI & Cybersecurity Speaker", descId: "Training security awareness untuk acara dan tim Anda.", descEn: "Security awareness training for your events and team." },
      { href: "/sertifikat", labelId: "Sertifikat narasumber & SOC", labelEn: "Speaker & SOC certificates", descId: "Bukti sertifikat security awareness dan SOC Analyst.", descEn: "Proof of security awareness and SOC Analyst certificates." },
    ],
    contextualLinks: [
      {
        href: "/artikel/data-yang-tidak-boleh-dimasukkan-ke-chatgpt-gemini",
        beforeId: "Risiko yang sekarang ikut masuk daftar periksa usaha kecil adalah karyawan menempel data pelanggan ke AI publik; aturan praktisnya saya tulis di ",
        anchorId: "data pelanggan dan rahasia usaha yang jangan ditempel ke AI publik",
        afterId: ", termasuk langkah pertama bila sudah terlanjur terkirim.",
        beforeEn: "A risk now on the small-business checklist is staff pasting customer data into public AI; the practical rules are in ",
        anchorEn: "customer data and business secrets that must not be pasted into public AI",
        afterEn: ", including the first steps if it has already been sent.",
      },
      {
        href: "/artikel/mfa-backup-hak-akses-urutan-keamanan-akun-bisnis",
        beforeId: "Urutan pengerjaan akunnya saya rinci di ",
        anchorId: "MFA, backup, dan hak akses: urutan mengamankan akun bisnis untuk pemula",
        afterId: " — email utama dulu, lalu akun uang, backup yang diuji pulih, dan pencabutan akses yang sudah tidak berhak.",
        beforeEn: "The account working order is detailed in ",
        anchorEn: "MFA, backups, and access rights: the order for securing business accounts",
        afterEn: " — main email first, then money accounts, a restore-tested backup, and revoking access that should no longer exist.",
      },
    ],
  },
  "otomasi-workflow-ai": {
    process: [
      { titleId: "1. Petakan workflow berulang", titleEn: "1. Map repetitive workflows", descId: "Pekerjaan salin-tempel dan laporan berulang diinventarisasi, dipilih yang dampaknya paling besar.", descEn: "Copy-paste work and repetitive reports are inventoried; the highest-impact one is chosen first." },
      { titleId: "2. Bangun & uji data nyata", titleEn: "2. Build & test with real data", descId: "Workflow AI dibangun dan diuji dengan dokumen/data Anda, titik validasi manusia ditetapkan.", descEn: "The AI workflow is built and tested with your documents/data; human validation points are set." },
      { titleId: "3. Pakai & perluas bertahap", titleEn: "3. Use & expand gradually", descId: "Tim memakai workflow baru, hasilnya dipantau, lalu otomasi diperluas ke proses berikutnya.", descEn: "The team uses the new workflow, results are monitored, then automation expands to the next process." },
    ],
    related: [
      { href: "/integrasi-ai", labelId: "Integrasi AI & Bot Otomasi Bisnis", labelEn: "AI Integration & Business Automation Bots", descId: "Bot dan workflow LLM terhubung ke data perusahaan.", descEn: "Bots and LLM workflows connected to company data." },
      { href: "/chatbot-whatsapp-ai", labelId: "Chatbot WhatsApp AI", labelEn: "WhatsApp AI Chatbot", descId: "Otomasi jawaban pelanggan di kanal WhatsApp bisnis.", descEn: "Automating customer answers on your business WhatsApp channel." },
      { href: "/pembuatan-web-app", labelId: "Pembuatan Aplikasi Web", labelEn: "Web application development", descId: "Butuh antarmuka untuk workflow-nya? Aplikasi web untuk tim Anda.", descEn: "Need an interface for the workflow? A web application for your team." },
      { href: "/artikel/integrasi-ai-generatif-aman-untuk-aplikasi-bisnis", labelId: "Artikel: Integrasi AI Generatif yang Aman", labelEn: "Article: Safe Generative AI Integration", descId: "Validasi hasil AI dan keamanan data dalam workflow.", descEn: "AI output validation and data safety in workflows." },
    ],
    contextualLink: {
      href: "/artikel/n8n-self-host-aman-kredensial-api-key",
      beforeId: "Workflow self-host menyimpan kredensial ke sistem lain, jadi keamanannya tidak berhenti di alur kerja: ",
      anchorId: "menjaga kredensial n8n self-host",
      afterId: " — kunci enkripsi, API key, dan akses admin — adalah bagian dari pekerjaan otomasi itu sendiri, bukan tambahan belakangan.",
      beforeEn: "Self-hosted workflows store credentials to other systems, so security does not stop at the flow itself: ",
      anchorEn: "guarding self-hosted n8n credentials",
      afterEn: " — the encryption key, API keys, and admin access — is part of the automation work itself, not an afterthought.",
    },
  },
  "jasa-evaluasi-llm": {
    process: [
      { titleId: "1. Sepakati rubrik & contoh", titleEn: "1. Agree rubric & examples", descId: "Kriteria penilaian dan contoh kasus tepi diselaraskan sebelum volume besar dikerjakan.", descEn: "Judging criteria and edge-case examples are aligned before large volume begins." },
      { titleId: "2. Evaluasi konsisten", titleEn: "2. Consistent evaluation", descId: "Pasangan prompt-respons dinilai dengan ketelitian faktualitas dan nuansa bahasa Indonesia.", descEn: "Prompt-response pairs judged with factuality rigor and Indonesian nuance." },
      { titleId: "3. Pola kesalahan dilaporkan", titleEn: "3. Error patterns reported", descId: "Selain skor, pola kesalahan model/anotasi dirangkum agar perbaikan berikutnya terarah.", descEn: "Beyond scores, model/annotation error patterns are summarized so fixes are targeted." },
    ],
    contextualLinks: [
      {
        href: "/artikel/llm-as-a-judge-itu-apa-kapan-penilai-ai-menyesatkan",
        beforeId: "Bila tim Anda berencana memakai AI untuk menilai AI, baca dulu ",
        anchorId: "LLM-as-a-judge itu apa dan kapan penilai AI menyesatkan",
        afterId: " — bias posisi, panjang, dan swadiri yang harus diuji sebelum skornya dipercaya.",
        beforeEn: "If your team plans to use AI to judge AI, first read ",
        anchorEn: "what LLM-as-a-judge is and when an AI judge misleads",
        afterEn: " — the position, length, and self-preference biases to test before trusting its scores.",
      },
    ],
    related: [
      { href: "/narasumber", labelId: "Undang Narasumber AI & Cybersecurity", labelEn: "Invite an AI & Cybersecurity Speaker", descId: "Seminar dan bimtek AI tools serta prompt engineering untuk acara Anda.", descEn: "AI tools and prompt engineering seminars and guidance for your event." },
      { href: "/pelatihan-prompt-engineering", labelId: "Pelatihan Prompt Engineering", labelEn: "Prompt Engineering Training", descId: "Latih tim Anda menyusun prompt yang teruji, bukan asal.", descEn: "Train your team to write tested prompts, not guesswork." },
      { href: "/proyek/promptmatrix-2-0", labelId: "Proyek PromptMatrix 2.0", labelEn: "PromptMatrix 2.0 project", descId: "Benchmarking prompt dengan perbandingan multi-LLM paralel.", descEn: "Prompt benchmarking with parallel multi-LLM comparison." },
      { href: "/proyek/glosarium-ai-ml-data", labelId: "Proyek Glosarium AI 1.410 Entri", labelEn: "AI Glossary project, 1,410 entries", descId: "Ketepatan istilah AI bahasa Indonesia yang terpublikasi.", descEn: "Published precision in Indonesian AI terminology." },
    ],
  },
};

for (const page of LANDING_PAGES) {
  Object.assign(page, LANDING_EXTRAS[page.slug]);
  page.summary = SERVICE_SUMMARIES[page.slug];
}
/** Tautan kontekstual badan untuk halaman yang belum punya (audit 23 Des 2026). */
const LANDING_CONTEXTUAL_LINKS: Record<string, LandingContextualLink> = {
  "audit-keamanan-website": {
    href: "/artikel/checklist-audit-keamanan-website",
    beforeId: "Sebelum memesan audit, gambaran pemeriksaannya bisa dibaca di ",
    anchorId: "checklist audit keamanan website: apa saja yang diperiksa",
    afterId: " — dari konfigurasi dan autentikasi sampai paparan data, supaya Anda tahu apa yang akan dicari.",
    beforeEn: "Before ordering an audit, see what gets examined in ",
    anchorEn: "the website security audit checklist",
    afterEn: " — from configuration and authentication to data exposure, so you know what will be looked for.",
  },
  "ai-trainer": {
    href: "/artikel/cara-menulis-prompt-yang-baik-contoh-praktis",
    beforeId: "Sisi prompt-nya saya tunjukkan dengan contoh nyata di ",
    anchorId: "cara menulis prompt yang baik, dari buruk jadi siap pakai",
    afterId: ": perubahan kecil pada instruksi yang membuat jawaban model jauh lebih bisa dinilai dan dipakai.",
    beforeEn: "The prompting side is shown with real examples in ",
    anchorEn: "how to write a good prompt, from bad to ready-to-use",
    afterEn: ": small instruction changes that make model answers far easier to judge and use.",
  },
  "pembuatan-website": {
    href: "/proyek/glosarium-ai-ml-data",
    beforeId: "Contoh website konten yang hidup dan terus diperbarui adalah ",
    anchorId: "Glosarium AI dengan 1.410 entri",
    afterId: " — pola yang sama dipakai untuk website profil atau katalog yang isinya Anda kelola sendiri.",
    beforeEn: "A living, continuously updated content website example is ",
    anchorEn: "the AI Glossary with 1,410 entries",
    afterEn: " — the same pattern used for profile or catalog sites whose content you manage yourself.",
  },
  "pelatihan-prompt-engineering": {
    href: "/artikel/prompt-engineering-untuk-kerja-kantor",
    beforeId: "Gambaran materi latihannya sejalan dengan ",
    anchorId: "prompt engineering untuk kerja kantor tanpa hasil asal-asalan",
    afterId: ": prompt untuk menulis, merangkum, dan menganalisis, lengkap dengan cara memeriksa hasilnya.",
    beforeEn: "The training material follows the lines of ",
    anchorEn: "prompt engineering for office work without sloppy results",
    afterEn: ": prompts for writing, summarizing, and analyzing, plus how to verify the output.",
  },
  "chatbot-whatsapp-ai": {
    href: "/artikel/chatbot-whatsapp-ai-untuk-umkm-cara-kerja-batasan",
    beforeId: "Cara kerja dan batas jujurnya saya bedah di ",
    anchorId: "chatbot WhatsApp AI untuk UMKM: cara kerja dan batasannya",
    afterId: " — kapan bot menjawab sendiri, kapan harus meneruskan ke admin, dan data apa yang perlu disiapkan.",
    beforeEn: "How it works and its honest limits are broken down in ",
    anchorEn: "AI WhatsApp chatbots for small businesses: how they work and their limits",
    afterEn: " — when the bot answers alone, when it must escalate to an admin, and what data to prepare.",
  },
  "keamanan-siber-umkm": {
    href: "/artikel/keamanan-siber-umkm-langkah-pertama",
    beforeId: "Untuk yang baru mulai, urutan paling berdampaknya ada di ",
    anchorId: "keamanan siber UMKM: langkah pertama yang paling berdampak",
    afterId: " — mulai dari akun dan kebiasaan karyawan sebelum bicara alat monitoring.",
    beforeEn: "For those just starting, the highest-impact order is in ",
    anchorEn: "cybersecurity for small businesses: the first steps that matter most",
    afterEn: " — starting with accounts and employee habits before monitoring tools.",
  },
  "jasa-evaluasi-llm": {
    href: "/artikel/evaluasi-llm-bahasa-indonesia-cara-menilai-jawaban-ai",
    beforeId: "Metode penilaiannya saya tulis terbuka di ",
    anchorId: "evaluasi LLM bahasa Indonesia: cara menilai jawaban AI secara adil dan terukur",
    afterId: " — rubrik faktualitas, instruksi, bahasa, dan keamanan yang jadi dasar kerja sama ini.",
    beforeEn: "The judging method is written openly in ",
    anchorEn: "evaluating Indonesian LLMs fairly and measurably",
    afterEn: " — the factuality, instruction, language, and safety rubric behind this service.",
  },
};

for (const page of LANDING_PAGES) {
  if (!page.contextualLink) page.contextualLink = LANDING_CONTEXTUAL_LINKS[page.slug];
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
    { questionId: "Teknologinya pakai apa? Kenapa bukan WordPress?", answerId: "Teknologi dipilih sesuai kebutuhan proyek, bukan dikunci dari awal — Next.js dan TypeScript adalah salah satu yang saya kuasai untuk sistem kerja dan aplikasi interaktif karena cepat, aman, dan punya ruang tumbuh. Untuk sekadar halaman promosi sederhana, itu akan dikatakan terus terang di awal.", questionEn: "What technology do you use? Why not WordPress?", answerEn: "The technology is chosen to fit each project rather than locked in upfront — Next.js and TypeScript are among the tools I use for work systems and interactive apps because they are fast, secure, and leave room to grow. For a simple promo page, that will be said honestly upfront." },
    { questionId: "Apakah aplikasi web-nya bisa sekalian ada fitur AI?", answerId: "Bisa — asisten, pencarian cerdas, atau otomasi di dalam aplikasi, dengan validasi hasil AI dan batasan data yang jelas.", questionEn: "Can the web app include AI features?", answerEn: "Yes — assistants, smart search, or automation inside the app, with AI output validation and clear data limits." },
  ],
  "pembuatan-website": [
    { questionId: "Domain dan hosting bagaimana?", answerId: "Bisa memakai domain/hosting yang sudah Anda punya, atau dibantu siapkan atas nama Anda sendiri agar kepemilikannya jelas. Detailnya disepakati di awal.", questionEn: "What about domain and hosting?", answerEn: "Your existing domain/hosting can be used, or setup can be assisted in your own name so ownership stays clear. Details are agreed upfront." },
    { questionId: "Apakah website-nya rapi dibuka di HP?", answerId: "Ya, tampilan dirancang untuk HP lebih dulu karena mayoritas pengunjung Indonesia membuka dari ponsel, lalu menyesuaikan ke layar besar.", questionEn: "Will the website look tidy on phones?", answerEn: "Yes, layouts are designed phone-first since most Indonesian visitors browse on mobile, then adapt to larger screens." },
  ],
  "konsultan-wazuh-siem": [
    { questionId: "Berapa lama implementasi Wazuh sampai jalan?", answerId: "Tergantung jumlah server dan log yang dihubungkan. Pemasangan dasar biasanya cepat; yang memakan waktu adalah tuning aturan deteksi agar alert-nya akurat, dan itu dikerjakan bertahap sambil monitoring sudah berjalan.", questionEn: "How long until Wazuh is up and running?", answerEn: "It depends on server count and logs connected. Basic deployment is usually quick; detection-rule tuning for accurate alerts takes longer and is done in stages while monitoring already runs." },
    { questionId: "Apakah Wazuh bisa menggantikan antivirus/EDR?", answerId: "Wazuh punya kemampuan deteksi di endpoint, tapi posisinya monitoring dan deteksi terpusat. Kebutuhan EDR khusus dibahas sesuai risiko Anda — tidak dijanjikan berlebihan.", questionEn: "Can Wazuh replace antivirus/EDR?", answerEn: "Wazuh has endpoint detection capabilities, but its role is centralized monitoring and detection. Dedicated EDR needs are discussed against your risk — no overpromising." },
  ],
  "pelatihan-prompt-engineering": [
    { questionId: "Berapa lama durasi pelatihannya?", answerId: "Menyesuaikan kebutuhan: sesi singkat untuk pengenalan, atau workshop lebih panjang dengan latihan mendalam. Durasi dan jumlah peserta dibahas di awal agar latihannya tetap efektif.", questionEn: "How long is the training?", answerEn: "It adapts to need: a short introductory session, or a longer workshop with deep practice. Duration and participant count are agreed upfront so practice stays effective." },
    { questionId: "Apakah peserta dapat materi dan contoh prompt?", answerId: "Ya. Peserta membawa pulang pola prompt siap pakai untuk pekerjaan mereka dan panduan singkat memeriksa hasil AI dengan aman.", questionEn: "Do participants get materials and prompt examples?", answerEn: "Yes. Participants take home ready-to-use prompt patterns for their work and a short guide to verifying AI output safely." },
  ],
  "chatbot-whatsapp-ai": [
    { questionId: "Kalau harga atau stok berubah, botnya bagaimana?", answerId: "Basis pengetahuan bot diperbarui mengikuti data bisnis Anda. Alur pembaruannya disepakati di awal agar bot tidak menjawab dengan data basi.", questionEn: "What if prices or stock change?", answerEn: "The bot's knowledge base is updated with your business data. The update flow is agreed upfront so the bot never answers with stale data." },
    { questionId: "Apakah bot bisa melayani di luar jam kerja?", answerId: "Bisa, itu salah satu manfaat utamanya: pertanyaan umum tetap terjawab malam hari, dan yang butuh manusia menunggu admin di jam kerja dengan catatan yang rapi.", questionEn: "Can the bot serve customers outside working hours?", answerEn: "Yes — a key benefit: common questions still get answered at night, and anything needing a human waits for the admin with tidy notes." },
  ],
  "keamanan-siber-umkm": [
    { questionId: "Apakah karyawan kami harus paham IT untuk pelatihan awareness?", answerId: "Tidak. Materinya contoh penipuan nyata yang menimpa karyawan umum — pesan palsu, tautan jebakan, permintaan transfer — dengan bahasa sehari-hari.", questionEn: "Must employees understand IT for awareness training?", answerEn: "No. Material uses real scams hitting general employees — fake messages, trap links, transfer requests — in everyday language." },
    { questionId: "Kalau akun bisnis sudah terlanjur dibobol?", answerId: "Prioritasnya menghentikan kerugian: amankan akun, ganti kata sandi, aktifkan verifikasi dua langkah, lalu periksa jejaknya. Hubungi lewat email dengan kronologi singkat.", questionEn: "What if a business account is already compromised?", answerEn: "Priority is stopping losses: secure the account, change passwords, enable two-step verification, then examine traces. Email a short chronology." },
  ],
  "otomasi-workflow-ai": [
    { questionId: "Apakah harus mengganti aplikasi yang sudah dipakai tim?", answerId: "Umumnya tidak. Otomasi menempel ke formulir, email, spreadsheet, dan sistem yang sudah jalan; yang berubah adalah pekerjaan manual di antaranya.", questionEn: "Must we replace apps the team already uses?", answerEn: "Usually not. Automation attaches to existing forms, email, spreadsheets, and systems; what changes is the manual work between them." },
    { questionId: "Data perusahaan yang diproses AI aman?", answerId: "Workflow dirancang membatasi data yang diakses AI dan memvalidasi hasilnya. Data sensitif dibahas khusus di awal sebelum otomasi dibangun.", questionEn: "Is company data processed by AI safe?", answerEn: "Workflows limit what data AI may access and validate its output. Sensitive data is discussed specifically before automation is built." },
  ],
  "jasa-evaluasi-llm": [
    { questionId: "Apakah bisa evaluasi dalam bahasa Inggris juga?", answerId: "Fokus utamanya bahasa Indonesia, dengan kemampuan bahasa Inggris profesional untuk instruksi dan rubrik. Kebutuhan dwibahasa dibahas di awal.", questionEn: "Can you also evaluate in English?", answerEn: "The main focus is Indonesian, with professional English for instructions and rubrics. Bilingual needs are discussed upfront." },
    { questionId: "Bagaimana menjaga konsistensi penilaian volume besar?", answerId: "Dengan rubrik yang disepakati, contoh kasus tepi, dan pencatatan pola kesalahan — konsistensi dijaga dari kriteria, bukan dari ingatan.", questionEn: "How is consistency kept at large volume?", answerEn: "Through an agreed rubric, edge-case examples, and error-pattern notes — consistency comes from criteria, not memory." },
  ],
};

for (const page of LANDING_PAGES) {
  page.faq = [...page.faq.slice(0, 2), ...(LANDING_EXTRA_FAQ[page.slug] ?? []), ...page.faq.slice(2)];
}


/**
 * Batasan jujur per halaman (first-hand specificity): apa yang TIDAK
 * dikerjakan/dijanjikan. Konten non-komoditas — fakta proses & batas
 * yang hanya bisa ditulis dari pengalaman sendiri.
 */
const LANDING_LIMITS: Record<string, LandingFaq> = {
  "audit-keamanan-website": { questionId: "Apa batasan audit ini?", answerId: "Audit ini pemeriksaan celah dan konfigurasi dengan laporan prioritas, bukan pentest eksploitasi mendalam ala red team dan bukan jaminan website tidak akan pernah dibobol. Bila kebutuhan Anda di luar itu, akan dikatakan terus terang dan diarahkan ke pihak yang tepat.", questionEn: "What are the limits of this audit?", answerEn: "This is a weakness and configuration audit with a prioritized report, not deep red-team exploitation testing and not a guarantee a site can never be breached. If your need goes beyond that, it will be said plainly and you will be pointed to the right party." },
  "ai-trainer": { questionId: "Apa batasan kerja sama AI Trainer ini?", answerId: "Evaluasi dan pengujian prompt dilakukan mengikuti rubrik yang disepakati; nama platform klien tidak diungkap karena pekerjaan evaluasi umumnya terikat kerahasiaan. Yang bisa ditunjukkan publik adalah rekam jejak, sertifikat narasumber, dan proyek PromptMatrix.", questionEn: "What are the limits of this AI Trainer engagement?", answerEn: "Evaluation and prompt testing follow agreed rubrics; client platform names are not disclosed because evaluation work is generally confidential. What can be shown publicly is the track record, speaker certificate, and the PromptMatrix project." },
  "integrasi-ai": { questionId: "Apa yang tidak dijanjikan integrasi AI ini?", answerId: "Tidak ada janji bot menjawab semua hal atau menggantikan admin sepenuhnya. Integrasi dirancang dengan cakupan jelas dan serah-terima manusia; di luar cakupan, bot meneruskan — bukan mengarang.", questionEn: "What does this AI integration not promise?", answerEn: "No promise that a bot answers everything or fully replaces admins. Integrations are built with clear scope and human handover; out of scope, the bot escalates — it does not make things up." },
  "pembuatan-web-app": { questionId: "Proyek seperti apa yang tidak diambil di layanan ini?", answerId: "Halaman promosi tanpa login dan tanpa data bukan aplikasi web; kebutuhan itu masuk layanan pembuatan website. Layanan ini fokus ke sistem kerja yang dipakai, dirawat, dan dikembangkan, bukan perang harga termurah.", questionEn: "What projects are not taken on in this service?", answerEn: "Promo pages without login or data are not web applications; that need belongs to the website development service. This service focuses on work systems that get used, maintained, and grown, not lowest-price wars." },
  "pembuatan-website": { questionId: "Apa batasan layanan website ini?", answerId: "Fokusnya website yang meyakinkan, cepat, dan mudah dikelola, bukan janji peringkat satu Google atau penjualan pasti naik. SEO dasar disiapkan, hasil pencarian tetap bergantung pada konten dan persaingan. Sistem login dan dashboard masuk layanan aplikasi web.", questionEn: "What are the limits of this website service?", answerEn: "The focus is a credible, fast, easy-to-manage website, not promises of Google page one or guaranteed sales growth. Basic SEO is prepared; search results still depend on content and competition. Login systems and dashboards belong to the web application service." },
  "konsultan-wazuh-siem": { questionId: "Apa batasan konsultasi Wazuh ini?", answerId: "Implementasi dan tuning Wazuh, bukan layanan managed SOC 24/7 yang mengawasi alert Anda setiap jam. Setelah serah terima, yang membaca alert adalah tim Anda dengan playbook yang disiapkan; pendampingan berkala bisa disepakati terpisah.", questionEn: "What are the limits of this Wazuh consulting?", answerEn: "Wazuh implementation and tuning, not a 24/7 managed SOC watching your alerts around the clock. After handover, your team reads alerts with the prepared playbooks; periodic support can be agreed separately." },
  "pelatihan-prompt-engineering": { questionId: "Apa batasan pelatihan ini?", answerId: "Pelatihan membuat peserta mampu menyusun dan memeriksa prompt untuk pekerjaannya, bukan menjamin hasil AI selalu benar. Pemeriksaan hasil dan keamanan data tetap diajarkan sebagai kebiasaan wajib, bukan pelengkap.", questionEn: "What are the limits of this training?", answerEn: "Training makes participants able to write and verify prompts for their work; it does not guarantee AI output is always correct. Output verification and data safety are taught as mandatory habits, not extras." },
  "chatbot-whatsapp-ai": { questionId: "Apa batasan chatbot WhatsApp ini?", answerId: "Bot menjawab dari data bisnis yang Anda berikan dan meneruskan sisanya ke admin; ia tidak menggantikan admin untuk komplain, negosiasi, atau keputusan harga khusus. Kanal resmi dan kebijakan WhatsApp yang berlaku tetap harus dipatuhi bisnis Anda.", questionEn: "What are the limits of this WhatsApp chatbot?", answerEn: "The bot answers from business data you provide and escalates the rest to an admin; it does not replace admins for complaints, negotiation, or special pricing decisions. Official channels and applicable WhatsApp policies remain your business's responsibility." },
  "keamanan-siber-umkm": { questionId: "Apa batasan layanan keamanan UMKM ini?", answerId: "Fokusnya menutup celah paling berisiko dengan langkah yang sanggup dijalankan usaha kecil, bukan kepatuhan formal ala ISO 27001 atau audit bersertifikat. Bila usaha Anda sudah butuh level itu, akan diarahkan dengan jujur.", questionEn: "What are the limits of this SME security service?", answerEn: "The focus is closing the riskiest gaps with steps a small business can actually run, not formal ISO 27001-style compliance or certified audits. If your business already needs that level, you will be pointed there honestly." },
  "otomasi-workflow-ai": { questionId: "Workflow apa yang tidak diotomasi?", answerId: "Keputusan yang menyangkut uang, data pelanggan sensitif, atau penilaian manusia tidak diotomasi penuh; AI menyiapkan, manusia menyetujui. Workflow yang polanya belum jelas juga dirapikan dulu sebelum diotomasi.", questionEn: "Which workflows are not automated?", answerEn: "Decisions involving money, sensitive customer data, or human judgment are not fully automated; AI prepares, humans approve. Workflows whose pattern is still unclear get tidied first before automation." },
  "jasa-evaluasi-llm": { questionId: "Apa batasan jasa evaluasi ini?", answerId: "Penilaian mengikuti rubrik dan perangkat platform Anda; data evaluasi klien tidak dibawa keluar atau ditampilkan publik. Yang ditawarkan adalah ketelitian penilai berpengalaman, bukan akses ke data platform mana pun.", questionEn: "What are the limits of this evaluation service?", answerEn: "Judging follows your rubric and platform tooling; client evaluation data is never taken out or shown publicly. What is offered is an experienced judge's rigor, not access to any platform's data." },
};

for (const page of LANDING_PAGES) {
  const limit = LANDING_LIMITS[page.slug];
  if (limit) page.faq = [...page.faq, limit];
}

type ServiceLink = { href: string; labelId: string; labelEn: string };
const SVC = {
  narasumber: { href: "/narasumber", labelId: "Undang Narasumber AI & Cybersecurity", labelEn: "Invite an AI & Cybersecurity Speaker" },
  audit: { href: "/audit-keamanan-website", labelId: "Jasa Audit Keamanan Website & Hardening Server", labelEn: "Website Security Audit & Server Hardening" },
  aiTrainer: { href: "/ai-trainer", labelId: "AI Trainer & LLM Evaluator Indonesia", labelEn: "Indonesian AI Trainer & LLM Evaluator" },
  integrasi: { href: "/integrasi-ai", labelId: "Jasa Integrasi AI & Bot Otomasi untuk Bisnis", labelEn: "AI Integration & Automation Bot Services" },
  website: { href: "/pembuatan-website", labelId: "Jasa Pembuatan Website untuk UMKM & Bisnis", labelEn: "Website Development for SMEs & Businesses" },
  webApp: { href: "/pembuatan-web-app", labelId: "Jasa Pembuatan Aplikasi Web", labelEn: "Web Application Development" },
  wazuh: { href: "/konsultan-wazuh-siem", labelId: "Konsultan Wazuh SIEM & Monitoring SOC", labelEn: "Wazuh SIEM Consultant & SOC Monitoring" },
  pelatihan: { href: "/pelatihan-prompt-engineering", labelId: "Pelatihan Prompt Engineering & AI Tools", labelEn: "Prompt Engineering & AI Tools Training" },
  chatbot: { href: "/chatbot-whatsapp-ai", labelId: "Jasa Chatbot WhatsApp AI untuk UMKM & Bisnis", labelEn: "WhatsApp AI Chatbot Services for SMEs & Businesses" },
  umkm: { href: "/keamanan-siber-umkm", labelId: "Keamanan Siber untuk UMKM", labelEn: "Cybersecurity for SMEs" },
  otomasi: { href: "/otomasi-workflow-ai", labelId: "Otomasi Workflow AI untuk Bisnis", labelEn: "AI Workflow Automation for Businesses" },
  evaluasi: { href: "/jasa-evaluasi-llm", labelId: "Jasa Evaluasi LLM & RLHF Bahasa Indonesia", labelEn: "Indonesian LLM Evaluation & RLHF Services" },
} satisfies Record<string, ServiceLink>;

/**
 * Peta eksplisit 17 artikel lama (sebelum artikel SEO terkurasi di
 * code-articles.ts). Slug persis menang atas tag: tag keamanan generik
 * sebelumnya menyeret artikel Gemini/integrasi/mading ke audit, dan
 * artikel dashboard halaqah ke AI trainer, sementara tiga artikel
 * web-app tidak dapat CTA sama sekali. Nilai null berarti sengaja
 * tanpa CTA layanan: Tips Freelance dibaca developer yang memulai
 * karier, bukan calon pembeli aplikasi web, jadi CTA pembuatan
 * aplikasi web di sana longgar dan menyesatkan (23 Des 2026).
 */
const ARTICLE_SERVICE_BY_SLUG: Record<string, ServiceLink | null> = {
  "panduan-ssh-untuk-mengamankan-akses-server": SVC.audit,
  "anatomi-malware-worm-replikasi-dan-mitigasi": SVC.audit,
  "arsitektur-retro-os-nextjs-15": SVC.webApp,
  "membuat-video-di-chatgpt": SVC.integrasi,
  "membuat-gambar-di-gemini-panduan-teknis-integrasi-api": SVC.integrasi,
  "anatomi-serangan-siber-web-dan-mitigasi": SVC.audit,
  "optimasi-server-actions-drizzle-orm": SVC.webApp,
  "tips-freelance-developer-pemula": null,
  "membangun-dashboard-halaqah-digitalisasi-presensi-santri-dan-evaluasi-kurikulum-taklim": SVC.otomasi,
  "studi-kasus-pojok-baca-digital-nextjs-postgresql": SVC.webApp,
  "studi-kasus-mading-online-sekolah-cms-editorial": SVC.webApp,
  "studi-kasus-sistem-kasir-umkm-offline-first": SVC.webApp,
  "integrasi-ai-generatif-aman-untuk-aplikasi-bisnis": SVC.integrasi,
  "dasar-cybersecurity-untuk-aplikasi-web-modern": SVC.audit,
  "linux-server-hardening-untuk-developer": SVC.audit,
  "windows-security-hardening-untuk-workstation-dan-server": SVC.audit,
  "macos-security-privacy-untuk-developer": SVC.audit,
  // Artikel RAG 22 Des 2026: tag "chatbot dokumen" tidak boleh membajak
  // CTA ke chatbot WhatsApp; layanan utamanya integrasi AI.
  "kenapa-rag-tetap-salah-jawab-padahal-dokumen-ada": SVC.integrasi,
};

/**
 * Layanan terkait untuk CTA di akhir artikel, berdasarkan slug/tag.
 * Mengembalikan null bila artikel tidak nyambung ke layanan mana pun.
 * Urutan aturan generik: topik spesifik (narasumber, UMKM, chatbot,
 * Wazuh, otomasi, evaluasi, pelatihan, integrasi AI, web app) sebelum
 * kata keamanan/prompt generik, agar tag pendamping tidak membajak CTA.
 */
export function serviceForArticle(slug: string, tags: string[] = []): ServiceLink | null {
  const key = slug.toLowerCase();
  if (key in ARTICLE_SERVICE_BY_SLUG) return ARTICLE_SERVICE_BY_SLUG[key];
  const hay = `${slug} ${tags.join(" ")}`.toLowerCase();
  if (/(narasumber|seminar|webinar|pembicara)/.test(hay)) return SVC.narasumber;
  if (/(keamanan.*umkm|umkm.*keamanan|security-awareness|phishing)/.test(hay)) return SVC.umkm;
  if (/(whatsapp|chatbot)/.test(hay)) return SVC.chatbot;
  if (/(wazuh|siem|soc|monitoring-keamanan)/.test(hay)) return SVC.wazuh;
  if (/(workflow|otomasi)/.test(hay)) return SVC.otomasi;
  if (/(rlhf|anotasi|evaluasi-llm)/.test(hay)) return SVC.evaluasi;
  if (/(prompt-engineering|pelatihan-ai|training-ai|bimtek)/.test(hay)) return SVC.pelatihan;
  if (/(gemini|chatgpt|integrasi-ai|generatif)/.test(hay)) return SVC.integrasi;
  if (/(nextjs|retro-os|web-app|saas|portofolio|drizzle|server-actions|mading|kasir|dashboard|pojok-baca|cms)/.test(hay)) return SVC.webApp;
  if (/(ssh|hardening|malware|serangan-siber|cybersecurity|keamanan|security)/.test(hay)) return SVC.audit;
  if (/(prompt|llm|evaluasi|ai-trainer)/.test(hay)) return SVC.aiTrainer;
  return null;
}

/**
 * Layanan terkait per proyek, disebar mengikuti topik proyeknya (maks 2 tautan
 * kontekstual per halaman detail, bukan ditumpuk di satu halaman).
 */
export function servicesForProject(slug: string): ServiceLink[] {
  const hay = slug.toLowerCase();
  // E-commerce dicek duluan: slug "aryamarket" mengandung "arya" (proyek
  // keamanan A.R.Y.A.) dan dulu ikut terseret ke CTA Wazuh.
  if (/(aryamarket|e-?commerce|marketplace|toko-?online)/.test(hay)) return [SVC.webApp, SVC.website];
  if (/(sentinel|soc|scops|(^|-)arya($|-)|a-r-y-a)/.test(hay)) return [SVC.wazuh, SVC.umkm];
  if (/(promptmatrix|prompt-matrix)/.test(hay)) return [SVC.pelatihan, SVC.evaluasi];
  if (/(glosarium|glossary)/.test(hay)) return [SVC.evaluasi, SVC.aiTrainer];
  if (/(ctf)/.test(hay)) return [SVC.audit, SVC.umkm];
  if (/(smartcv|smartexpense|job-hunter|jobhunter)/.test(hay)) return [SVC.integrasi, SVC.webApp];
  if (/(training-wbk|security-awareness)/.test(hay)) return [SVC.narasumber, SVC.audit];
  if (/(agency)/.test(hay)) return [SVC.webApp, SVC.otomasi];
  if (/(halaqah)/.test(hay)) return [SVC.otomasi, SVC.webApp];
  if (/(isp)/.test(hay)) return [SVC.webApp, SVC.otomasi];
  return [SVC.webApp];
}

export function serviceForProject(slug: string): ServiceLink {
  return servicesForProject(slug)[0];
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
