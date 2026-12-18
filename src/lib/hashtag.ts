/**
 * Format tag menjadi hashtag yang valid untuk ditampilkan.
 *
 * Tag di data/metadata boleh berupa frasa alami ("API key",
 * "keamanan kredensial"), tetapi hashtag yang terlihat pengunjung
 * tidak boleh mengandung spasi atau tanda baca: "#API key" terbaca
 * sebagai hashtag "#API" plus kata lepas. Fungsi ini menggabungkan
 * kata menjadi CamelCase sambil mempertahankan akronim dan
 * kapitalisasi khas ("API key" -> "#APIKey",
 * "keamanan kredensial" -> "#KeamananKredensial",
 * "chatbot WhatsApp" -> "#ChatbotWhatsApp").
 * Tag satu kata dipertahankan apa adanya ("n8n" -> "#n8n").
 */
export function formatHashtag(tag: string): string {
  const words = tag
    .replace(/^#+/, "")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
  if (words.length === 0) return "#";
  if (words.length === 1) return `#${words[0]}`;
  const joined = words
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");
  return `#${joined}`;
}
