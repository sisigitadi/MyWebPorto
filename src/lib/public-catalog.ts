/**
 * Helper murni untuk daftar katalog publik (tanpa I/O) agar komponen desktop/mobile,
 * terminal CRT, dan konteks AI memakai aturan visibilitas dan batas yang sama.
 */

export interface PublishableProject {
  published?: boolean | null;
  featured?: boolean;
}

export interface Publishable {
  published?: boolean | null;
}

/**
 * Predikat tayang publik tunggal untuk katalog (produk, layanan, sertifikat,
 * dan daftar di sitemap/llms.txt): tayang kecuali admin secara eksplisit
 * mematikan toggle (`published === false`).
 *
 * Alasan `!== false`, bukan truthy: kolom `published` di semua tabel
 * (src/db/schema.ts) `notNull().default(true)` dan jalur simpan admin memakai
 * `published ?? true`, jadi nilai kosong (data fallback/legacy tanpa field)
 * berarti "terbit" — sama seperti default DB. Predikat truthy menyembunyikan
 * item seperti itu di sitemap/llms.txt padahal listing menampilkannya.
 *
 * Catatan: ini BUKAN cek penjadwalan. Proyek/artikel ber-`publishAt` tetap
 * harus lewat `isLivePublished` (src/lib/publish.ts) di getProjects/
 * getArticles sebelum sampai ke permukaan publik.
 */
export function isPublished<T extends Publishable>(item: T | null | undefined): boolean {
  return item != null && item.published !== false;
}

/** Batas entri per kategori yang dikirim ke konteks prompt RetroBOT & llms.txt. */
export const PUBLIC_AI_CONTEXT_LIMIT = 20;

/**
 * Mengembalikan seluruh proyek yang tayang (`isPublished`) tanpa batas 6 item,
 * dengan proyek `featured` ditempatkan lebih dulu secara stabil (urutan `order` tetap terjaga).
 */
export function getVisibleProjects<T extends PublishableProject>(projects: T[] | null | undefined): T[] {
  if (!Array.isArray(projects)) return [];
  return projects
    .filter(isPublished)
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
}
