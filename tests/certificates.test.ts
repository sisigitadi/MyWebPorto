import { describe, expect, it } from "vitest";
import { CertificateSchema } from "@/lib/validations";
import { DUMMY_CERTIFICATES, type CertificateData } from "@/lib/dummy-data";
import {
  getCertificateValidityStatus,
  getPublicCredentialId,
  getVisibleCertificates,
  resolveCertificateCredentialUrl,
  resolveCertificateImageUrl,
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

describe("resolveCertificateImageUrl (sampul bawaan sertifikat sorotan)", () => {
  it("unggahan admin selalu menang atas sampul bawaan", () => {
    expect(
      resolveCertificateImageUrl({ imageUrl: "/api/media/abc", credentialId: "CSOC01112244312", title: "SOC Analyst" }),
    ).toBe("/api/media/abc");
  });

  it("memetakan ID kredensial dan judul ke sampul di public/sertifikat", () => {
    expect(resolveCertificateImageUrl({ credentialId: "039.SAINSTARA/JKT/XI/2026" })).toBe(
      "/sertifikat/narasumber-sainstara-cybersecurity.svg",
    );
    expect(resolveCertificateImageUrl({ title: "AI for Government of Indonesia Training" })).toBe(
      "/sertifikat/ai-for-government-microsoft.svg",
    );
    expect(resolveCertificateImageUrl({ title: "Penetration Testing Professional Certificate" })).toBe(
      "/sertifikat/penetration-testing-cybrary.svg",
    );
    expect(resolveCertificateImageUrl({ title: "Ubuntu Linux Professional Certificate" })).toBe(
      "/sertifikat/ubuntu-linux-canonical.svg",
    );
    expect(
      resolveCertificateImageUrl({ title: "Indonesia Cross-Sectoral Cyber Exercise (Malware Stealer Scenario)" }),
    ).toBe("/sertifikat/bssn-cyber-exercise.svg");
    expect(resolveCertificateImageUrl({ title: "Security Monitoring dengan Wazuh" })).toBe(
      "/sertifikat/security-monitoring-wazuh-taalenta.svg",
    );
    expect(
      resolveCertificateImageUrl({ title: "AI Productivity and AI API Integration for Developers" }),
    ).toBe("/sertifikat/ai-productivity-hacktiv8.svg");
    expect(resolveCertificateImageUrl({ credentialId: "Q0H7OHCHYW" })).toBe(
      "/sertifikat/ai-foundation-deep-dive-coding-studio.svg",
    );
    expect(resolveCertificateImageUrl({ credentialId: "UV2WH6HAK7" })).toBe(
      "/sertifikat/computer-systems-engineering-coding-studio.svg",
    );
    expect(resolveCertificateImageUrl({ title: "AI Foundation Deep Dive" })).toBe(
      "/sertifikat/ai-foundation-deep-dive-coding-studio.svg",
    );
    expect(resolveCertificateImageUrl({ title: "Computer Systems Engineering" })).toBe(
      "/sertifikat/computer-systems-engineering-coding-studio.svg",
    );
  });

  it("mengembalikan null untuk sertifikat tanpa sampul bawaan", () => {
    expect(resolveCertificateImageUrl({ title: "Sertifikat Tanpa Gambar Bawaan" })).toBeNull();
  });
});

describe("resolveCertificateCredentialUrl (tautan verifikasi resmi)", () => {
  it("isian admin https selalu menang", () => {
    expect(
      resolveCertificateCredentialUrl({ credentialUrl: "https://example.com/verify", credentialId: "H2J459XW3C" }),
    ).toBe("https://example.com/verify");
  });

  it("memetakan ID/judul ke halaman verifikasi resmi yang ada", () => {
    expect(resolveCertificateCredentialUrl({ credentialId: "H2J459XW3C" })).toBe(
      "https://member.codingstudio.id/certificate/H2J459XW3C",
    );
    expect(resolveCertificateCredentialUrl({ credentialId: "KN4I83H5G3" })).toBe(
      "https://member.codingstudio.id/certificate/KN4I83H5G3",
    );
    expect(resolveCertificateCredentialUrl({ title: "AI Foundation Deep Dive" })).toBe(
      "https://member.codingstudio.id/certificate/Q0H7OHCHYW",
    );
    expect(resolveCertificateCredentialUrl({ title: "Computer Systems Engineering" })).toBe(
      "https://member.codingstudio.id/certificate/UV2WH6HAK7",
    );
    expect(resolveCertificateCredentialUrl({ credentialId: "CSOC01112244312" })).toBe(
      "https://www.cyberacademy.id/certificate/CSOC01112244312",
    );
    expect(resolveCertificateCredentialUrl({ title: "Penetration Testing Professional Certificate" })).toContain(
      "linkedin.com/learning/certificates/80c5412",
    );
    expect(resolveCertificateCredentialUrl({ title: "Ubuntu Linux Professional Certificate" })).toContain(
      "linkedin.com/learning/certificates/d7176ff",
    );
  });

  it("null untuk sertifikat tanpa halaman verifikasi resmi", () => {
    expect(resolveCertificateCredentialUrl({ title: "AI for Government of Indonesia Training" })).toBeNull();
    expect(resolveCertificateCredentialUrl({ title: "Security Monitoring dengan Wazuh" })).toBeNull();
  });
});
