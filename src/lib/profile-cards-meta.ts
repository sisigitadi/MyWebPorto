/**
 * Metadata & Tipe Data untuk Kartu Detail Profil (Sigit_Profile.exe).
 * Murni tipe dan data default client-safe (TANPA dependensi server/db/fs).
 */

export interface TechCategory {
  id: string;
  title: string;
  titleEn?: string | null;
  iconName: "code" | "layout" | "server" | "shield" | "cpu" | "database";
  items: string[];
}

export interface CareerItem {
  id: string;
  period: string;
  periodEn?: string | null;
  role: string;
  roleEn?: string | null;
  company: string;
  companyEn?: string | null;
  description: string;
  descriptionEn?: string | null;
  badges: string[];
}

export interface WorkPreferences {
  statusBadge: string;
  statusBadgeEn?: string | null;
  locationTimezone: string;
  locationTimezoneEn?: string | null;
  collaborationTypes: Array<{
    title: string;
    titleEn?: string | null;
  }>;
  responseTimeSla: string;
  responseTimeSlaEn?: string | null;
  slaDescription?: string | null;
  slaDescriptionEn?: string | null;
  contactPrompt: string;
  contactPromptEn?: string | null;
}

export interface CredentialItem {
  id: string;
  title: string;
  titleEn?: string | null;
  issuer: string;
  year: string;
  badgeText?: string | null;
}

export interface EducationItem {
  institution: string;
  degree: string;
  period: string;
  location: string;
}

/**
 * Pendidikan formal pemilik situs. Admin belum punya field pendidikan,
 * jadi fakta terverifikasi ini disimpan sebagai konstanta (sumber: LinkedIn
 * pemilik, dikonfirmasi 14 Des 2026) dan dipakai bersama oleh JSON-LD
 * (alumniOf) dan llms.txt agar tidak ada salinan yang menyimpang.
 */
export const EDUCATION: EducationItem[] = [
  {
    institution: "Universitas Budi Luhur",
    degree: "Sarjana Komputer (S.Kom), Akuntansi dan Ilmu Komputer",
    period: "1996-2002",
    location: "Jakarta, Indonesia",
  },
];

/**
 * Peran yang sengaja tidak ditampilkan di publik (keputusan pemilik,
 * 14 Des 2026: daftar pengalaman publik cukup 2 kementerian + 2 swasta
 * + freelance). Data timeline di admin TIDAK dihapus; filter ini hanya
 * menyaring tampilan profil dan llms.txt agar konsisten.
 */
export function isPublicCareerItem(item: Pick<CareerItem, "role" | "company">): boolean {
  const role = item.role.trim().toLowerCase();
  const company = item.company.trim().toLowerCase();
  const hidden =
    role === "senior programmer" &&
    (company.includes("dalam negeri") || company.includes("home affairs") || company.includes("kemendagri"));
  return !hidden;
}

/**
 * Item keahlian yang sengaja tidak ditampilkan (keputusan pemilik,
 * 14 Des 2026, agar Keahlian Utama ringkas). Disaring di tampilan
 * supaya tetap berlaku walau data admin menimpa default kode.
 */
const HIDDEN_SKILL_ITEMS = new Set(["gemini api", "audit keamanan web", "fastapi", "otomasi sistem"]);
export function isPublicSkillItem(item: string): boolean {
  return !HIDDEN_SKILL_ITEMS.has(item.trim().toLowerCase());
}

export interface PhilosophyItem {
  id: string;
  principle: string;
  principleEn?: string | null;
  detail: string;
  detailEn?: string | null;
}

export interface ProfileCardsConfig {
  techStack: TechCategory[];
  careerTimeline: CareerItem[];
  workPreferences: WorkPreferences;
  credentials: CredentialItem[];
  philosophy: PhilosophyItem[];
}

/**
 * Data default lengkap yang mencerminkan profil profesional Sigit Adi Irianto.
 * Digunakan saat data belum diisi di database (tabel settings) atau sebagai fallback.
 */
export const DEFAULT_PROFILE_CARDS: ProfileCardsConfig = {
  techStack: [
    {
      id: "ai-llm",
      title: "AI & LLM",
      titleEn: "AI & LLM",
      iconName: "cpu",
      items: ["LLM Evaluation", "Prompt Engineering", "AI Workflow Automation", "n8n"],
    },
    {
      id: "cybersecurity-soc",
      title: "Cybersecurity & SOC",
      titleEn: "Cybersecurity & SOC",
      iconName: "shield",
      items: ["Wazuh SIEM", "SOC Monitoring", "Incident Response", "Linux Hardening"],
    },
    {
      id: "web-development",
      title: "Pengembangan Web",
      titleEn: "Web Development",
      iconName: "layout",
      items: ["TypeScript", "JavaScript", "Next.js", "React", "Tailwind CSS", "Node.js"],
    },
    {
      id: "infrastructure-data",
      title: "Infrastruktur & Data",
      titleEn: "Infrastructure & Data",
      iconName: "server",
      items: ["Python", "SQL", "PostgreSQL", "Docker", "Linux Server"],
    },
  ],
  // Riwayat nyata pemilik (sumber: admin/LinkedIn, terverifikasi 14 Des 2026).
  // Fallback TIDAK boleh berisi peran karangan — antislop: tanpa data fiktif.
  careerTimeline: [
    {
      id: "role-ai-trainer",
      period: "Jun 2024 - Sekarang",
      periodEn: "Jun 2024 - Present",
      role: "AI Trainer & LLM Evaluator",
      roleEn: "AI Trainer & LLM Evaluator",
      company: "Freelance - Multiple AI Evaluation Platforms",
      companyEn: "Freelance - Multiple AI Evaluation Platforms",
      description: "Evaluasi pasangan prompt-respons sejak Juni 2024: faktualitas, instruction-following, dan keamanan.",
      descriptionEn: "Evaluating prompt-response pairs since June 2024 for factuality, instruction-following, and safety.",
      badges: ["LLM Evaluation", "Prompt Engineering", "RLHF"],
    },
    {
      id: "role-web-admin-klh",
      period: "Mar - Des 2026",
      periodEn: "Mar - Dec 2026",
      role: "Web Administrator",
      roleEn: "Web Administrator",
      company: "Kementerian Lingkungan Hidup RI",
      companyEn: "Ministry of Environment, Indonesia",
      description: "Mengelola 5+ layanan web containerized dengan monitoring Wazuh SIEM dan server hardening.",
      descriptionEn: "Managed 5+ containerized web services with Wazuh SIEM monitoring and server hardening.",
      badges: ["Wazuh SIEM", "Docker", "Linux"],
    },
    {
      id: "role-soc-prospera",
      period: "Jan - Sep 2025",
      periodEn: "Jan - Sep 2025",
      role: "SOC Analyst",
      roleEn: "SOC Analyst",
      company: "PT. Prospera Consulting Engineers",
      companyEn: "PT. Prospera Consulting Engineers",
      description: "10+ playbook Incident Response dan baseline keamanan Wazuh untuk mempercepat triage dan eskalasi.",
      descriptionEn: "10+ Incident Response playbooks and Wazuh security baselines to speed up triage and escalation.",
      badges: ["SOC", "Wazuh SIEM", "Incident Response"],
    },
    {
      id: "role-incident-kemendagri",
      period: "Okt - Des 2024",
      periodEn: "Oct - Dec 2024",
      role: "Incident Handling Operational Coordinator",
      roleEn: "Incident Handling Operational Coordinator",
      company: "Kementerian Dalam Negeri RI",
      companyEn: "Ministry of Home Affairs, Indonesia",
      description: "Triage 500+ alert per hari (Wazuh SIEM dan FortiWeb WAF) dengan eskalasi insiden terstruktur.",
      descriptionEn: "Triaged 500+ alerts per day (Wazuh SIEM and FortiWeb WAF) with structured incident escalation.",
      badges: ["Wazuh SIEM", "FortiWeb WAF", "Triage"],
    },
    {
      id: "role-it-ops-ace",
      period: "Mei 2023 - Agu 2024",
      periodEn: "May 2023 - Aug 2024",
      role: "IT & Operations Manager",
      roleEn: "IT & Operations Manager",
      company: "ACE Limited (Associated Consulting Engineers)",
      companyEn: "ACE Limited (Associated Consulting Engineers)",
      description: "Operasional infrastruktur IT untuk tim 50+ orang dengan pemantauan dan pemeliharaan berkala.",
      descriptionEn: "IT infrastructure operations for a 50+ person team with monitoring and scheduled maintenance.",
      badges: ["IT Operations", "Infrastructure"],
    },
  ],
  workPreferences: {
    statusBadge: "TERSEDIA UNTUK FREELANCE, KONTRAK & KONSULTASI",
    statusBadgeEn: "AVAILABLE FOR FREELANCE, CONTRACT & CONSULTING",
    locationTimezone: "Jakarta, Indonesia (WIB // UTC+7), Siap Remote Global",
    locationTimezoneEn: "Jakarta, Indonesia (WIB // UTC+7), Global Remote Ready",
    collaborationTypes: [
      {
        title: "Pembuatan Website Profil, Landing Page & Toko Online",
        titleEn: "Company Profile, Landing Page & Online Store Websites",
      },
      {
        title: "Pembuatan Aplikasi Web, Paket MVP s.d. Lengkap",
        titleEn: "Web Application Development, MVP to Complete Packages",
      },
      {
        title: "Integrasi AI, Bot Otomasi & Sistem WhatsApp",
        titleEn: "AI Integration, Automation Bots & WhatsApp Systems",
      },
      {
        title: "Audit Keamanan Web, Hardening & Konsultasi SIEM",
        titleEn: "Web Security Audits, Hardening & SIEM Consulting",
      },
      {
        title: "Perbaikan Performa, SEO & Aksesibilitas Web",
        titleEn: "Web Performance, SEO & Accessibility Remediation",
      },
    ],
    responseTimeSla: "Respon pada Jam Kerja (Senin - Sabtu, 08:00 - 21:00 WIB)",
    responseTimeSlaEn: "Replies during business hours (Mon - Sat, 08:00 - 21:00 WIB)",
    slaDescription: "Pesan yang masuk melalui form kontak atau email x@sigitadi.id ditinjau dengan penilaian teknis langsung.",
    slaDescriptionEn: "Inquiries sent via the contact form or email to x@sigitadi.id are reviewed with direct technical feasibility feedback.",
    contactPrompt: "Tertarik berkolaborasi atau membutuhkan salinan CV resmi? Klik tombol di bawah untuk mengirim pesan langsung via formulir kontak.",
    contactPromptEn: "Interested in collaborating or need an official CV copy? Click the button below to reach out directly via the contact form.",
  },
  credentials: [
    {
      id: "cred-narasumber-cybersecurity",
      title: "Narasumber - Training IT Security Awareness and Cybersecurity Protection 2026",
      titleEn: "Speaker - IT Security Awareness and Cybersecurity Protection Training 2026",
      issuer: "PT. Sainstara Media Edukasi",
      year: "2026",
      badgeText: "NARASUMBER",
    },
    {
      id: "cred-narasumber-ai",
      title: "Narasumber - Bimbingan Teknis: Training Mastering AI Tools and Prompt Engineering",
      titleEn: "Speaker - Mastering AI Tools and Prompt Engineering Training",
      issuer: "PLATINDO Pusat Pelatihan",
      year: "2025",
      badgeText: "NARASUMBER",
    },
    {
      id: "cred-soc-analyst",
      title: "SOC Analyst",
      titleEn: "SOC Analyst",
      issuer: "Cyber Academy Indonesia",
      year: "2024",
      badgeText: "CERTIFIED",
    },
    {
      id: "cred-computer-science",
      title: "Computer Science",
      titleEn: "Computer Science",
      issuer: "Coding Studio",
      year: "2026",
      badgeText: "CERTIFIED",
    },
  ],
  philosophy: [
    {
      id: "phil-type-safety",
      principle: "Type Safety & Zero Runtime Surprises",
      principleEn: "Type Safety & Zero Runtime Surprises",
      detail: "Setiap data diverifikasi ketat sejak boundary input hingga basis data menggunakan TypeScript dan skema validasi.",
      detailEn: "Every piece of data is strictly typed and validated from input boundaries down to the database layer.",
    },
    {
      id: "phil-resilience",
      principle: "Resilient & Offline-First Design",
      principleEn: "Resilient & Offline-First Design",
      detail: "Situs harus tetap berfungsi dan informatif meskipun jaringan bermasalah atau layanan cloud pihak ketiga mengalami downtime.",
      detailEn: "The system remains functional and informative even when third-party cloud services or unstable networks occur.",
    },
    {
      id: "phil-zero-bloat",
      principle: "Zero Unnecessary Bloat",
      principleEn: "Zero Unnecessary Bloat",
      detail: "Mengutamakan solusi rekayasa native dan efisien dibandingkan menumpuk dependensi berat yang memperlambat pengalaman pengguna.",
      detailEn: "Prioritize lean, native engineering solutions over heavy dependencies that degrade visitor performance.",
    },
    {
      id: "phil-character",
      principle: "Strong Character & Accessible Craft",
      principleEn: "Strong Character & Accessible Craft",
      detail: "Desain dengan estetika retro OS yang unik dan berkarakter tanpa mengorbankan aksesibilitas, SEO, dan kontras navigasi.",
      detailEn: "Unique retro OS aesthetic and craftsmanship without sacrificing accessibility, high contrast, and SEO fidelity.",
    },
  ],
};

/**
 * Sanitizer yang memastikan input konfigurasi selalu memenuhi struktur
 * ProfileCardsConfig yang valid dan aman dari crash.
 */

/**
 * Penyelarasan taksonomi Bidang Kerja Sama (16 Des 2026): entri lama
 * gabungan "Development Web, Apps & SaaS" di DB/admin dipecah jadi
 * Pembuatan Website dan Pembuatan Aplikasi Web yang terpisah; judul lama
 * lain dipetakan ke wording default yang lebih tepat. Entri kustom admin
 * di luar pola lama dipertahankan. Idempoten.
 */
export function alignCollaborationTypes(
  items: Array<{ title: string; titleEn?: string | null }>
): Array<{ title: string; titleEn?: string | null }> {
  const defaults = DEFAULT_PROFILE_CARDS.workPreferences.collaborationTypes;
  const website = defaults[0];
  const webApp = defaults[1];
  const hasWebsite = items.some((c) => /pembuatan website/i.test(c.title));
  const hasWebApp = items.some((c) => /pembuatan aplikasi web/i.test(c.title));
  const out: Array<{ title: string; titleEn?: string | null }> = [];
  for (const item of items) {
    if (/development web|web,? apps|web apps? & saas/i.test(item.title)) {
      if (!hasWebsite) out.push({ ...website });
      if (!hasWebApp) out.push({ ...webApp });
      continue;
    }
    // Nama layanan tidak mengunci teknologi (koreksi Sigit 17 Des 2026):
    // judul lama dari DB/admin yang menyebut Next.js diganti default generik.
    if (/^pembuatan aplikasi web \(next\.js/i.test(item.title.trim())) {
      out.push({ ...webApp });
      continue;
    }
    if (/^audit & konsultasi keamanan siber$/i.test(item.title.trim())) {
      out.push({ ...defaults[3] });
      continue;
    }
    if (/^perbaikan performa, seo & aksesibilitas$/i.test(item.title.trim())) {
      out.push({ ...defaults[4] });
      continue;
    }
    out.push(item);
  }
  // Buang duplikat judul persis (mis. hasil pemetaan bertemu entri default).
  const seen = new Set<string>();
  return out.filter((c) => {
    const key = c.title.trim().toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// Klaim angka pasangan prompt-respons dilembutkan atas keputusan pemilik
// 23 Des 2026; nilai lama dari admin/DB diganti kualitatif sejak Juni 2024
// agar beranda dan llms.txt konsisten dengan badan halaman layanan.
export function softenPromptResponseClaim(value: string): string {
  return value
    .replace(/Evaluasi 1\.000\+ pasangan prompt-respons:/g, "Evaluasi pasangan prompt-respons sejak Juni 2024:")
    .replace(/Evaluated 1,000\+ prompt-response pairs/g, "Evaluating prompt-response pairs since June 2024")
    .replace(/1\.000\+ pasangan prompt-respons/g, "pasangan prompt-respons")
    .replace(/1,000\+ prompt-response pairs/g, "prompt-response pairs");
}

// Penyelarasan CV final 1 Jan 2027: nilai lama dari admin/DB tidak boleh
// menampilkan KLH berakhir Okt 2026 atau angka hasil yang belum terbukti.
export function alignCareerFact(value: string): string {
  return value
    .replace(/Mar\s*[-–—]\s*Okt\s*2026/g, "Mar–Des 2026")
    .replace(/Mar\s*[-–—]\s*Oct\s*2026/g, "Mar–Dec 2026")
    .replace(/, MTTA turun 55%/g, " untuk mempercepat triage dan eskalasi")
    .replace(/, MTTA reduced by 55%/g, " to speed up triage and escalation")
    .replace(/, respons di bawah 15 menit/g, " dengan eskalasi insiden terstruktur")
    .replace(/, response under 15 minutes/g, " with structured incident escalation")
    .replace(/Uptime infrastruktur IT 99%\+ untuk tim 50\+ orang\./g, "Operasional infrastruktur IT untuk tim 50+ orang dengan pemantauan dan pemeliharaan berkala.")
    .replace(/99%\+ IT infrastructure uptime for a 50\+ person team\./g, "IT infrastructure operations for a 50+ person team with monitoring and scheduled maintenance.");
}

export function sanitizeProfileCards(input: unknown): ProfileCardsConfig {
  if (!input || typeof input !== "object") {
    return { ...DEFAULT_PROFILE_CARDS };
  }

  const raw = input as Partial<ProfileCardsConfig>;

  return {
    techStack: Array.isArray(raw.techStack) && raw.techStack.length > 0
      ? raw.techStack.map((cat, idx) => ({
          id: String(cat?.id || `tech-${idx}`),
          title: String(cat?.title || "Kategori"),
          titleEn: cat?.titleEn ? String(cat.titleEn) : null,
          iconName: (["code", "layout", "server", "shield", "cpu", "database"].includes(cat?.iconName)
            ? cat.iconName
            : "code") as TechCategory["iconName"],
          items: Array.isArray(cat?.items) ? cat.items.map(String).filter(Boolean) : [],
        }))
      : DEFAULT_PROFILE_CARDS.techStack,

    careerTimeline: Array.isArray(raw.careerTimeline) && raw.careerTimeline.length > 0
      ? raw.careerTimeline.map((item, idx) => ({
          id: String(item?.id || `career-${idx}`),
          period: alignCareerFact(String(item?.period || "")),
          periodEn: item?.periodEn ? alignCareerFact(String(item.periodEn)) : null,
          role: String(item?.role || "Software Engineer"),
          roleEn: item?.roleEn ? String(item.roleEn) : null,
          company: String(item?.company || ""),
          companyEn: item?.companyEn ? String(item.companyEn) : null,
          description: alignCareerFact(softenPromptResponseClaim(String(item?.description || ""))),
          descriptionEn: item?.descriptionEn ? alignCareerFact(softenPromptResponseClaim(String(item.descriptionEn))) : null,
          badges: Array.isArray(item?.badges) ? item.badges.map(String).filter(Boolean) : [],
        }))
      : DEFAULT_PROFILE_CARDS.careerTimeline,

    workPreferences: raw.workPreferences && typeof raw.workPreferences === "object"
      ? {
          statusBadge: String(raw.workPreferences.statusBadge || DEFAULT_PROFILE_CARDS.workPreferences.statusBadge),
          statusBadgeEn: raw.workPreferences.statusBadgeEn ? String(raw.workPreferences.statusBadgeEn) : null,
          locationTimezone: String(raw.workPreferences.locationTimezone || DEFAULT_PROFILE_CARDS.workPreferences.locationTimezone),
          locationTimezoneEn: raw.workPreferences.locationTimezoneEn ? String(raw.workPreferences.locationTimezoneEn) : null,
          collaborationTypes: alignCollaborationTypes(
            Array.isArray(raw.workPreferences.collaborationTypes) && raw.workPreferences.collaborationTypes.length > 0
              ? raw.workPreferences.collaborationTypes.map((c) => ({
                  title: String(c?.title || ""),
                  titleEn: c?.titleEn ? String(c.titleEn) : null,
                })).filter((c) => Boolean(c.title))
              : DEFAULT_PROFILE_CARDS.workPreferences.collaborationTypes
          ),
          // Nilai lama dari admin/DB yang menjanjikan respon <2 jam atau kontak
          // WhatsApp diganti default baru (email, tanpa janji waktu respon);
          // teks kustom admin lain tetap dipertahankan.
          responseTimeSla: (() => {
            const v = String(raw.workPreferences.responseTimeSla || DEFAULT_PROFILE_CARDS.workPreferences.responseTimeSla);
            return /<\s*2\s*jam/i.test(v) ? DEFAULT_PROFILE_CARDS.workPreferences.responseTimeSla : v;
          })(),
          responseTimeSlaEn: (() => {
            const v = raw.workPreferences.responseTimeSlaEn ? String(raw.workPreferences.responseTimeSlaEn) : null;
            return v && /<\s*2\s*business hours/i.test(v)
              ? DEFAULT_PROFILE_CARDS.workPreferences.responseTimeSlaEn
              : v;
          })(),
          slaDescription: (() => {
            const v: string = raw.workPreferences.slaDescription !== undefined && raw.workPreferences.slaDescription !== null
              ? String(raw.workPreferences.slaDescription)
              : (DEFAULT_PROFILE_CARDS.workPreferences.slaDescription ?? "");
            return /whatsapp/i.test(v) ? (DEFAULT_PROFILE_CARDS.workPreferences.slaDescription ?? v) : v;
          })(),
          slaDescriptionEn: (() => {
            const v = raw.workPreferences.slaDescriptionEn ? String(raw.workPreferences.slaDescriptionEn) : null;
            return v && /whatsapp/i.test(v) ? DEFAULT_PROFILE_CARDS.workPreferences.slaDescriptionEn : v;
          })(),
          contactPrompt: String(raw.workPreferences.contactPrompt || DEFAULT_PROFILE_CARDS.workPreferences.contactPrompt),
          contactPromptEn: raw.workPreferences.contactPromptEn ? String(raw.workPreferences.contactPromptEn) : null,
        }
      : DEFAULT_PROFILE_CARDS.workPreferences,

    credentials: Array.isArray(raw.credentials) && raw.credentials.length > 0
      ? raw.credentials.map((cred, idx) => ({
          id: String(cred?.id || `cred-${idx}`),
          title: String(cred?.title || ""),
          titleEn: cred?.titleEn ? String(cred.titleEn) : null,
          issuer: String(cred?.issuer || ""),
          year: String(cred?.year || ""),
          badgeText: cred?.badgeText ? String(cred.badgeText) : null,
        }))
      : DEFAULT_PROFILE_CARDS.credentials,

    philosophy: Array.isArray(raw.philosophy) && raw.philosophy.length > 0
      ? raw.philosophy.map((phil, idx) => ({
          id: String(phil?.id || `phil-${idx}`),
          principle: String(phil?.principle || ""),
          principleEn: phil?.principleEn ? String(phil.principleEn) : null,
          detail: String(phil?.detail || ""),
          detailEn: phil?.detailEn ? String(phil.detailEn) : null,
        }))
      : DEFAULT_PROFILE_CARDS.philosophy,
  };
}
