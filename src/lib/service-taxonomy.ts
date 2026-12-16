/**
 * Penyelarasan taksonomi layanan beranda (16 Des 2026).
 *
 * Taksonomi Agency Hub: keluarga "Website & Aplikasi" berisi dua layanan
 * berbeda — Pembuatan Website (tampil & ditemukan: profil, landing page,
 * portofolio, toko online) dan Pembuatan Aplikasi Web (menjalankan proses:
 * login, peran, data, dashboard, laporan; SaaS adalah variannya, MVP adalah
 * ukuran paketnya). Data layanan lama di DB/admin masih menggabungkan
 * keduanya dalam satu entri "Pembuatan Website Profesional" plus entri
 * "Pengembangan SaaS Kustom" terpisah, jadi daftar diterjemahkan ke
 * taksonomi baru saat dibaca. Entri lain dari admin dipertahankan apa adanya.
 */
import type { ServiceData } from "@/lib/dummy-data";

export const WEBSITE_SERVICE: Omit<ServiceData, "id" | "order" | "published"> = {
  title: "Pembuatan Website",
  titleEn: "Website Development",
  description:
    "Website company profile, landing page, portofolio, dan toko online yang modern, responsif, dan cepat diakses — buat tampil dan ditemukan calon pelanggan.\n- Company profile & landing page\n- Portofolio & katalog/toko online\n- Halaman dan konten rapi, mudah diperbarui",
  descriptionEn:
    "Modern, responsive, fast company profile websites, landing pages, portfolios, and online stores — built to be seen and found by prospective customers.\n- Company profiles & landing pages\n- Portfolios & catalogs/online stores\n- Tidy pages and content, easy to update",
  href: "/pembuatan-website",
};

export const WEB_APP_SERVICE: Omit<ServiceData, "id" | "order" | "published"> = {
  title: "Pembuatan Aplikasi Web",
  titleEn: "Web Application Development",
  description:
    "Aplikasi web dan sistem SaaS kustom untuk menjalankan proses bisnis: login, peran pengguna, data, dashboard, dan laporan. Paket MVP, Standar, atau Lengkap.\n- Login, peran pengguna & hak akses\n- Dashboard, data & laporan operasional\n- SaaS kustom sesuai proses bisnis",
  descriptionEn:
    "Web applications and custom SaaS systems that run business processes: login, user roles, data, dashboards, and reports. MVP, Standard, or Complete packages.\n- Login, user roles & access rights\n- Dashboards, data & operational reports\n- Custom SaaS shaped to your business process",
  href: "/pembuatan-web-app",
};

const MERGED_TITLE = /pembuatan website profesional|professional website development/i;
const SAAS_TITLE = /pengembangan saas|custom saas|saas development/i;
const WEBSITE_TITLE = /^pembuatan website$|^website development$/i;
const WEB_APP_TITLE = /^pembuatan aplikasi web$|^web application development$/i;

/** Tautan halaman layanan untuk entri lama yang halamannya sudah ada. */
function hrefForTitle(title: string): string | undefined {
  if (/integrasi ai|ai integration/i.test(title)) return "/integrasi-ai";
  if (/chatbot/i.test(title)) return "/chatbot-whatsapp-ai";
  if (/cybersecurity audit|audit keamanan|keamanan siber/i.test(title)) return "/audit-keamanan-website";
  if (/wazuh|siem/i.test(title)) return "/konsultan-wazuh-siem";
  return undefined;
}

/**
 * Terjemahkan daftar layanan (DB/admin/default) ke taksonomi baru:
 * entri gabungan website+aplikasi dipecah dua, SaaS dilipat ke Aplikasi
 * Web (varian aplikasi, bukan layanan terpisah), entri lain dipertahankan.
 * Idempoten: daftar yang sudah selaras tidak berubah isinya.
 */
export function alignHomepageServices(services: ServiceData[]): ServiceData[] {
  const sorted = [...services].sort((a, b) => a.order - b.order);
  const hasWebsite = sorted.some((s) => WEBSITE_TITLE.test(s.title.trim()));
  const hasWebApp = sorted.some((s) => WEB_APP_TITLE.test(s.title.trim()));
  const out: ServiceData[] = [];

  for (const service of sorted) {
    if (MERGED_TITLE.test(service.title)) {
      if (!hasWebsite) {
        out.push({ ...WEBSITE_SERVICE, id: `${service.id}-website`, order: 0, published: service.published });
      }
      if (!hasWebApp) {
        out.push({ ...WEB_APP_SERVICE, id: `${service.id}-aplikasi-web`, order: 0, published: service.published });
      }
      continue;
    }
    if (SAAS_TITLE.test(service.title)) {
      // SaaS = varian aplikasi web; wording-nya sudah dilipat ke entri
      // Pembuatan Aplikasi Web agar daftar tidak dobel/membengkak.
      if (!hasWebApp && !out.some((s) => WEB_APP_TITLE.test(s.title))) {
        out.push({ ...WEB_APP_SERVICE, id: `${service.id}-aplikasi-web`, order: 0, published: service.published });
      }
      continue;
    }
    out.push({ ...service, href: service.href ?? hrefForTitle(service.title) });
  }

  return out.map((s, idx) => ({ ...s, order: idx + 1 }));
}
