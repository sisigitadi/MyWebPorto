/**
 * Utilitas pembersihan teks untuk Text-to-Speech (TTS) Browser.
 * Menghapus seluruh emoji, simbol, bullet, markdown, dan penanda teknis
 * sehingga mesin suara (speechSynthesis) hanya membacakan kata-kata dan
 * tanda baca alami tanpa mengeja nama ikon atau simbol asing.
 *
 * Harga dan angka WAJIB sudah berbentuk kata sebelum masuk speechSynthesis:
 * teks tampil "Rp6.000.000 (enam juta rupiah)" terpotong di titik ribuan
 * oleh pemecah kalimat pemanggil dan dibaca digit demi digit. Di sini harga
 * menjadi "enam juta rupiah" saja, dan angka lain (4 GB, 1.410 entri,
 * versi 2.0) juga dikonversi ke kata — teks suara tidak menyisakan digit.
 */
import {
  englishNumberWords,
  indonesianNumberWords,
  spokenPrices,
} from "@/lib/price-words";

// Regex mendeteksi seluruh emoji & pictograph Unicode modern
const EMOJI_REGEX = /[\p{Extended_Pictographic}\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu;

// Simbol bullet dan ikon dekoratif umum
const BULLET_SYMBOLS_REGEX = /[•●■▲◆▼▶►▸★☆✓✔✕✖❌※▰▱◎○▫▪]/g;

// Penanda badge teknis dalam tanda kurung siku (mis. [LOKAL], [CLOUD], [PRO], dll)
const TECHNICAL_BADGES_REGEX = /\[(lokal|cloud|pro|ready|offline|online|verified|status|error|ok|done|info)[^\]]*\]/gi;

type SpeechLang = "id" | "en";

const ID_DIGITS = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan"];
const EN_DIGITS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

function numberWords(value: number, lang: SpeechLang): string {
  return lang === "en" ? englishNumberWords(value) : indonesianNumberWords(value);
}

/** Satu token angka (integer/berkelompok/desimal) menjadi kata. */
function spokenNumberToken(raw: string, lang: SpeechLang): string {
  const digitsOnly = raw.replace(/[.,]/g, "");
  // Deret digit panjang (nomor telepon/kode) memang dibaca per digit —
  // tapi sebagai kata, bukan digit mentah yang dieja mesin suara.
  if (!/[.,]/.test(raw) && digitsOnly.length > 12) {
    const names = lang === "en" ? EN_DIGITS : ID_DIGITS;
    return digitsOnly.split("").map((d) => names[Number(d)]).join(" ");
  }

  const thousandSep = lang === "en" ? "," : ".";
  const decimalSep = lang === "en" ? "." : ",";
  let intPart = raw;
  let fracPart = "";

  if (raw.includes(thousandSep) && raw.includes(decimalSep)) {
    const idx = raw.lastIndexOf(decimalSep);
    intPart = raw.slice(0, idx).split(thousandSep).join("");
    fracPart = raw.slice(idx + 1);
  } else if (raw.includes(decimalSep)) {
    const [a, b] = raw.split(decimalSep);
    // "1,410" dalam teks ID adalah ribuan gaya EN; "2,5" adalah desimal.
    if (b.length === 3 && a.length <= 3 && lang === "id" && Number(a) > 0) {
      intPart = a + b;
    } else {
      intPart = a;
      fracPart = b;
    }
  } else if (raw.includes(thousandSep)) {
    const groups = raw.split(thousandSep);
    if (groups.slice(1).every((g) => g.length === 3)) {
      intPart = groups.join("");
    } else {
      // Versi/desimal gaya titik dalam teks ID: 2.0, 16.4
      intPart = groups[0];
      fracPart = groups.slice(1).join("");
    }
  }

  const whole = Number(intPart || "0");
  if (!Number.isSafeInteger(whole)) {
    const names = lang === "en" ? EN_DIGITS : ID_DIGITS;
    return digitsOnly.split("").map((d) => names[Number(d)]).join(" ");
  }
  if (!fracPart) return numberWords(whole, lang);
  const names = lang === "en" ? EN_DIGITS : ID_DIGITS;
  const fracWords = fracPart.split("").map((d) => names[Number(d)]).join(" ");
  return `${numberWords(whole, lang)} ${lang === "en" ? "point" : "koma"} ${fracWords}`;
}

/**
 * Membersihkan string teks mentah agar ramah pembacaan suara sintetis (TTS).
 * `lang` mengikuti bahasa jawaban agar kata angka cocok dengan voice-nya.
 */
export function cleanTextForTTS(text: string, lang: SpeechLang = "id"): string {
  if (!text || typeof text !== "string") return "";

  const cleaned = spokenPrices(
    text
      // 1. Buang blok kode fenced
      .replace(/```[\s\S]*?```/g, " ")
      // 2. Buang URL web (termasuk slug berdigit di dalamnya)
      .replace(/\bhttps?:\/\/\S+/gi, " ")
      .replace(/\bwww\.\S+/gi, " "),
    lang
  )
    // 3. Buang badge teknis [LOKAL], [CLOUD], dll.
    .replace(TECHNICAL_BADGES_REGEX, " ")
    // 4. Buang seluruh emoji Unicode
    .replace(EMOJI_REGEX, " ")
    // 5. Buang simbol bullet & dekoratif
    .replace(BULLET_SYMBOLS_REGEX, " ")
    // 6. Buang penanda markdown
    .replace(/[*_`~#>|]/g, " ")
    // 7. Ganti tanda panah dengan koma agar ada jeda intonasi
    .replace(/\s*(?:->|=>|→|←)\s*/g, ", ")
    // 8. Normalisasi kurung yang tersisa kosong atau ornamen ASCII
    .replace(/[\[\]{}]/g, " ")
    .replace(/\/{2,}/g, " ")
    // 9. Persen menjadi kata sebelum angka dikonversi
    .replace(/(\d)\s*%/g, `$1 ${lang === "en" ? "percent" : "persen"}`)
    // 10. Semua angka tersisa menjadi kata — tidak ada digit di teks suara,
    //     jadi tidak ada lagi bacaan digit demi digit untuk harga/ukuran.
    .replace(
      /\d{1,3}(?:[.,]\d{3})+(?:[.,]\d+)?|\d+(?:[.,]\d+)?/g,
      (raw, offset: number, whole: string) =>
        `${offset > 0 && /[A-Za-z]/.test(whole[offset - 1]) ? " " : ""}${spokenNumberToken(raw, lang)}`
    )
    // 11. Rapikan tanda koma ganda atau spasi berulang
    .replace(/,\s*,+/g, ", ")
    .replace(/\s+/g, " ")
    .trim();

  return cleaned;
}
