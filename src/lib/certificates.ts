import type { CertificateCategory, CertificateData } from "@/lib/dummy-data";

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
    .filter((c) => c.published !== false)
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
