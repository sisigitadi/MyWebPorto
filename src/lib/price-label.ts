/**
 * Pisahkan label harga tersimpan ("Rp97.000 sekali bayar",
 * "Rp6,000,000 one-time payment") menjadi angka harga dan keterangan
 * periode bayar, supaya keduanya bisa tampil di baris terpisah dan
 * tidak terpotong di kartu sempit.
 *
 * Periode diambil persis dari data produk — tidak pernah dikarang.
 * Label tanpa angka mata uang (mis. "Gratis / Diskusi") dikembalikan
 * utuh sebagai amount dengan period null.
 */
export interface SplitPriceLabel {
  amount: string;
  period: string | null;
}

const AMOUNT_WITH_PERIOD =
  /^((?:Rp|IDR|USD|\$)\s?\d[\d.,]*)\s+(.+)$/i;
const AMOUNT_WITH_SLASH_PERIOD =
  /^((?:Rp|IDR|USD|\$)\s?\d[\d.,]*)(\/\S+)$/i;

export function splitPriceLabel(label: string): SplitPriceLabel {
  const trimmed = (label ?? "").trim();
  const slash = trimmed.match(AMOUNT_WITH_SLASH_PERIOD);
  if (slash) return { amount: slash[1], period: slash[2] };
  const spaced = trimmed.match(AMOUNT_WITH_PERIOD);
  if (spaced) return { amount: spaced[1], period: spaced[2].trim() };
  return { amount: trimmed, period: null };
}

/** Label harga sesuai bahasa tampilan, dari field data produk. */
export function priceLabelFor(
  product: { priceFormatted?: string | null; priceLabelEn?: string | null },
  isEn: boolean,
  fallback: string
): string {
  if (isEn && product.priceLabelEn) return product.priceLabelEn;
  return product.priceFormatted || fallback;
}
