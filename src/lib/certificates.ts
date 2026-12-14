import type { CertificateCategory, CertificateData } from "@/lib/dummy-data";
import { isPublished } from "@/lib/public-catalog";

export interface CertificateCategoryMeta {
  id: CertificateCategory;
  labelId: string;
  labelEn: string;
  shortTagId: string;
  shortTagEn: string;
  badgeClass: string;
}

export const CERTIFICATE_CATEGORY_META: Record<CertificateCategory, CertificateCategoryMeta> = {
  speaker: {
    id: "speaker",
    labelId: "Narasumber & Pembicara",
    labelEn: "Speaker & Presenter",
    shortTagId: "NARASUMBER",
    shortTagEn: "SPEAKER",
    badgeClass: "bg-[#064e3b] text-[#a7f3d0] border-[#10b981]",
  },
  competency: {
    id: "competency",
    labelId: "Kompetensi & Lisensi",
    labelEn: "Competency & License",
    shortTagId: "KOMPETENSI",
    shortTagEn: "COMPETENCY",
    badgeClass: "bg-[#1e3a8a] text-[#e0e7ff] border-[#3b82f6]",
  },
  award: {
    id: "award",
    labelId: "Penghargaan & Juri",
    labelEn: "Awards & Judge",
    shortTagId: "PENGHARGAAN",
    shortTagEn: "AWARD",
    badgeClass: "bg-[#78350f] text-[#fde68a] border-[#f59e0b]",
  },
  training: {
    id: "training",
    labelId: "Pelatihan & Kursus",
    labelEn: "Training & Course",
    shortTagId: "PELATIHAN",
    shortTagEn: "TRAINING",
    badgeClass: "bg-[var(--vt-chrome)] text-[var(--vt-ink)] border-[var(--vt-edge-lo-2)]",
  },
};

export function normalizeCertificateCategory(raw?: string | null): CertificateCategory {
  if (raw === "speaker" || raw === "competency" || raw === "award" || raw === "training") {
    return raw;
  }
  return "competency";
}

/**
 * Mengembalikan sertifikat terbit terurut berdasarkan sorotan (featured),
 * urutan manual (order), lalu tanggal terbit terbaru.
 */
export function getVisibleCertificates(certs: CertificateData[] | null | undefined): CertificateData[] {
  if (!Array.isArray(certs)) return [];
  return [...certs]
    .filter(isPublished)
    .sort((a, b) => {
      const featDiff = Number(Boolean(b.featured)) - Number(Boolean(a.featured));
      if (featDiff !== 0) return featDiff;
      const orderDiff = (a.order ?? 0) - (b.order ?? 0);
      if (orderDiff !== 0) return orderDiff;
      return (b.issuedDate || "").localeCompare(a.issuedDate || "");
    });
}

/**
 * Single source of truth untuk privasi nomor kredensial:
 * mengembalikan ID hanya bila pemilik secara eksplisit mengaktifkan `showCredentialId`.
 */
export function getPublicCredentialId(
  cert: Pick<CertificateData, "credentialId" | "showCredentialId">
): string | null {
  if (!cert.showCredentialId) return null;
  const trimmed = cert.credentialId?.trim();
  return trimmed ? trimmed : null;
}

export type CertificateValidityStatus = "lifetime" | "active" | "expired";

/**
 * Evaluasi status masa berlaku sertifikat berdasarkan `expiryDate` (YYYY-MM atau YYYY-MM-DD).
 */
export function getCertificateValidityStatus(
  expiryDate?: string | null,
  now: Date = new Date()
): CertificateValidityStatus {
  const clean = expiryDate?.trim();
  if (!clean) return "lifetime";

  const match = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/.exec(clean);
  if (!match) return "active";

  const year = Number(match[1]);
  const month = match[2] ? Number(match[2]) : 12;
  const day = match[3] ? Number(match[3]) : new Date(Date.UTC(year, month, 0)).getUTCDate();
  const expiryEnd = Date.UTC(year, month - 1, day, 23, 59, 59, 999);

  return now.getTime() > expiryEnd ? "expired" : "active";
}

/**
 * Gambar bawaan sertifikat (public/sertifikat/*.svg).
 * Dipakai hanya bila imageUrl dari admin kosong; unggahan admin selalu menang.
 * Semua gambar adalah sertifikat asli dari PDF/media resmi pemilik,
 * termasuk empat sertifikat Coding Studio.
 */
const CERTIFICATE_COVER_BY_CREDENTIAL_ID: Record<string, string> = {
  "039.SAINSTARA/JKT/XI/2026": "/sertifikat/narasumber-sainstara-cybersecurity.svg",
  "11.127/ZOOM/PLATINDO/XI/2025": "/sertifikat/narasumber-platindo-mastering-ai.svg",
  CSOC01112244312: "/sertifikat/soc-analyst-cyber-academy.svg",
  H2J459XW3C: "/sertifikat/computer-science-coding-studio.svg",
  KN4I83H5G3: "/sertifikat/ai-workflow-automation-coding-studio.svg",
  Q0H7OHCHYW: "/sertifikat/ai-foundation-deep-dive-coding-studio.svg",
  UV2WH6HAK7: "/sertifikat/computer-systems-engineering-coding-studio.svg",
  "80c541206a1d1ad728fe37874531a5b6b50c84436b48b1fbbe3f19f16b70194f":
    "/sertifikat/penetration-testing-cybrary.svg",
  "d7176ff8dea5b115130b95434e283a311c6cca37251cecf5f7d49fc46e7b7cb1":
    "/sertifikat/ubuntu-linux-canonical.svg",
  "SERT.13183/BSSN/D2/PS.02.02/10/2024": "/sertifikat/bssn-cyber-exercise.svg",
  "43515/SRT-W/TLNT-0/X/2024": "/sertifikat/security-monitoring-wazuh-taalenta.svg",
};

const CERTIFICATE_COVER_BY_TITLE: Array<{ match: string; imageUrl: string }> = [
  { match: "it security awareness", imageUrl: "/sertifikat/narasumber-sainstara-cybersecurity.svg" },
  { match: "mastering ai tools", imageUrl: "/sertifikat/narasumber-platindo-mastering-ai.svg" },
  { match: "soc analyst", imageUrl: "/sertifikat/soc-analyst-cyber-academy.svg" },
  { match: "computer science", imageUrl: "/sertifikat/computer-science-coding-studio.svg" },
  { match: "ai workflow automation", imageUrl: "/sertifikat/ai-workflow-automation-coding-studio.svg" },
  { match: "ai foundation deep dive", imageUrl: "/sertifikat/ai-foundation-deep-dive-coding-studio.svg" },
  {
    match: "computer systems engineering",
    imageUrl: "/sertifikat/computer-systems-engineering-coding-studio.svg",
  },
  { match: "ai for government", imageUrl: "/sertifikat/ai-for-government-microsoft.svg" },
  { match: "penetration testing", imageUrl: "/sertifikat/penetration-testing-cybrary.svg" },
  { match: "ubuntu linux", imageUrl: "/sertifikat/ubuntu-linux-canonical.svg" },
  { match: "cyber exercise", imageUrl: "/sertifikat/bssn-cyber-exercise.svg" },
  { match: "security monitoring dengan wazuh", imageUrl: "/sertifikat/security-monitoring-wazuh-taalenta.svg" },
  { match: "ai productivity", imageUrl: "/sertifikat/ai-productivity-hacktiv8.svg" },
];

export function resolveCertificateImageUrl(cert: {
  imageUrl?: string | null;
  credentialId?: string | null;
  title?: string | null;
}): string | null {
  const existing = cert.imageUrl?.trim();
  if (existing) return existing;
  const credentialId = cert.credentialId?.trim();
  if (credentialId && CERTIFICATE_COVER_BY_CREDENTIAL_ID[credentialId]) {
    return CERTIFICATE_COVER_BY_CREDENTIAL_ID[credentialId];
  }
  const title = (cert.title || "").toLowerCase();
  const byTitle = CERTIFICATE_COVER_BY_TITLE.find((entry) => title.includes(entry.match));
  return byTitle ? byTitle.imageUrl : null;
}

/**
 * Tautan verifikasi resmi bawaan, hanya untuk sertifikat yang halaman
 * verifikasi publiknya memang ada. Dipakai bila credentialUrl admin kosong;
 * isian admin selalu menang. Sertifikat tanpa halaman verifikasi resmi
 * (narasumber, BSSN, Wazuh/Taalenta, Hacktiv8, Microsoft) sengaja tidak
 * diberi tautan karangan.
 */
const CERTIFICATE_CREDENTIAL_URL_BY_ID: Record<string, string> = {
  H2J459XW3C: "https://member.codingstudio.id/certificate/H2J459XW3C",
  KN4I83H5G3: "https://member.codingstudio.id/certificate/KN4I83H5G3",
  Q0H7OHCHYW: "https://member.codingstudio.id/certificate/Q0H7OHCHYW",
  UV2WH6HAK7: "https://member.codingstudio.id/certificate/UV2WH6HAK7",
  CSOC01112244312: "https://www.cyberacademy.id/certificate/CSOC01112244312",
  "80c541206a1d1ad728fe37874531a5b6b50c84436b48b1fbbe3f19f16b70194f":
    "https://www.linkedin.com/learning/certificates/80c541206a1d1ad728fe37874531a5b6b50c84436b48b1fbbe3f19f16b70194f",
  "d7176ff8dea5b115130b95434e283a311c6cca37251cecf5f7d49fc46e7b7cb1":
    "https://www.linkedin.com/learning/certificates/d7176ff8dea5b115130b95434e283a311c6cca37251cecf5f7d49fc46e7b7cb1",
};

const CERTIFICATE_CREDENTIAL_URL_BY_TITLE: Array<{ match: string; credentialUrl: string }> = [
  { match: "computer science", credentialUrl: "https://member.codingstudio.id/certificate/H2J459XW3C" },
  { match: "ai workflow automation", credentialUrl: "https://member.codingstudio.id/certificate/KN4I83H5G3" },
  { match: "ai foundation deep dive", credentialUrl: "https://member.codingstudio.id/certificate/Q0H7OHCHYW" },
  {
    match: "computer systems engineering",
    credentialUrl: "https://member.codingstudio.id/certificate/UV2WH6HAK7",
  },
  { match: "soc analyst", credentialUrl: "https://www.cyberacademy.id/certificate/CSOC01112244312" },
  {
    match: "penetration testing",
    credentialUrl:
      "https://www.linkedin.com/learning/certificates/80c541206a1d1ad728fe37874531a5b6b50c84436b48b1fbbe3f19f16b70194f",
  },
  {
    match: "ubuntu linux",
    credentialUrl:
      "https://www.linkedin.com/learning/certificates/d7176ff8dea5b115130b95434e283a311c6cca37251cecf5f7d49fc46e7b7cb1",
  },
];

export function resolveCertificateCredentialUrl(cert: {
  credentialUrl?: string | null;
  credentialId?: string | null;
  title?: string | null;
}): string | null {
  const existing = cert.credentialUrl?.trim();
  if (existing && /^https:\/\//i.test(existing)) return existing;
  const credentialId = cert.credentialId?.trim();
  if (credentialId && CERTIFICATE_CREDENTIAL_URL_BY_ID[credentialId]) {
    return CERTIFICATE_CREDENTIAL_URL_BY_ID[credentialId];
  }
  const title = (cert.title || "").toLowerCase();
  const byTitle = CERTIFICATE_CREDENTIAL_URL_BY_TITLE.find((entry) => title.includes(entry.match));
  return byTitle ? byTitle.credentialUrl : null;
}
