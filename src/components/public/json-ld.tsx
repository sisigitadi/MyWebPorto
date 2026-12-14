import { CertificateData, ProfileData } from "@/lib/dummy-data";
import { safeJsonLd } from "@/lib/json-ld";
import { normalizeDisplayName, SITE_BRAND } from "@/lib/seo-config";
import { canonicalBaseUrl } from "@/lib/canonical-host";
import { EDUCATION } from "@/lib/profile-cards-meta";
import { isPublished } from "@/lib/public-catalog";

export function JsonLdSchema({
  profile,
  certificates = [],
  scope,
}: {
  profile: ProfileData;
  certificates?: CertificateData[];
  scope: "site" | "home";
}) {
  const baseUrl = canonicalBaseUrl();
  const displayName = normalizeDisplayName(profile.name);

  const personId = `${baseUrl}/#sigitadi`;
  const websiteId = `${baseUrl}/#website`;

  // Schema.org image harus URL absolut agar validator Google & crawler sosial
  // bisa mengambilnya. avatarUrl bisa berupa path relatif (/api/media/<id>
  // atau legacy /uploads/...) — lengkapi dengan baseUrl, kecuali sudah http(s).
  const avatarAbsolute = profile.avatarUrl
    ? /^https?:\/\//i.test(profile.avatarUrl)
      ? profile.avatarUrl
      : `${baseUrl}${profile.avatarUrl.startsWith("/") ? "" : "/"}${profile.avatarUrl}`
    : `${baseUrl}/opengraph-image`;

  const publishedCertificates = (certificates || []).filter(isPublished);

  const hasCredential = publishedCertificates
    .filter((c) => c.category === "competency" || c.category === "training")
    .map((c) => ({
      "@type": "EducationalOccupationalCredential",
      name: c.title,
      credentialCategory: c.category === "competency" ? "Competency Certification" : "Training Certificate",
      recognizedBy: {
        "@type": "Organization",
        name: c.issuer,
      },
      dateCreated: c.issuedDate,
      ...(c.credentialUrl ? { url: c.credentialUrl } : {}),
    }));

  const awards = publishedCertificates
    .filter((c) => c.category === "speaker" || c.category === "award")
    .map((c) => `${c.role ? `${c.role} - ` : ""}${c.title} (${c.issuer}, ${c.issuedDate})`);

  // 1. Person Schema (E-E-A-T Authority Entity)
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": personId,
    name: displayName,
    jobTitle: profile.headline || "Artificial Intelligence | Cybersecurity",
    description: profile.bio,
    image: avatarAbsolute,
    url: baseUrl,
    email: profile.email ? `mailto:${profile.email}` : undefined,
    // Tanpa telephone: nomor WhatsApp hanya tampil di kontak homepage,
    // bukan di structured data yang ikut ke semua halaman (termasuk layanan).
    address: {
      "@type": "PostalAddress",
      addressLocality: profile.location || "Jakarta",
      addressCountry: "ID",
    },
    sameAs: [
      profile.socialLinks?.github,
      profile.socialLinks?.linkedin,
      profile.socialLinks?.instagram,
      profile.socialLinks?.twitter,
      profile.socialLinks?.medium,
      profile.socialLinks?.youtube,
      profile.socialLinks?.tiktok,
      profile.socialLinks?.telegram,
      profile.socialLinks?.facebook,
      profile.socialLinks?.discord,
      profile.socialLinks?.slack,
      profile.socialLinks?.reddit,
      profile.socialLinks?.portfolio,
    ].filter(Boolean),
    knowsAbout: [
      "Web Development",
      "Full Stack Engineering",
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Node.js",
      "PostgreSQL",
      "Cloud Architecture",
      "Artificial Intelligence & LLMs",
      ...(profile.skills || []),
    ],
    // Pendidikan formal (konstanta terverifikasi; admin belum punya field-nya).
    alumniOf: EDUCATION.map((e) => ({
      "@type": "CollegeOrUniversity",
      name: e.institution,
      address: {
        "@type": "PostalAddress",
        addressLocality: e.location.split(",")[0].trim(),
        addressCountry: "ID",
      },
    })),
    ...(hasCredential.length > 0 ? { hasCredential } : {}),
    ...(awards.length > 0 ? { award: awards } : {}),
    worksFor: {
      "@type": "Organization",
      name: "Freelance & Independent Creator",
    },
  };

  // 2. ProfilePage Schema (Google Search 2024+ Rich Result Standard)
  const profilePageSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${baseUrl}/#webpage`,
    url: baseUrl,
    name: `${displayName} - Portofolio & Workstation`,
    isPartOf: {
      "@type": "WebSite",
      "@id": websiteId,
      name: SITE_BRAND,
      url: baseUrl,
    },
    mainEntity: {
      "@id": personId,
    },
    description: profile.bio,
    inLanguage: ["id-ID", "en-US"],
    dateCreated: "2024-01-01T00:00:00Z",
    dateModified: (profile as { updatedAt?: string }).updatedAt || "2026-11-12T00:00:00Z",
  };

  // 3. WebSite Schema (Bing & Google Sitelinks & Brand Knowledge Graph)
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": websiteId,
    url: baseUrl,
    name: SITE_BRAND,
    description: "Portofolio interaktif SigitOS dengan sistem modern, karya aplikasi web unggulan, dan integrasi kecerdasan buatan.",
    publisher: {
      "@id": personId,
    },
    inLanguage: ["id-ID", "en-US"],
  };

  // 4. Professional Services Schema (SEM & Local / Commercial Intent)
  const professionalServiceSchema = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: `Layanan Artificial Intelligence & Cybersecurity - ${displayName}`,
    image: `${baseUrl}/opengraph-image`,
    url: baseUrl,
    address: {
      "@type": "PostalAddress",
      addressLocality: profile.location || "Jakarta",
      addressCountry: "ID",
    },
    areaServed: {
      "@type": "Country",
      name: "Indonesia",
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Layanan Artificial Intelligence & Cybersecurity",
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Audit Keamanan Website & Hardening Server",
            description: "Audit keamanan website, pengecekan celah umum, dan hardening server dengan laporan temuan serta rekomendasi perbaikan yang terprioritas.",
            url: `${baseUrl}/audit-keamanan-website`,
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Integrasi AI & Bot Otomasi Bisnis",
            description: "Integrasi model AI dan chatbot ke proses bisnis, termasuk otomasi workflow dan evaluasi kualitas keluaran LLM berbahasa Indonesia.",
            url: `${baseUrl}/integrasi-ai`,
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Konsultan Wazuh SIEM & Monitoring SOC",
            description: "Perancangan dan tuning Wazuh SIEM untuk monitoring keamanan, deteksi ancaman, dan triase insiden bagi tim SOC.",
            url: `${baseUrl}/konsultan-wazuh-siem`,
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Narasumber AI & Keamanan Siber",
            description: "Sesi narasumber dan pelatihan AI tools, prompt engineering, serta kesadaran keamanan siber untuk perusahaan dan institusi.",
            url: `${baseUrl}/narasumber`,
          },
        },
      ],
    },
  };

  // "site": entitas global (Person + WebSite) di <head> root layout, ada di
  // setiap halaman. "home": ProfilePage + ProfessionalService, hanya
  // homepage — ProfilePage bermakna "halaman ini profil si X", salah bila ikut
  // ter-render di artikel/proyek/toko. Pemisahan juga menghapus duplikat
  // Person/WebSite yang dulu muncul dua kali di "/" (layout + page).
  return (
    <>
      {scope === "site" && (
        <>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: safeJsonLd(personSchema) }}
          />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: safeJsonLd(websiteSchema) }}
          />
        </>
      )}
      {scope === "home" && (
        <>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: safeJsonLd(profilePageSchema) }}
          />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: safeJsonLd(professionalServiceSchema) }}
          />
        </>
      )}
    </>
  );
}
