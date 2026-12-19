import { describe, it, expect } from "vitest";
import { cleanTextForTTS } from "@/lib/tts-sanitizer";
import { annotateRupiahPrices, spokenPrices } from "@/lib/price-words";

describe("TTS Sanitizer (cleanTextForTTS)", () => {
  it("harus menghapus seluruh emoji dan pictograph Unicode", () => {
    const input = "Halo! 👤 Pemesan: *Budi Santoso* 📦 Total: 💰 Rp 250.000 📊 Status: Sukses 🚀";
    const result = cleanTextForTTS(input);

    expect(result).not.toContain("👤");
    expect(result).not.toContain("📦");
    expect(result).not.toContain("💰");
    expect(result).not.toContain("📊");
    expect(result).not.toContain("🚀");
    expect(result).toContain("Halo!");
    expect(result).toContain("Pemesan: Budi Santoso");
    // Harga dibaca kata saja, tanpa digit/Rp yang dieja mesin suara.
    expect(result).toContain("Total: dua ratus lima puluh ribu rupiah");
    expect(result).not.toMatch(/\d/);
  });

  it("harus menghapus simbol bullet, bintang markdown, dan badge teknis", () => {
    const input = "[LOKAL] • Template Dashboard (x1) • Source Code API. [CLOUD] Selesai!";
    const result = cleanTextForTTS(input);

    expect(result).not.toContain("[LOKAL]");
    expect(result).not.toContain("[CLOUD]");
    expect(result).not.toContain("•");
    expect(result).toContain("Template Dashboard (x satu)");
    expect(result).toContain("Source Code API");
    expect(result).not.toMatch(/\d/);
  });

  it("harus menghapus URL dan penanda markdown", () => {
    const input = "Kunjungi website kami di https://sigitadi.id/order/INV-001 untuk **detail** _lengkap_.";
    const result = cleanTextForTTS(input);

    expect(result).not.toContain("https://");
    expect(result).not.toContain("**");
    expect(result).not.toContain("_");
    expect(result).toContain("Kunjungi website kami di");
    expect(result).toContain("detail lengkap");
  });

  it("harus menangani string kosong atau input non-string secara aman", () => {
    expect(cleanTextForTTS("")).toBe("");
    expect(cleanTextForTTS(null as unknown as string)).toBe("");
    expect(cleanTextForTTS(undefined as unknown as string)).toBe("");
  });

  it("harga teranotasi dibaca kata saja, bukan digit demi digit", () => {
    // Persis bentuk jawaban live Sigit_Bot untuk semua produk toko.
    const cases: Array<[string, string]> = [
      ["Infory — Rp97.000 (sembilan puluh tujuh ribu rupiah)", "Infory — sembilan puluh tujuh ribu rupiah"],
      ["VisualAds AI — Rp97.000 (sembilan puluh tujuh ribu rupiah)", "VisualAds AI — sembilan puluh tujuh ribu rupiah"],
      [
        "VPS NextGen 4 GB Singapura — Rp6.000.000 (enam juta rupiah)",
        "VPS NextGen empat GB Singapura — enam juta rupiah",
      ],
      [
        "VPS NextGen 2 GB Singapura — Rp4.000.000 (empat juta rupiah)",
        "VPS NextGen dua GB Singapura — empat juta rupiah",
      ],
    ];
    for (const [input, expected] of cases) {
      const result = cleanTextForTTS(input);
      expect(result).toBe(expected);
      expect(result).not.toMatch(/\d/);
      expect(result).not.toContain("Rp");
      // Tidak ada titik ribuan yang bisa memotong utterance di tengah harga.
      expect(result).not.toMatch(/\d\.\d/);
    }
  });

  it("harga tanpa anotasi, skala ringkas, dan dolar juga menjadi kata", () => {
    expect(cleanTextForTTS("Harganya Rp6.000.000.")).toBe("Harganya enam juta rupiah.");
    expect(cleanTextForTTS("Harganya Rp. 97.000,- sekali bayar")).toBe(
      "Harganya sembilan puluh tujuh ribu rupiah sekali bayar"
    );
    expect(cleanTextForTTS("Mulai Rp1,5 juta per proyek")).toBe(
      "Mulai satu juta lima ratus ribu rupiah per proyek"
    );
    expect(cleanTextForTTS("Lisensi $15 sekali bayar")).toBe("Lisensi lima belas dolar sekali bayar");
    expect(spokenPrices("Total 6.000.000 rupiah", "id")).toBe("Total enam juta rupiah");
    expect(cleanTextForTTS("It costs Rp6.000.000 (enam juta rupiah).", "en")).toBe(
      "It costs six million rupiah."
    );
    expect(cleanTextForTTS("It costs $15.99.", "en")).toBe(
      "It costs fifteen dollars and ninety nine cents."
    );
  });

  it("angka non-harga menjadi kata agar tidak dieja digit", () => {
    expect(cleanTextForTTS("Glosarium 1.410 entri, PromptMatrix 2.0, Next.js 16")).toBe(
      "Glosarium seribu empat ratus sepuluh entri, PromptMatrix dua koma nol, Next.js enam belas"
    );
    expect(cleanTextForTTS("Diskon 100% untuk 24 jam")).toBe(
      "Diskon seratus persen untuk dua puluh empat jam"
    );
  });

  it("teks tampil tetap digit berkelompok plus kata (anotasi tidak berubah)", () => {
    expect(annotateRupiahPrices("Harganya Rp6.000.000")).toBe(
      "Harganya Rp6.000.000 (enam juta rupiah)"
    );
    expect(annotateRupiahPrices("Harganya Rp97.000,00")).toBe(
      "Harganya Rp97.000 (sembilan puluh tujuh ribu rupiah)"
    );
  });
});
