/**
 * Konten halaman /narasumber — narasumber AI & cybersecurity.
 *
 * Semua fakta di sini terverifikasi dari sertifikat & profil publik
 * Sigit Adi Irianto (lihat /sertifikat). Jangan menambah klaim, harga,
 * atau testimoni tanpa bukti. Modul murni (tanpa I/O) agar bisa diuji
 * dan dipakai bersama halaman (schema) + komponen tampilan.
 */

export const NARASUMBER_PATH = "/narasumber";
export const NARASUMBER_WHATSAPP = "6285117616631";
export const NARASUMBER_AGENCY_URL = "https://agency.sigitadi.id/";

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
    questionId: "Apa bukti pengalaman narasumbernya?",
    answerId:
      "Dua sertifikat narasumber resmi: Training IT Security Awareness and Cybersecurity Protection 2026 dari PT. Sainstara Media Edukasi (Hotel Fave Blok M, Jakarta, 26 November 2026) dan Bimtek Mastering AI Tools and Prompt Engineering dari PLATINDO (Zoom, 26–27 November 2025). Keduanya tercatat di halaman sertifikat sigitadi.id/sertifikat.",
    questionEn: "What proof of speaking experience is there?",
    answerEn:
      "Two official speaker certificates: IT Security Awareness and Cybersecurity Protection Training 2026 from PT. Sainstara Media Edukasi (Hotel Fave Blok M, Jakarta, 26 November 2026) and Mastering AI Tools and Prompt Engineering technical guidance from PLATINDO (Zoom, 26–27 November 2025). Both are listed at sigitadi.id/sertifikat.",
  },
  {
    questionId: "Berapa biaya mengundang sebagai narasumber?",
    answerId:
      "Biaya menyesuaikan topik, durasi, format (onsite/online), dan jumlah peserta. Hubungi via WhatsApp atau Agency Hub untuk penawaran yang sesuai kebutuhan acara Anda.",
    questionEn: "How much does it cost to book you as a speaker?",
    answerEn:
      "Fees depend on the topic, duration, format (onsite/online), and audience size. Contact via WhatsApp or the Agency Hub for a quote tailored to your event.",
  },
  {
    questionId: "Bagaimana cara mengundang atau bertanya dulu?",
    answerId:
      "Kirim pesan WhatsApp ke 6285117616631 atau mulai permintaan proyek lewat agency.sigitadi.id. Sebutkan topik, tanggal, format, dan perkiraan jumlah peserta agar balasannya cepat dan tepat.",
    questionEn: "How do I book you or ask questions first?",
    answerEn:
      "Send a WhatsApp message to 6285117616631 or start a project request at agency.sigitadi.id. Mention the topic, date, format, and expected audience size for a fast, accurate reply.",
  },
];
