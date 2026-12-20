import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { scrollToSectionWithCorrection } from "@/lib/mobile-section-scroll";

const read = (p: string) => readFileSync(p, "utf8");

/**
 * Routing start menu mobile 20 Des 2026: Sigit memilih Artikel dari
 * start menu di HP, pendaratannya di bagian Proyek. Penyebabnya bukan
 * pemetaan item (app.id sudah benar), melainkan satu kali
 * scrollTo(offsetTop) di atas section content-visibility:auto
 * ber-placeholder 1400px: posisi artikel tebakan, lalu section
 * proyek/sertifikat/toko ter-render dengan tinggi asli dan mendorong
 * artikel jauh ke bawah.
 */
describe("scroll section mobile dengan koreksi pendaratan", () => {
  it("konvergen ke artikel walau section di antaranya membesar saat ter-render", () => {
    // Simulasi: urutan profil, layanan, proyek, sertifikat, toko,
    // artikel. Tinggi placeholder 1400; tinggi asli jauh lebih besar.
    const placeholder = 1400;
    const actual: Record<string, number> = {
      profil: 900,
      layanan: 1600,
      proyek: 3200,
      sertifikat: 2600,
      toko: 3000,
    };
    const order = Object.keys(actual);
    let scrollTop = 0;
    // Section dianggap ter-render (tinggi asli) begitu scroll melewati
    // awal placeholder-nya — meniru content-visibility:auto.
    const rendered = new Set<string>(["profil"]);
    const sectionTop = (id: string) => {
      let top = 0;
      for (const s of order) {
        if (s === id) return top;
        top += rendered.has(s) ? actual[s] : placeholder;
      }
      return top;
    };
    const artikelTop = () =>
      order.reduce(
        (sum, s) => sum + (rendered.has(s) ? actual[s] : placeholder),
        0
      );

    const queue: Array<() => void> = [];
    scrollToSectionWithCorrection({
      getScrollTop: () => scrollTop,
      scrollTo: (top) => {
        scrollTop = top;
        for (const s of order) {
          if (scrollTop >= sectionTop(s)) rendered.add(s);
        }
      },
      measureDelta: () => artikelTop() - scrollTop - 4,
      schedule: (fn) => {
        queue.push(fn);
        return () => {
          const i = queue.indexOf(fn);
          if (i >= 0) queue.splice(i, 1);
        };
      },
    });
    // Jalankan poll/koreksi sampai habis (batas aman anti-loop).
    for (let i = 0; i < 200 && queue.length; i++) queue.shift()!();

    // Pendaratan akhir: atas artikel sejajar atas container (+4px),
    // bukan berhenti di proyek seperti perilaku lama.
    expect(Math.abs(artikelTop() - scrollTop - 4)).toBeLessThanOrEqual(2);
    expect(scrollTop).toBeGreaterThan(sectionTop("toko"));
  });

  it("berhenti mengoreksi bila dibatalkan (sentuhan pengguna)", () => {
    let scrollTop = 0;
    const queue: Array<() => void> = [];
    const cancel = scrollToSectionWithCorrection({
      getScrollTop: () => scrollTop,
      scrollTo: (top) => {
        scrollTop = top;
      },
      measureDelta: () => 5000 - scrollTop,
      schedule: (fn) => {
        queue.push(fn);
        return () => {
          const i = queue.indexOf(fn);
          if (i >= 0) queue.splice(i, 1);
        };
      },
    });
    cancel();
    for (let i = 0; i < 50 && queue.length; i++) queue.shift()!();
    // Hanya scroll awal yang terjadi; tidak ada koreksi sesudah batal.
    expect(scrollTop).toBe(5000);
  });

  it("pemetaan item start menu mobile -> section yang benar, satu jalur", () => {
    const src = read("src/components/public/os/os-desktop-manager.tsx");
    // Item menu memakai id app-nya sendiri, bukan indeks/nomor.
    expect(src).toContain("onScrollTo(app.id)");
    expect(src).toContain("onScrollTo={(id) => {");
    // Urutan section mobile turun dari daftar app aktif yang sama.
    expect(src).toContain("const scrollSections = React.useMemo<AppId[]>(() => apps.map((a) => a.id), [apps]);");
    // Setiap id merender section-nya sendiri.
    for (const [id, component] of [
      ["profil", "<HeroSection"],
      ["layanan", "<ServicesSection"],
      ["proyek", "<FeaturedProjectsSection"],
      ["sertifikat", "<CertificatesSection"],
      ["toko", "<ProductsSection"],
      ["artikel", "<ArticlesSection"],
      ["testimoni", "<TestimonialsSection"],
      ["kontak", "<ContactSection"],
    ] as const) {
      expect(src, id).toContain(`{id === "${id}" && ${component}`);
    }
    // Jalur mobile memakai koreksi pendaratan, bukan offsetTop sekali.
    expect(src).toContain("scrollToSectionWithCorrection({");
    expect(src).not.toContain("root.scrollTo({ top: el.offsetTop - 4");
    expect(src).not.toContain("root.scrollTop = el.offsetTop - 4");
  });
});

describe("refresh kembali ke bagian terakhir dibaca", () => {
  const src = read("src/components/public/os/os-desktop-manager.tsx");

  it("hash valid mendarat di section itu; tanpa hash tetap profil", () => {
    // State awal profil untuk kunjungan baru tanpa hash.
    expect(src).toContain('useState<AppId>("profil")');
    // Deep-link mobile: hash -> section + pulihkan offset baca.
    expect(src).toContain("scrollToSection(id, restoreOffset)");
    expect(src).toContain('window.sessionStorage.getItem("sigitos_mobile_pos")');
    // Tanpa hash valid tidak ada scroll paksa.
    expect(src).toContain('if (!id || id === "profil") return;');
  });

  it("pilihan start menu memperbarui hash ke section tujuan", () => {
    expect(src).toContain('const hash = id === "profil" ? "" : "#" + id;');
    expect(src).toContain("window.history.replaceState(");
  });

  it("mount awal tidak menimpa deep-link dengan profil", () => {
    // Efek resize hanya transisi desktop -> mobile, bukan mount awal.
    expect(src).toContain('if (viewMode !== "mobile" || prev !== "desktop") return;');
    // Sinkron hash scroll-spy digerbang scroll manual pengguna.
    expect(src).toContain("if (userScrolledRef.current) {");
    expect(src).toContain('window.sessionStorage.setItem(\n                "sigitos_mobile_pos"');
  });

  it("onDone terpanggil sekali saat pendaratan sejajar", () => {
    let scrollTop = 0;
    let done = 0;
    const queue: Array<() => void> = [];
    scrollToSectionWithCorrection(
      {
        getScrollTop: () => scrollTop,
        scrollTo: (top) => {
          scrollTop = top;
        },
        measureDelta: () => 3000 - scrollTop,
        schedule: (fn) => {
          queue.push(fn);
          return () => {};
        },
      },
      { onDone: () => { done += 1; } }
    );
    for (let i = 0; i < 50 && queue.length; i++) queue.shift()!();
    expect(scrollTop).toBe(3000);
    expect(done).toBe(1);
  });
});

describe("refresh #artikel di HP tidak balik ke Profil (regresi PR #302)", () => {
  const src = read("src/components/public/os/os-desktop-manager.tsx");

  it("deep-link mobile menunggu mounted, bukan jalan di kerangka netral", () => {
    // Render pertama !mounted = kerangka netral, section belum ada.
    expect(src).toContain("if (!mounted) {");
    // Effect deep-link digerbang mounted dan bergantung padanya, jadi
    // ia jalan lagi sesudah section mobile benar-benar ter-render.
    expect(src).toContain('if (!mounted || viewMode !== "mobile") return;');
    expect(src).toContain("}, [mounted, viewMode, scrollToSection]);");
  });

  it("percobaan scroll diulang sampai ref siap, tidak gagal diam-diam", () => {
    // scrollToSection melaporkan kegagalan ref kosong ke pemanggil.
    expect(src).toContain("if (!el || !root) return false;");
    expect(src).toContain("if (scrollToSection(id, restoreOffset)) return;");
    expect(src).toContain("if (attempts < 120) raf = requestAnimationFrame(attempt);");
  });

  it("ketukan biasa tidak membatalkan pendaratan / menimpa hash", () => {
    // Hanya geseran (touchmove) dan roda yang dianggap scroll manual.
    expect(src).not.toContain('addEventListener("touchstart"');
    expect(src).toContain('root.addEventListener("touchmove", markUserScroll');
    expect(src).toContain('root.addEventListener("touchmove", interrupt');
  });

  it("tanpa hash tetap profil dan start menu tetap satu jalur", () => {
    expect(src).toContain('if (!id || id === "profil") return;');
    expect(src).toContain("onScrollTo(app.id)");
  });
});
