/**
 * Cover retro-OS untuk 16 artikel lama: 13 yang gambarnya masih Unsplash,
 * Panduan SSH yang media DB-nya tampil hilang di live, plus gambar Gemini
 * (logo SA generik) dan dashboard halaqah (laptop Wazuh) yang cover media
 * DB-nya tidak nyambung dengan judul (15 Des 2026). Artikel video ChatGPT
 * memakai media DB sendiri dan tidak disentuh di sini.
 *
 * Resolusi: cover lokal hanya menggantikan gambar Unsplash (atau kosong)
 * pada slug terdaftar. Bila admin memasang gambar DB/media lain lewat
 * panel, gambar DB itu yang menang — override ini tidak mengunci admin.
 */
export const OLD_ARTICLE_COVER_SLUGS = [
  "anatomi-malware-worm-replikasi-dan-mitigasi",
  "arsitektur-retro-os-nextjs-15",
  "anatomi-serangan-siber-web-dan-mitigasi",
  "optimasi-server-actions-drizzle-orm",
  "tips-freelance-developer-pemula",
  "studi-kasus-pojok-baca-digital-nextjs-postgresql",
  "studi-kasus-mading-online-sekolah-cms-editorial",
  "studi-kasus-sistem-kasir-umkm-offline-first",
  "integrasi-ai-generatif-aman-untuk-aplikasi-bisnis",
  "dasar-cybersecurity-untuk-aplikasi-web-modern",
  "linux-server-hardening-untuk-developer",
  "windows-security-hardening-untuk-workstation-dan-server",
  "macos-security-privacy-untuk-developer",
  "panduan-ssh-untuk-mengamankan-akses-server",
  "membuat-gambar-di-gemini-panduan-teknis-integrasi-api",
  "membangun-dashboard-halaqah-digitalisasi-presensi-santri-dan-evaluasi-kurikulum-taklim",
] as const;

const COVER_SLUGS: ReadonlySet<string> = new Set(OLD_ARTICLE_COVER_SLUGS);

// Media DB cover lama yang hilang (SSH) atau salah pasang (Gemini,
// halaqah); hanya ID ini yang digantikan cover lokal, gambar DB lain
// dari admin tetap menang.
const OVERRIDE_COVER_MEDIA: Readonly<Record<string, string>> = {
  "panduan-ssh-untuk-mengamankan-akses-server":
    "572cf64d-2e85-489d-9512-0d3dd3611c57",
  "membuat-gambar-di-gemini-panduan-teknis-integrasi-api":
    "6bce3bf7-c95e-4a2a-ace6-04be64303c5f",
  "membangun-dashboard-halaqah-digitalisasi-presensi-santri-dan-evaluasi-kurikulum-taklim":
    "3f069a13-121d-485a-9daa-7596533d5412",
};

export function resolveArticleImageUrl(
  slug: string,
  imageUrl: string | null | undefined,
): string | null {
  if (COVER_SLUGS.has(slug)) {
    const current = imageUrl?.trim() ?? "";
    if (
      !current ||
      /(^|\.)unsplash\.com/i.test(current) ||
      (OVERRIDE_COVER_MEDIA[slug] && current.includes(OVERRIDE_COVER_MEDIA[slug]))
    ) {
      return `/artikel/${slug}.svg`;
    }
  }
  return imageUrl ?? null;
}
