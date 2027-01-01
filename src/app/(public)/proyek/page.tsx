import { Metadata } from "next";
import { getProjects } from "@/lib/actions";
import { safeJsonLd } from "@/lib/json-ld";
import { localeAlternates, shareImage } from "@/lib/seo";
import { canonicalBaseUrl } from "@/lib/canonical-host";
import { ProjectsCatalogContent } from "@/components/public/projects-catalog-content";

const baseUrl = canonicalBaseUrl();
const shareCard = shareImage(
  `${baseUrl}/proyek/opengraph-image`,
  baseUrl,
  "Katalog Proyek & Portofolio Karya Digital: Sigit Adi Irianto"
);

export const metadata: Metadata = {
  title: "Katalog Proyek & Portofolio",
  description: "Jelajahi seluruh karya, studi kasus aplikasi web full-stack, sistem berbasis AI, dan solusi digital yang dikembangkan oleh Sigit Adi Irianto.",
  alternates: localeAlternates(`${baseUrl}/proyek`),
  openGraph: {
    title: "Daftar Proyek & Portofolio Karya Digital: Sigit Adi Irianto",
    description: "Jelajahi portofolio lengkap pengembangan web dan solusi teknologi modern.",
    url: `${baseUrl}/proyek`,
    type: "website",
    images: [shareCard],
  },
  twitter: {
    card: "summary_large_image",
    title: "Daftar Proyek & Portofolio: Sigit Adi Irianto",
    description: "Katalog portofolio aplikasi web modern dan integrasi sistem AI.",
    images: [shareCard.url],
  },
};

// ISR 6 jam (hemat Fluid Active CPU Vercel Free; 24 Des 2026 300 detik,
// 27 Des 3600 detik, 1 Jan 2027 kuota 100% terpakai jadi 21600 detik):
// halaman ini sebelumnya force-dynamic sehingga SETIAP kunjungan/crawl
// me-render ulang HTML penuh di function. Kini CDN menyajikan salinan
// 6 jam dan render hanya terjadi saat regenerasi; mutasi admin tetap
// langsung terlihat karena action memanggil revalidatePath halaman ini +
// bust tag data-cache, dan deploy baru ikut menyegarkan salinan. Risiko
// lama "fallback kosong membeku saat build" dibatasi: loader data-cache
// bersifat strict (fallback tidak ikut ter-cache). Konsekuensi jujur:
// konten terjadwal lewat publishAt tanpa mutasi/deploy tampil paling
// lambat 6 jam sesudah jadwal.
export const revalidate = 21600;

export default async function ProjectsPage() {
  const projects = await getProjects();
  const publishedProjects = projects.filter((p) => p.published);

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Beranda",
        item: baseUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Katalog Proyek",
        item: `${baseUrl}/proyek`,
      },
    ],
  };

  const collectionPageSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Katalog Proyek & Portofolio Software Engineer",
    description: "Kumpulan studi kasus proyek web modern, open-source tools, dan sistem AI.",
    url: `${baseUrl}/proyek`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: publishedProjects.map((p, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: p.title,
        url: `${baseUrl}/proyek/${p.slug}`,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(collectionPageSchema) }}
      />
      <div className="flex-1 min-h-0 w-full overflow-y-auto vt-scrollbar">
        <ProjectsCatalogContent projects={publishedProjects} />
      </div>
    </>
  );
}
