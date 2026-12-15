/**
 * Cover retro-OS untuk 13 artikel lama yang gambarnya masih Unsplash.
 * Empat artikel lama lain (SSH, video ChatGPT, gambar Gemini, dashboard
 * halaqah) sudah memakai media DB sendiri dan tidak disentuh di sini.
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
] as const;

const COVER_SLUGS: ReadonlySet<string> = new Set(OLD_ARTICLE_COVER_SLUGS);

export function resolveArticleImageUrl(
  slug: string,
  imageUrl: string | null | undefined,
): string | null {
  if (COVER_SLUGS.has(slug)) {
    const current = imageUrl?.trim() ?? "";
    if (!current || /(^|\.)unsplash\.com/i.test(current)) {
      return `/artikel/${slug}.svg`;
    }
  }
  return imageUrl ?? null;
}
