/**
 * Scroll ke section mode mobile dengan koreksi pendaratan.
 *
 * Section mobile memakai `content-visibility: auto` dengan tinggi
 * placeholder (`contain-intrinsic-size: auto 1400px`). Posisi section
 * tujuan yang dihitung sebelum scroll karena itu hanya tebakan: saat
 * scroll melewati section di antaranya, section itu ter-render dengan
 * tinggi aslinya (sering jauh lebih tinggi dari 1400px) dan mendorong
 * tujuan lebih ke bawah. Satu kali `scrollTo(offsetTop)` mendarat di
 * section yang salah — laporan Sigit 20 Des 2026: pilih Artikel dari
 * start menu mobile, mendaratnya di bagian Proyek.
 *
 * Perbaikannya: scroll halus ke tebakan awal, tunggu scroll berhenti,
 * lalu ukur ulang selisih posisi tujuan dan koreksi seketika; ulangi
 * sampai tujuan sejajar (layout berhenti bergeser) atau batas koreksi
 * tercapai. Interaksi pengguna (sentuh/roda) membatalkan koreksi agar
 * tidak melawan scroll manual.
 */
export interface SectionScrollEnv {
  /** Posisi scroll container saat ini. */
  getScrollTop: () => number;
  /** Geser container ke posisi absolut `top`. */
  scrollTo: (top: number, behavior: "smooth" | "auto") => void;
  /**
   * Selisih px antara posisi atas section tujuan dan posisi atas
   * container (dikurangi offset kecil). 0 = sudah sejajar persis.
   * null = tujuan/container sudah tidak ada.
   */
  measureDelta: () => number | null;
  /** Jadwalkan callback; kembalikan fungsi pembatalnya. */
  schedule: (fn: () => void, ms: number) => () => void;
}

export interface SectionScrollOptions {
  /** Jarak poll menunggu scroll berhenti (ms). */
  pollMs?: number;
  /** Batas menunggu scroll halus berhenti sebelum koreksi paksa (ms). */
  settleTimeoutMs?: number;
  /** Maksimum koreksi seketika sesudah scroll awal. */
  maxCorrections?: number;
  /** Toleransi selisih akhir (px). */
  tolerancePx?: number;
  /** Dipanggil sekali saat pendaratan selesai (sejajar/batas koreksi). */
  onDone?: () => void;
}

/**
 * Mulai scroll ke section tujuan. Mengembalikan fungsi batal; panggil
 * saat pengguna menyentuh/menggeser manual atau tujuan berganti.
 */
export function scrollToSectionWithCorrection(
  env: SectionScrollEnv,
  options: SectionScrollOptions = {}
): () => void {
  const pollMs = options.pollMs ?? 100;
  const settleTimeoutMs = options.settleTimeoutMs ?? 1600;
  const maxCorrections = options.maxCorrections ?? 8;
  const tolerancePx = options.tolerancePx ?? 2;

  let cancelled = false;
  let cancelScheduled: (() => void) | null = null;
  const cancel = () => {
    cancelled = true;
    cancelScheduled?.();
    cancelScheduled = null;
  };

  const initialDelta = env.measureDelta();
  if (initialDelta === null) return cancel;
  if (Math.abs(initialDelta) <= tolerancePx) {
    options.onDone?.();
    return cancel;
  }
  env.scrollTo(env.getScrollTop() + initialDelta, "smooth");

  let waitedMs = 0;
  let lastScrollTop = env.getScrollTop();
  let stablePolls = 0;
  let corrections = 0;

  const step = () => {
    if (cancelled) return;
    const scrollTop = env.getScrollTop();
    if (scrollTop !== lastScrollTop) {
      lastScrollTop = scrollTop;
      stablePolls = 0;
    } else {
      stablePolls += 1;
    }
    waitedMs += pollMs;

    const settled = stablePolls >= 2 || waitedMs >= settleTimeoutMs;
    if (!settled) {
      cancelScheduled = env.schedule(step, pollMs);
      return;
    }

    const delta = env.measureDelta();
    if (delta === null) return;
    if (Math.abs(delta) <= tolerancePx || corrections >= maxCorrections) {
      options.onDone?.();
      return;
    }
    corrections += 1;
    // Koreksi seketika: layout baru saja bergeser karena section di
    // antaranya ter-render; animasi halus lagi hanya mengulang tebakan.
    env.scrollTo(env.getScrollTop() + delta, "auto");
    // Beri kesempatan section berikutnya ter-render & layout bergeser
    // lagi sebelum mengukur ulang.
    waitedMs = 0;
    stablePolls = 0;
    lastScrollTop = env.getScrollTop();
    cancelScheduled = env.schedule(step, pollMs);
  };

  cancelScheduled = env.schedule(step, pollMs);
  return cancel;
}
