import { notFound } from "next/navigation";
import { getProjects, getProfile, getArticles } from "@/lib/actions";
import { safeJsonLd } from "@/lib/json-ld";
import {
  localeAlternates,
  shareImage,
  absoluteImageUrl,
  extractFaqFromContent,
  buildFaqPageSchema,
  formatSeoTitle,
} from "@/lib/seo";
import { canonicalBaseUrl } from "@/lib/canonical-host";
import { ProjectDetailContent } from "@/components/public/project-detail-content";
import { pickRelated } from "@/lib/related-content";

interface ProjectDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

// Optimasi Vercel Free: cache 24 jam di CDN Edge; pembaruan ditangani on-demand oleh revalidatePath.
export const revalidate = 86400;
// dynamicParams = true memungkinkan proyek baru yang diterbitkan di database tetap dapat diakses publik via ISR on-demand
export const dynamicParams = true;

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: ProjectDetailPageProps) {
  const { slug } = await params;
  const baseUrl = canonicalBaseUrl();
  const projects = await getProjects();
  const project = projects.find((p) => p.slug === slug);

  if (!project) {
    return {
      title: "Proyek Tidak Ditemukan",
    };
  }

  // Format judul SEO optimal (maks 60 karakter) agar tidak ditandai 'Title too long' oleh Bing/Google
  const pageTitle = formatSeoTitle(project.title);
  const description = project.summary;
  const url = `${baseUrl}/proyek/${slug}`;
  // Gambar share: thumbnail proyek; bila kosong → kartu /opengraph-image (avatar).
  // WAJIB diisi — objek openGraph di sini meng-*replace* seluruh openGraph
  // layout, jadi tanpa `images` halaman ini kehilangan og:image total.
  const image = shareImage(project.thumbnailUrl, baseUrl, project.title);
  return {
    title: {
      absolute: pageTitle,
    },
    description,
    alternates: localeAlternates(url),
    openGraph: {
      title: pageTitle,
      description,
      url,
      type: "website",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description,
      images: [image.url],
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { slug } = await params;
  const baseUrl = canonicalBaseUrl();
  const [projects, profile, articles] = await Promise.all([
    getProjects(),
    getProfile(),
    getArticles(),
  ]);
  const project = projects.find((p) => p.slug === slug && p.published);

  if (!project) {
    notFound();
  }

  const pageUrl = `${baseUrl}/proyek/${project.slug}`;

  // Terkait berbasis relevansi topik (subjek proyek/artikel), bukan
  // kesamaan tech stack semata. Lihat src/lib/related-content.ts.
  const relatedProjects = pickRelated(
    project,
    projects.filter((p) => p.published),
    3
  ).map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    titleEn: p.titleEn,
    summary: p.summary,
    summaryEn: p.summaryEn,
    thumbnailUrl: p.thumbnailUrl,
    techStack: p.techStack,
  }));

  const relatedArticles = pickRelated(
    project,
    articles.filter((a) => a.published),
    2
  ).map((a) => ({
    id: a.id,
    slug: a.slug,
    title: a.title,
    titleEn: a.titleEn,
    summary: a.summary,
    summaryEn: a.summaryEn,
  }));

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
        name: "Proyek",
        item: `${baseUrl}/proyek`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: project.title,
        item: pageUrl,
      },
    ],
  };

  const absImage = absoluteImageUrl(project.thumbnailUrl, baseUrl);
  const faqItems = extractFaqFromContent(project.description);
  const faqSchema = buildFaqPageSchema(faqItems);

  // Tanpa `offers`/harga: halaman proyek adalah studi kasus, bukan
  // penawaran jual — harga karangan (mis. 0) menyesatkan mesin pencari.
  const softwareAppSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: project.title,
    headline: project.title,
    description: project.summary,
    image: absImage,
    url: pageUrl,
    applicationCategory: "DeveloperApplication, WebApplication",
    operatingSystem: "Web Browser, Cross-Platform (Windows, macOS, Linux, Android, iOS)",
    author: {
      "@type": "Person",
      name: profile.name,
      url: baseUrl,
    },
    featureList: project.techStack?.join(", "),
    softwareRequirements: project.techStack?.join(", "),
  };

  const caseStudyArticleSchema = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: `${project.title} - Studi Kasus & Arsitektur Sistem`,
    description: project.summary,
    articleBody: project.description,
    image: absImage,
    url: pageUrl,
    datePublished: new Date(project.createdAt).toISOString(),
    dateModified: new Date(project.updatedAt || project.createdAt).toISOString(),
    inLanguage: "id-ID",
    author: {
      "@type": "Person",
      name: profile.name,
      url: baseUrl,
    },
    publisher: {
      "@type": "Person",
      name: profile.name,
      url: baseUrl,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": pageUrl,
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
        dangerouslySetInnerHTML={{ __html: safeJsonLd(softwareAppSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(caseStudyArticleSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(faqSchema) }}
        />
      )}
      <div className="flex-1 min-h-0 w-full overflow-y-auto vt-scrollbar">
        <ProjectDetailContent
          project={project}
          profile={profile}
          relatedProjects={relatedProjects}
          relatedArticles={relatedArticles}
        />
      </div>
    </>
  );
}
