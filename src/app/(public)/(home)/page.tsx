import Link from "next/link";
import {
  getProfile,
  getServices,
  getProjects,
  getProducts,
  getTestimonials,
  getArticles,
  getCertificates,
} from "@/lib/actions";
import { resolveProfileCards } from "@/lib/profile-cards-config";
import { OSDesktopManager } from "@/components/public/os/os-desktop-manager";
import { JsonLdSchema } from "@/components/public/json-ld";
import { resolveOSApps } from "@/lib/os-apps-config";
import { getProductSlug } from "@/lib/product-link";
import { draftMode } from "next/headers";
import { canonicalBaseUrl } from "@/lib/canonical-host";
import { localeAlternates } from "@/lib/seo";
import { isPublished } from "@/lib/public-catalog";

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

// Kanonik root: URL bersih tanpa query. Varian "?lang=" sengaja tidak
// diiklankan lagi (i18n 100% client-side → HTML-nya identik dengan kanonik;
// Google menandainya "Crawled - currently not indexed"). Lihat
// localeAlternates() di src/lib/seo.ts — helper itu juga membawa RSS
// autodiscovery, karena alternates halaman menimpa milik layout sepenuhnya.
export const metadata = {
  title: {
    absolute: "Sigit Adi Irianto — Artificial Intelligence & Cybersecurity",
  },
  alternates: localeAlternates(canonicalBaseUrl()),
};

export default async function HomePage() {
  const { isEnabled: isPreview } = await draftMode();
  const [profile, profileCards, services, projects, rawProducts, testimonials, articles, certificates, appsResult] = await Promise.all([
    getProfile(),
    resolveProfileCards({ preview: isPreview }),
    getServices(),
    getProjects(),
    getProducts(),
    getTestimonials(),
    getArticles(),
    getCertificates(),
    resolveOSApps({ preview: isPreview }),
  ]);

  const products = isPreview ? rawProducts : rawProducts.filter(isPublished);
  const { enabled: appsConfig } = appsResult;

  return (
    <div className="flex-1 flex-col h-full w-full overflow-hidden relative">
      <JsonLdSchema profile={profile} scope="home" />

      {/* 
        Search Engine Optimization (SEO) & Web Accessibility (A11y) SSR Fallback
        Provides crawlable content and direct internal links for Googlebot, Bingbot, and assistive tech.
      */}
      <div className="sr-only" aria-label="Sitemap Konten & Ringkasan Portofolio">
        <header>
          {/* h1 = heading utama dokumen ini untuk aksesibilitas & crawler */}
          <h1>{profile.name} | {profile.headline}</h1>
          <p>{profile.bio}</p>
          <address>
            <p>Lokasi: {profile.location}</p>
            <p>Email: {profile.email}</p>
            <p>WhatsApp: {profile.phone}</p>
          </address>
        </header>
        <nav aria-label="Navigasi Akses Cepat Portofolio">
          <Link href="/proyek">Katalog Proyek Digital</Link>
          <Link href="/sertifikat">Sertifikat Narasumber &amp; Kompetensi</Link>
          <Link href="/artikel">Artikel & Publikasi Teknik</Link>
          <Link href="/toko">Produk & Template Digital</Link>
          <Link href="/narasumber">Undang Narasumber AI &amp; Cybersecurity</Link>
          <Link href="/audit-keamanan-website">Audit Keamanan Website &amp; Hardening Server</Link>
          <Link href="/ai-trainer">AI Trainer &amp; LLM Evaluator</Link>
          <Link href="/integrasi-ai">Integrasi AI &amp; Bot Otomasi Bisnis</Link>
          <Link href="/pembuatan-web-app">Pembuatan Aplikasi Web</Link>
          <Link href="/pembuatan-website">Pembuatan Website untuk UMKM &amp; Bisnis</Link>
          <Link href="/konsultan-wazuh-siem">Konsultan Wazuh SIEM &amp; Monitoring SOC</Link>
          <Link href="/pelatihan-prompt-engineering">Pelatihan Prompt Engineering &amp; AI Tools</Link>
          <Link href="/chatbot-whatsapp-ai">Chatbot WhatsApp AI untuk UMKM &amp; Bisnis</Link>
          <Link href="/keamanan-siber-umkm">Keamanan Siber untuk UMKM</Link>
          <Link href="/otomasi-workflow-ai">Otomasi Workflow AI</Link>
          <Link href="/jasa-evaluasi-llm">Jasa Evaluasi LLM &amp; RLHF Bahasa Indonesia</Link>
        </nav>
        <section aria-label="Daftar Publikasi Artikel Teknik">
          <h2>Artikel & Catatan Rekayasa Software</h2>
          <ul>
            {articles
              .filter(isPublished)
              .map((a) => (
                <li key={a.id}>
                  <Link href={`/artikel/${a.slug}`}>{a.title}</Link>
                  {a.summary && <p>{a.summary}</p>}
                </li>
              ))}
          </ul>
        </section>
        <section aria-label="Daftar Portofolio Proyek Terkurasi">
          <h2>Portofolio Proyek Rekayasa</h2>
          <ul>
            {projects
              .filter(isPublished)
              .map((p) => (
                <li key={p.id}>
                  <Link href={`/proyek/${p.slug}`}>{p.title}</Link>
                  {p.summary && <p>{p.summary}</p>}
                </li>
              ))}
          </ul>
        </section>
        <section aria-label="Daftar Produk Digital dan Template">
          <h2>Produk Digital & Source Code Siap Pakai</h2>
          <ul>
            {products
              .filter(isPublished)
              .map((p) => (
                <li key={p.id}>
                  <Link href={`/toko/${getProductSlug(p)}`}>{p.title}</Link>
                  {p.description && <p>{p.description.slice(0, 160)}</p>}
                </li>
              ))}
          </ul>
        </section>
        {certificates.filter(isPublished).length > 0 && (
          <section aria-label="Daftar Sertifikat Narasumber dan Kompetensi">
            <h2>Sertifikat Narasumber &amp; Kompetensi</h2>
            <ul>
              {certificates
                .filter(isPublished)
                .map((c) => (
                  <li key={c.id}>
                    <Link href="/sertifikat">{c.title}</Link>
                    <span>
                      {" "}
                      - {c.issuer} ({c.issuedDate})
                    </span>
                  </li>
                ))}
            </ul>
          </section>
        )}
      </div>

      {/* True Single-Page Retro Desktop Window Manager */}
      <OSDesktopManager
        profile={profile}
        profileCards={profileCards}
        services={services}
        projects={projects}
        certificates={certificates}
        products={products}
        testimonials={testimonials}
        articles={articles}
        appsConfig={appsConfig}
      />
    </div>
  );
}

