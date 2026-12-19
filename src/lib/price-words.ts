const ONES = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"];
const SCALES = ["", "ribu", "juta", "miliar", "triliun", "kuadriliun"];

function underThousand(n: number): string {
  const parts: string[] = [];
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  if (hundreds === 1) parts.push("seratus");
  else if (hundreds > 1) parts.push(`${ONES[hundreds]} ratus`);
  if (rest > 0 && rest < 12) parts.push(ONES[rest]);
  else if (rest >= 12 && rest < 20) parts.push(`${ONES[rest - 10]} belas`);
  else if (rest >= 20) {
    parts.push(`${ONES[Math.floor(rest / 10)]} puluh`);
    if (rest % 10) parts.push(ONES[rest % 10]);
  }
  return parts.join(" ");
}

export function indonesianNumberWords(value: number): string {
  if (!Number.isFinite(value)) return "";
  const n = Math.trunc(Math.abs(value));
  if (n === 0) return "nol";
  const groups: number[] = [];
  let rest = n;
  while (rest > 0) {
    groups.push(rest % 1000);
    rest = Math.floor(rest / 1000);
  }
  const parts: string[] = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    const group = groups[i];
    if (!group) continue;
    if (i === 1 && group === 1) parts.push("seribu");
    else parts.push(`${underThousand(group)}${SCALES[i] ? ` ${SCALES[i]}` : ""}`);
  }
  return `${value < 0 ? "minus " : ""}${parts.join(" ")}`.trim();
}

export function formatRupiahWithWords(amount: number): string {
  const formatted = Math.trunc(amount).toLocaleString("id-ID");
  return `Rp${formatted} (${indonesianNumberWords(amount)} rupiah)`;
}

/** Tambahkan bacaan kata pada harga Rp yang belum dianotasi. */
export function annotateRupiahPrices(text: string): string {
  return text.replace(/\bRp\.?\s*(\d{1,3}(?:\.\d{3})+|\d+)(?![\d.])(?!\s*\([^)]*\brupiah\))/g, (_m, raw: string) => {
    const amount = Number(raw.replace(/\./g, ""));
    return Number.isSafeInteger(amount) ? formatRupiahWithWords(amount) : _m;
  });
}
