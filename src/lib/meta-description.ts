/**
 * Meta description dari teks bebas (deskripsi produk, isi artikel).
 *
 * Dulu halaman toko memakai `description.slice(0, 160)`, sehingga snippet
 * Google terpotong di tengah kata ("…solusi cerdas bertenaga m"). Helper ini
 * membuang sintaks markdown, merapatkan spasi, dan memotong di batas kata
 * terakhir sebelum `max` dengan elipsis. Murni (tanpa I/O) agar mudah diuji.
 */
export function toMetaDescription(text: string | null | undefined, max = 160): string {
  const clean = (text ?? "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, "")
    .replace(/[*_`~]+/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (clean.length <= max) return clean;

  const limit = max - 1; // sisakan 1 karakter untuk elipsis
  const cut = clean.slice(0, limit);
  const lastSpace = cut.lastIndexOf(" ");
  // Jangan memangkas terlalu agresif bila kata pertama saja sudah panjang.
  const base = lastSpace >= limit * 0.6 ? cut.slice(0, lastSpace) : cut;
  return `${base.replace(/[\s,;:.\-–—]+$/, "")}…`;
}
