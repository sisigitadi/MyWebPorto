/**
 * Cover retro-OS untuk 14 artikel lama: 13 yang gambarnya masih Unsplash,
 * plus Panduan SSH yang media DB-nya tampil hilang di live (15 Des 2026).
 * Tiga artikel lama lain (video ChatGPT, gambar Gemini, dashboard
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
  "panduan-ssh-untuk-mengamankan-akses-server",
] as const;

const COVER_SLUGS: ReadonlySet<string> = new Set(OLD_ARTICLE_COVER_SLUGS);

// Media DB cover SSH yang tampil hilang di live; hanya ID ini yang
// digantikan cover lokal, gambar DB lain dari admin tetap menang.
const BROKEN_COVER_MEDIA: Readonly<Record<string, string>> = {
  "panduan-ssh-untuk-mengamankan-akses-server":
    "572cf64d-2e85-489d-9512-0d3dd3611c57",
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
      (BROKEN_COVER_MEDIA[slug] && current.includes(BROKEN_COVER_MEDIA[slug]))
    ) {
      return `/artikel/${slug}.svg`;
    }
  }
  return imageUrl ?? null;
}
