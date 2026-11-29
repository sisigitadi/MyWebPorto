import { describe, expect, it } from "vitest";
import { CertificateSchema } from "@/lib/validations";
import { DUMMY_CERTIFICATES, type CertificateData } from "@/lib/dummy-data";
import {
  getCertificateValidityStatus,
  getPublicCredentialId,
  getVisibleCertificates,
} from "@/lib/certificates";

describe("DUMMY_CERTIFICATES (Antislop R-38 honesty gate)", () => {
  it("kosong secara default — tidak ada klaim sertifikat fiktif", () => {
    expect(DUMMY_CERTIFICATES).toEqual([]);
  });
});

describe("CertificateSchema", () => {
  it("menerima sertifikat narasumber & kompetensi yang valid", () => {
    const speaker = CertificateSchema.safeParse({
      title: "Narasumber Seminar Keamanan Web",
      slug: "narasumber-seminar-keamanan-web",
      category: "speaker",
      role: "Narasumber Utama",
      issuer: "Fakultas Ilmu Komputer",
      eventName: "Tech Talk 2025",
      topic: "Web App Hardening",
      issuedDate: "2025-11",
      showCredentialId: false,
      credentialUrl: "https://example.com/verify/123",
      imageUrl: "/api/media/97d87474-b119-4f87-b2fe-ccbeaa2b5a35",
      featured: true,
      published: true,
    });
    expect(speaker.success).toBe(true);
  });

  it("menolak kategori asing dan URL berbahaya (javascript:)", () => {
    const badCat = CertificateSchema.safeParse({
      title: "Sertifikat Uji",
      slug: "sertifikat-uji",
      category: "unknown_cat",
      issuer: "Lembaga Uji",
      issuedDate: "2025",
    });
    expect(badCat.success).toBe(false);

    const badUrl = CertificateSchema.safeParse({
      title: "Sertifikat Uji",
      slug: "sertifikat-uji",
      category: "competency",
      issuer: "BNSP",
      issuedDate: "2025",
      credentialUrl: "javascript:alert(1)",
    });
    expect(badUrl.success).toBe(false);
  });
});

describe("getPublicCredentialId (kontrol privasi ID kredensial)", () => {
  it("mengembalikan null saat showCredentialId = false", () => {
    expect(getPublicCredentialId({ credentialId: "BNSP-12345", showCredentialId: false })).toBeNull();
  });

  it("mengembalikan ID ter-trim saat showCredentialId = true", () => {
    expect(getPublicCredentialId({ credentialId: "  BNSP-12345  ", showCredentialId: true })).toBe("BNSP-12345");
  });
});

describe("getVisibleCertificates & getCertificateValidityStatus", () => {
  const sample: CertificateData[] = [
    {
      id: "1",
      slug: "draft-cert",
      title: "Draft",
      category: "training",
      issuer: "Org",
      issuedDate: "2025-01",
      showCredentialId: false,
      featured: true,
      published: false,
      order: 1,
    },
    {
      id: "2",
      slug: "normal-cert",
      title: "Normal",
      category: "training",
      issuer: "Org",
      issuedDate: "2025-05",
      showCredentialId: false,
      featured: false,
      published: true,
      order: 1,
    },
    {
      id: "3",
      slug: "featured-cert",
      title: "Featured",
      category: "speaker",
      issuer: "Org",
      issuedDate: "2024-11",
      showCredentialId: false,
      featured: true,
      published: true,
      order: 2,
    },
  ];

  it("membuang item draft dan menempatkan featured di depan", () => {
    const visible = getVisibleCertificates(sample);
    expect(visible.map((c) => c.id)).toEqual(["3", "2"]);
  });

  it("mengevaluasi masa berlaku seumur hidup, aktif, dan kedaluwarsa", () => {
    const ref = new Date("2026-06-15T00:00:00Z");
    expect(getCertificateValidityStatus(null, ref)).toBe("lifetime");
    expect(getCertificateValidityStatus("2027-01", ref)).toBe("active");
    expect(getCertificateValidityStatus("2025-12", ref)).toBe("expired");
  });
});
