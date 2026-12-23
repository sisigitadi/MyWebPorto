import { DUMMY_PROJECTS, type ProjectData } from "@/lib/dummy-data";

/**
 * Badan 6 proyek lama yang barisnya sudah masuk database dari seed
 * dummy awal (23 Des 2026, audit kotak ringkasan proyek): blok template
 * metrik yang sama persis di keenamnya (memori -40%, uptime 99,9%,
 * onboarding 2x, blokir eksploitasi 98,5%, query 35 ms, FCP, ACID,
 * replikasi Docker — muncul dua kali berturut-turut) dan klaim spesifik
 * tanpa catatan pengukuran (PromptMatrix hemat 35% dll.) dibersihkan
 * dari description/descriptionEn. Versi bersihnya tinggal satu sumber
 * di DUMMY_PROJECTS (seed masa depan ikut bersih); file ini hanya
 * menerapkannya ke daftar publik.
 *
 * Yang diganti HANYA badan (description/descriptionEn). URL, judul,
 * summary/meta, schema, tech stack, dan demo dari database tetap apa
 * adanya — summary 4 proyek masih memuat klaim lama dan menunggu
 * keputusan pemilik, karena mengubah summary berarti mengubah meta.
 *
 * Konsekuensi jujur, sama seperti 17 artikel lama di
 * old-articles-fixed.ts: edit admin pada badan 6 slug ini tidak tampil
 * di publik sampai entri di sini diperbarui/dihapus. Admin tetap
 * membaca database apa adanya (includeScheduled tidak lewat sini).
 */
export const OLD_PROJECT_SLUGS = [
  "sentinel-soc",
  "promptmatrix-2-0",
  "smartcv-web-builder",
  "dashboard-halaqah",
  "ctf-judge",
  "isp-management-portal",
] as const;

const FIXED_BODY_BY_SLUG = new Map(
  DUMMY_PROJECTS.filter((p) =>
    (OLD_PROJECT_SLUGS as readonly string[]).includes(p.slug)
  ).map((p) => [p.slug, { description: p.description, descriptionEn: p.descriptionEn }])
);

/** Terapkan badan bersih ke 6 slug lama; proyek lain lolos apa adanya. */
export function applyOldProjectFixes(list: ProjectData[]): ProjectData[] {
  return list.map((p) => {
    const fixed = FIXED_BODY_BY_SLUG.get(p.slug);
    return fixed ? { ...p, ...fixed } : p;
  });
}
