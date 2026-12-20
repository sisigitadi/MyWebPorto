import { splitPriceLabel } from "@/lib/price-label";

/**
 * Satu pola harga di semua permukaan toko (homepage, katalog, detail,
 * dock, produk terkait, modal bagikan): angka harga utuh satu baris
 * (nowrap, tidak pernah terpotong), keterangan periode bayar sebagai
 * baris kecil terpisah tepat di bawahnya. Periode diambil persis dari
 * label data produk, tidak dikarang.
 */
export function PriceStack({
  label,
  amountClassName = "",
  periodClassName = "text-[11px] font-medium leading-tight opacity-90",
  align = "left",
  reservePeriodLine = false,
}: {
  label: string;
  amountClassName?: string;
  periodClassName?: string;
  align?: "left" | "right";
  /** Sisakan tinggi baris periode walau kosong, agar kartu sejajar. */
  reservePeriodLine?: boolean;
}) {
  const { amount, period } = splitPriceLabel(label);
  return (
    <span
      className={`flex flex-col ${align === "right" ? "items-end text-right" : "items-start text-left"}`}
    >
      <span className={`whitespace-nowrap [overflow-wrap:normal] ${amountClassName}`}>{amount}</span>
      {(period || reservePeriodLine) && (
        <span className={`block min-h-[0.95rem] [overflow-wrap:normal] ${periodClassName}`}>
          {period ?? "\u00a0"}
        </span>
      )}
    </span>
  );
}
