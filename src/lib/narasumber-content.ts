/**
 * Konten halaman /narasumber — narasumber AI & cybersecurity.
 *
 * Semua fakta di sini terverifikasi dari sertifikat & profil publik
 * Sigit Adi Irianto (lihat /sertifikat). Jangan menambah klaim, harga,
 * atau testimoni tanpa bukti. Modul murni (tanpa I/O) agar bisa diuji
 * dan dipakai bersama halaman (schema) + komponen tampilan.
 */

export const NARASUMBER_PATH = "/narasumber";
export const NARASUMBER_EMAIL = "x@sigitadi.id";
export const NARASUMBER_AGENCY_URL = "https://agency.sigitadi.id/?layanan=narasumber";

export interface NarasumberTopic {
  titleId: string;
  titleEn: string;
  descId: string;
  descEn: string;
}

export const NARASUMBER_TOPICS: NarasumberTopic[] = [
  {
    titleId: "Mastering AI Tools & Prompt Engineering",
    titleEn: "Mastering AI Tools & Prompt Engineering",
    descId:
      "Bimtek dan training praktis memakai AI tools untuk kerja harian: menyusun prompt yang efektif, memeriksa hasil AI, dan menerapkannya ke tugas nyata peserta.",
    descEn:
      "Hands-on training on using AI tools for daily work: writing effective prompts, verifying AI output, and applying it to participants' real tasks.",
  },
  {
    titleId: "IT Security Awareness & Cybersecurity Protection",
    titleEn: "IT Security Awareness & Cybersecurity Protection",
    descId:
      "Training kesadaran keamanan untuk karyawan dan institusi: mengenali phishing dan serangan siber umum, kebiasaan aman, dan langkah pertama saat insiden terjadi.",
    descEn:
      "Security awareness training for employees and institutions: spotting phishing and common cyber attacks, safe habits, and first steps when an incident happens.",
  },
  {
    titleId: "AI Trainer & LLM Evaluator: Di Balik Layar",
    titleEn: "AI Trainer & LLM Evaluator: Behind the Scenes",
    descId:
      "Pengalaman mengevaluasi 1.000+ pasangan prompt-respons sejak Juni 2024: bagaimana kualitas jawaban AI dinilai, dan apa yang membuat prompt berhasil atau gagal.",
    descEn:
      "Experience evaluating 1,000+ prompt-response pairs since June 2024: how AI answer quality is judged, and what makes a prompt succeed or fail.",
  },
  {
    titleId: "SOC & Wazuh SIEM untuk Pemula",
    titleEn: "SOC & Wazuh SIEM for Beginners",
    descId:
      "Pengenalan Security Operations Center dan monitoring Wazuh SIEM dari pengalaman SOC Analyst: triage alert, playbook incident response, dan baseline keamanan.",
    descEn:
      "An introduction to Security Operations Centers and Wazuh SIEM monitoring from SOC Analyst experience: alert triage, incident response playbooks, and security baselines.",
  },
];

export interface NarasumberProof {
  titleId: string;
  titleEn: string;
  issuer: string;
  detailId: string;
  detailEn: string;
}

export const NARASUMBER_PROOF: NarasumberProof[] = [
  {
    titleId: "Narasumber — Training IT Security Awareness and Cybersecurity Protection 2026",
    titleEn: "Speaker — IT Security Awareness and Cybersecurity Protection Training 2026",
    issuer: "PT. Sainstara Media Edukasi",
    detailId: "Hotel Fave Blok M, Jakarta · 26 November 2026",
    detailEn: "Hotel Fave Blok M, Jakarta · 26 November 2026",
  },
  {
    titleId: "Narasumber — Bimbingan Teknis: Training Mastering AI Tools and Prompt Engineering",
    titleEn: "Speaker — Technical Guidance: Mastering AI Tools and Prompt Engineering Training",
    issuer: "PLATINDO Pusat Pelatihan",
    detailId: "Zoom · 26–27 November 2025",
    detailEn: "Zoom · 26–27 November 2025",
  },
];

export const NARASUMBER_ANSWER_ID =
  "Saya membawakan materi dan training AI tools, prompt engineering, dan IT security awareness untuk perusahaan, kampus, dan institusi — onsite di Jakarta dan Tangerang, atau online via Zoom. Sehari-hari saya bekerja sebagai AI Trainer & LLM Evaluator sejak Juni 2024 dengan pengalaman SOC Analyst memakai Wazuh SIEM, jadi materinya datang dari praktik, bukan cuma teori. Dua sertifikat narasumber resmi mencatatnya: PT. Sainstara Media Edukasi (Jakarta, November 2026) dan PLATINDO (Zoom, November 2025).";
export const NARASUMBER_ANSWER_EN =
  "I speak and train on AI tools, prompt engineering, and IT security awareness for companies, campuses, and institutions — onsite in Jakarta and Tangerang, or online via Zoom. Day to day I work as an AI Trainer & LLM Evaluator (since June 2024) with SOC Analyst experience on Wazuh SIEM, so the material comes from practice, not just theory. Two official speaker certificates record it: PT. Sainstara Media Edukasi (Jakarta, November 2026) and PLATINDO (Zoom, November 2025).";

export const NARASUMBER_PROCESS = [
  { titleId: "1. Diskusi kebutuhan", titleEn: "1. Discuss your needs", descId: "Topik, audiens, tanggal, dan format dibahas via email agar materi tepat sasaran.", descEn: "Topic, audience, date, and format are discussed by email so the material fits." },
  { titleId: "2. Materi disesuaikan", titleEn: "2. Tailored material", descId: "Contoh dan latihan disesuaikan level peserta, dari karyawan umum sampai tim IT.", descEn: "Examples and exercises are matched to participant level, from general employees to IT teams." },
  { titleId: "3. Sesi & tanya jawab", titleEn: "3. Session & Q&A", descId: "Penyampaian praktis dengan sesi tanya jawab; peserta pulang membawa langkah yang bisa langsung dipakai.", descEn: "Practical delivery with Q&A; participants leave with steps they can use immediately." },
];

/** Tautan kontekstual di bagian bukti: media latihan yang benar-benar dipakai. */
export const NARASUMBER_CONTEXTUAL_LINK = {
  href: "/proyek/training-wbk",
  beforeId: "Media latihannya bukan hanya slide: peserta berlatih langsung memakai ",
  anchorId: "portal simulasi IT security awareness yang saya gunakan saat training",
  afterId: ", dengan 10 modul dan 10 lab simulasi yang berjalan penuh di browser peserta.",
  beforeEn: "The training media is not just slides: participants practise hands-on with ",
  anchorEn: "the IT security awareness simulation portal I use when training",
  afterEn: ", with 10 modules and 10 simulation labs running entirely in the participant's browser.",
};

export const NARASUMBER_RELATED = [
  { href: "/sertifikat", labelId: "Sertifikat narasumber & kredensial", labelEn: "Speaker certificates & credentials", descId: "Dua sertifikat narasumber resmi beserta kredensial lain.", descEn: "Two official speaker certificates plus other credentials." },
  { href: "/ai-trainer", labelId: "AI Trainer & LLM Evaluator", labelEn: "AI Trainer & LLM Evaluator", descId: "Pekerjaan harian di balik materi AI yang dibawakan.", descEn: "The daily work behind the AI material he teaches." },
  { href: "/audit-keamanan-website", labelId: "Audit Keamanan Website & Wazuh SIEM", labelEn: "Website Security Audit & Wazuh SIEM", descId: "Praktik keamanan siber di luar ruang training.", descEn: "Cybersecurity practice beyond the training room." },
];

export interface NarasumberFaq {
  questionId: string;
  answerId: string;
  questionEn: string;
  answerEn: string;
}

export const NARASUMBER_FAQ: NarasumberFaq[] = [
  {
    questionId: "Topik apa saja yang bisa dibawakan sebagai narasumber?",
    answerId:
      "Empat topik utama: Mastering AI Tools & Prompt Engineering, IT Security Awareness & Cybersecurity Protection, pengalaman AI Trainer & LLM Evaluator, serta pengenalan SOC & Wazuh SIEM. Materi bisa disesuaikan dengan audiens, dari karyawan, mahasiswa, sampai tim IT.",
    questionEn: "What topics can you speak on?",
    answerEn:
      "Four main topics: Mastering AI Tools & Prompt Engineering, IT Security Awareness & Cybersecurity Protection, AI Trainer & LLM Evaluator experience, and an introduction to SOC & Wazuh SIEM. Material can be tailored to the audience, from employees and students to IT teams.",
  },
  {
    questionId: "Apakah bisa onsite di Jakarta dan Tangerang, atau harus online?",
    answerId:
      "Keduanya bisa. Onsite untuk Jakarta dan Tangerang, dan online via Zoom untuk peserta di kota lain — format bimtek AI Tools sebelumnya juga dibawakan via Zoom selama dua hari.",
    questionEn: "Can you speak onsite in Jakarta and Tangerang, or only online?",
    answerEn:
      "Both are possible. Onsite in Jakarta and Tangerang, and online via Zoom for other cities — the previous AI Tools technical guidance was delivered via Zoom over two days.",
  },
  {
    questionId: "Apa bukti pengalaman saya sebagai narasumber?",
    answerId:
      "Dua sertifikat narasumber resmi: Training IT Security Awareness and Cybersecurity Protection 2026 dari PT. Sainstara Media Edukasi (Hotel Fave Blok M, Jakarta, 26 November 2026) dan Bimtek Mastering AI Tools and Prompt Engineering dari PLATINDO (Zoom, 26–27 November 2025). Keduanya tercatat di halaman sertifikat sigitadi.id/sertifikat.",
    questionEn: "What proof of speaking experience is there?",
    answerEn:
      "Two official speaker certificates: IT Security Awareness and Cybersecurity Protection Training 2026 from PT. Sainstara Media Edukasi (Hotel Fave Blok M, Jakarta, 26 November 2026) and Mastering AI Tools and Prompt Engineering technical guidance from PLATINDO (Zoom, 26–27 November 2025). Both are listed at sigitadi.id/sertifikat.",
  },
  {
    questionId: "Berapa biaya mengundang sebagai narasumber?",
    answerId:
      "Biaya menyesuaikan topik, durasi, format (onsite/online), dan jumlah peserta. Kirim email ke x@sigitadi.id atau hubungi lewat Agency Hub untuk penawaran yang sesuai kebutuhan acara Anda.",
    questionEn: "How much does it cost to book you as a speaker?",
    answerEn:
      "Fees depend on the topic, duration, format (onsite/online), and audience size. Email x@sigitadi.id or contact via the Agency Hub for a quote tailored to your event.",
  },
  {
    questionId: "Bagaimana cara mengundang atau bertanya dulu?",
    answerId:
      "Kirim email ke x@sigitadi.id atau mulai permintaan proyek lewat agency.sigitadi.id. Sebutkan topik, tanggal, format, dan perkiraan jumlah peserta agar balasannya cepat dan tepat.",
    questionEn: "How do I book you or ask questions first?",
    answerEn:
      "Email x@sigitadi.id or start a project request at agency.sigitadi.id. Mention the topic, date, format, and expected audience size for a fast, accurate reply.",
  },
  {
    questionId: "Berapa lama durasi sesinya, dan apakah ada praktik langsung?",
    answerId: "Durasi menyesuaikan acara: seminar singkat, workshop setengah/penuh hari, sampai bimtek dua hari seperti yang pernah dibawakan via Zoom. Untuk topik AI tools, peserta praktik langsung menyusun dan memeriksa prompt, bukan hanya mendengar teori.",
    questionEn: "How long are sessions, and is there hands-on practice?",
    answerEn: "Duration fits the event: a short seminar, a half/full-day workshop, or two-day technical guidance like the Zoom session already delivered. For AI tools topics, participants practice writing and checking prompts, not just hear theory.",
  },
  {
    questionId: "Apakah materi bisa disesuaikan dengan industri kami?",
    answerId: "Bisa. Contoh kasus dan latihan disesuaikan dengan konteks peserta — misalnya karyawan umum, mahasiswa, atau tim IT — dan dibahas sebelum hari-H agar relevan.",
    questionEn: "Can the material be tailored to our industry?",
    answerEn: "Yes. Cases and exercises are matched to the audience context — general employees, students, or IT teams — and agreed before the day so they stay relevant.",
  },
];
