import { notFound } from "next/navigation";
import { getArticles, getProfile } from "@/lib/actions";
import { resolveFeatures } from "@/lib/features-config";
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
import { toMetaDescription } from "@/lib/meta-description";
import { ArticleDetailContent } from "@/components/public/article-detail-content";

interface ArticleDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

// Optimasi Vercel Free: cache 24 jam di CDN Edge; pembaruan ditangani on-demand oleh revalidatePath.
export const revalidate = 86400;
// dynamicParams = true memungkinkan artikel baru yang diterbitkan di database tetap dapat diakses publik via ISR on-demand
export const dynamicParams = true;

export async function generateStaticParams() {
  const articles = await getArticles();
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: ArticleDetailPageProps) {
  // Gate feature flag (settings.features): sama seperti gate page di atas —
  // generateMetadata dijalankan Next meskipun page melempar notFound() di
  // dalam Suspense boundary, jadi metadata artikel asli harus diblokir
  // sebelum membaca data apapun.
  const features = await resolveFeatures();
  if (!features.enable_articles) return { title: "Artikel Tidak Ditemukan" };

  const { slug } = await params;
  const baseUrl = canonicalBaseUrl();
  const articles = await getArticles();
  const article = articles.find((a) => a.slug === slug);

  if (!article) {
    return {
      title: "Artikel Tidak Ditemukan",
    };
  }

  // Format judul SEO optimal (maks 60 karakter) agar tidak ditandai 'Title too long' oleh Bing/Google
  const pageTitle = formatSeoTitle(article.title);
  const description = article.summary || toMetaDescription(article.content);
  const url = `${baseUrl}/artikel/${slug}`;
  // Gambar share: cover artikel; bila kosong → kartu /opengraph-image (avatar).
  // WAJIB diisi — objek openGraph di sini meng-*replace* seluruh openGraph
  // layout, jadi tanpa `images` halaman ini kehilangan og:image total.
  const image = shareImage(article.imageUrl, baseUrl, article.title);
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
      type: "article",
      images: [image],
      publishedTime: new Date(article.createdAt).toISOString(),
      modifiedTime: new Date(article.updatedAt || article.createdAt).toISOString(),
      authors: ["Sigit Adi Irianto"],
      tags: article.tags || [],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description,
      images: [image.url],
    },
  };
}

export default async function ArticleDetailPage({ params }: ArticleDetailPageProps) {
  // Gate feature flag (settings.features): app Artikel OS di-exclude dari
  // daftar OS (os-desktop-manager); route artikel sendiri mengembalikan 404
  // supaya "off" benar-benar off — termasuk untuk mesin pencari.
  const features = await resolveFeatures();
  if (!features.enable_articles) notFound();

  const { slug } = await params;
  const baseUrl = canonicalBaseUrl();
  const [articles, profile] = await Promise.all([getArticles(), getProfile()]);
  const article = articles.find((a) => a.slug === slug && a.published);

  if (!article) {
    notFound();
  }

  const pageUrl = `${baseUrl}/artikel/${article.slug}`;
  // Terkait: skor = jumlah tag sama, lalu featured, lalu terbaru. Max 3.
  const currentTags = new Set((article.tags || []).map((t) => t.toLowerCase()));
  const relatedArticles = articles
    .filter((a) => a.id !== article.id && a.published)
    .map((a) => ({
      article: a,
      score: (a.tags || []).filter((t) => currentTags.has(t.toLowerCase())).length,
    }))
    .sort((x, y) => {
      if (y.score !== x.score) return y.score - x.score;
      if (Number(y.article.featured) !== Number(x.article.featured)) {
        return Number(y.article.featured) - Number(x.article.featured);
      }
      return +new Date(y.article.createdAt) - +new Date(x.article.createdAt);
    })
    .slice(0, 3)
    .map(({ article: rel }) => ({
      id: rel.id,
      slug: rel.slug,
      title: rel.title,
      titleEn: rel.titleEn,
      summary: rel.summary,
      summaryEn: rel.summaryEn,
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
        name: "Artikel",
        item: `${baseUrl}/artikel`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: article.title,
        item: pageUrl,
      },
    ],
  };

  const faqItems = extractFaqFromContent(article.content);
  const faqSchema = buildFaqPageSchema(faqItems);

  const blogPostingSchema = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: article.title,
    description: article.summary,
    articleBody: article.content,
    image: absoluteImageUrl(article.imageUrl, baseUrl),
    url: pageUrl,
    datePublished: new Date(article.createdAt).toISOString(),
    dateModified: new Date(article.updatedAt || article.createdAt).toISOString(),
    inLanguage: "id-ID",
    author: {
      "@type": "Person",
      name: profile.name || "Sigit Adi Irianto",
      url: baseUrl,
      jobTitle: profile.headline || "Artificial Intelligence | Cybersecurity",
    },
    publisher: {
      "@type": "Person",
      name: profile.name || "Sigit Adi Irianto",
      url: baseUrl,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": pageUrl,
    },
    keywords: (article.tags || []).join(", "),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(blogPostingSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(faqSchema) }}
        />
      )}
      <div className="h-full w-full overflow-y-auto vt-scrollbar">
        <ArticleDetailContent
          article={article}
          profile={profile}
          relatedArticles={relatedArticles}
        />
      </div>
    </>
  );
}
