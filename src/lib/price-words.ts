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
  return text.replace(/\bRp\.?\s*(\d{1,3}(?:\.\d{3})+|\d+)(?:,00)?(?![\d.])(?!\s*\([^)]*\brupiah\))/g, (_m, raw: string) => {
    const amount = Number(raw.replace(/\./g, ""));
    return Number.isSafeInteger(amount) ? formatRupiahWithWords(amount) : _m;
  });
}


const EN_ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const EN_TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const EN_SCALES = ["", "thousand", "million", "billion", "trillion", "quadrillion"];

function englishUnderThousand(n: number): string {
  const parts: string[] = [];
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  if (hundreds) parts.push(`${EN_ONES[hundreds]} hundred`);
  if (rest > 0 && rest < 20) parts.push(EN_ONES[rest]);
  else if (rest >= 20) {
    parts.push(EN_TENS[Math.floor(rest / 10)]);
    if (rest % 10) parts.push(EN_ONES[rest % 10]);
  }
  return parts.join(" ");
}

export function englishNumberWords(value: number): string {
  if (!Number.isFinite(value)) return "";
  const n = Math.trunc(Math.abs(value));
  if (n === 0) return "zero";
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
    parts.push(`${englishUnderThousand(group)}${EN_SCALES[i] ? ` ${EN_SCALES[i]}` : ""}`);
  }
  return `${value < 0 ? "minus " : ""}${parts.join(" ")}`.trim();
}

type SpeechLang = "id" | "en";

function spokenMoney(amount: number, currency: "IDR" | "USD", lang: SpeechLang): string {
  const whole = Math.trunc(Math.abs(amount));
  const cents = Math.round((Math.abs(amount) - whole) * 100);
  const sign = amount < 0 ? "minus " : "";
  if (lang === "en") {
    const unit = currency === "IDR" ? "rupiah" : whole === 1 && !cents ? "dollar" : "dollars";
    const base = `${sign}${englishNumberWords(whole)} ${unit}`;
    return cents ? `${base} and ${englishNumberWords(cents)} ${cents === 1 ? "cent" : "cents"}` : base;
  }
  const unit = currency === "IDR" ? "rupiah" : "dolar";
  const base = `${sign}${indonesianNumberWords(whole)} ${unit}`;
  return cents ? `${base} ${indonesianNumberWords(cents)} sen` : base;
}

function parseIdrAmount(raw: string): number {
  return Number(raw.replace(/\./g, "").replace(",", "."));
}

function parseUsdAmount(raw: string): number {
  return Number(raw.replace(/,/g, ""));
}

const IDR_AMOUNT = String.raw`\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:,\d{1,2})?`;
const USD_AMOUNT = String.raw`\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?`;
const SCALE_MULTIPLIERS: Record<string, number> = {
  ribu: 1_000,
  thousand: 1_000,
  juta: 1_000_000,
  million: 1_000_000,
  miliar: 1_000_000_000,
  billion: 1_000_000_000,
  triliun: 1_000_000_000_000,
  trillion: 1_000_000_000_000,
};

/**
 * Ubah harga tertulis menjadi kata saja untuk TTS.
 *
 * Ini WAJIB terpisah dari teks tampil: "Rp6.000.000 (enam juta rupiah)"
 * yang dikirim apa adanya ke speechSynthesis terpotong di titik ribuan oleh
 * pemecah kalimat dan dibaca digit demi digit. Hasil fungsi ini tidak
 * menyisakan digit harga sama sekali: "enam juta rupiah".
 */
export function spokenPrices(text: string, lang: SpeechLang = "id"): string {
  let out = text;

  // Bentuk teranotasi dari jawaban bot: buang digit + kurung, hitung ulang
  // kata dari digitnya (jangan percaya anotasi model yang bisa salah).
  out = out.replace(
    new RegExp(String.raw`\b(?:Rp\.?|IDR)\s*(${IDR_AMOUNT})(?:,-)?\s*\([^)]*\brupiah\)`, "gi"),
    (_m, raw: string) => spokenMoney(parseIdrAmount(raw), "IDR", lang)
  );

  // Skala ringkas: Rp6 juta, Rp1,5 juta, Rp97 ribu, IDR 6 million.
  out = out.replace(
    /\b(?:Rp\.?|IDR)\s*(\d+(?:[.,]\d+)?)\s*(ribu|juta|miliar|triliun|thousand|million|billion|trillion)\b/gi,
    (_m, raw: string, scale: string) => {
      const value = Number(raw.replace(",", ".")) * SCALE_MULTIPLIERS[scale.toLowerCase()];
      return spokenMoney(value, "IDR", lang);
    }
  );

  // Rupiah biasa: Rp6.000.000 / Rp. 97.000 / IDR 97000 / Rp97.000,00 / Rp97.000,-
  out = out.replace(
    new RegExp(String.raw`\b(?:Rp\.?|IDR)\s*(${IDR_AMOUNT})(?:,-)?(?!\d)(?![.,]\d)`, "gi"),
    (_m, raw: string) => spokenMoney(parseIdrAmount(raw), "IDR", lang)
  );

  // Suffix: 6.000.000 rupiah / 97000 IDR.
  out = out.replace(
    new RegExp(String.raw`\b(${IDR_AMOUNT})\s*(?:rupiah|IDR)\b`, "gi"),
    (_m, raw: string) => spokenMoney(parseIdrAmount(raw), "IDR", lang)
  );

  // Dolar: $15 / USD 15.99 / 15 dollars / 15 dolar.
  out = out.replace(
    new RegExp(String.raw`(?:\$|\bUSD)\s*(${USD_AMOUNT})(?!\d)(?![.,]\d)`, "gi"),
    (_m, raw: string) => spokenMoney(parseUsdAmount(raw), "USD", lang)
  );
  out = out.replace(
    new RegExp(String.raw`\b(${USD_AMOUNT})\s*(?:dollars?|dolar|USD)\b`, "gi"),
    (_m, raw: string) => spokenMoney(parseUsdAmount(raw), "USD", lang)
  );

  return out;
}
