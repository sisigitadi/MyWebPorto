/**
 * Helper murni untuk daftar katalog publik (tanpa I/O) agar komponen desktop/mobile,
 * terminal CRT, dan konteks AI memakai aturan visibilitas dan batas yang sama.
 */

export interface PublishableProject {
  published?: boolean;
  featured?: boolean;
}

/** Batas entri per kategori yang dikirim ke konteks prompt RetroBOT & llms.txt. */
export const PUBLIC_AI_CONTEXT_LIMIT = 20;

/**
 * Mengembalikan seluruh proyek yang tayang (`published !== false`) tanpa batas 6 item,
 * dengan proyek `featured` ditempatkan lebih dulu secara stabil (urutan `order` tetap terjaga).
 */
export function getVisibleProjects<T extends PublishableProject>(projects: T[] | null | undefined): T[] {
  if (!Array.isArray(projects)) return [];
  return projects
    .filter((p) => p.published !== false)
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
}
