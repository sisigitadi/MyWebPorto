import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Bot,
  Compass,
  Eye,
  Globe2,
  RefreshCw,
  Users,
  Wifi,
  MapPin,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  getVisitorAnalytics,
  type AnalyticsClassFilter,
  type AnalyticsRange,
  type VisitorClass,
} from "@/lib/visitor-analytics";
import {
  getAnalyticsEventsSummary,
  type AnalyticsSection,
} from "@/lib/analytics-events";
import { getGscConnectionStatus } from "@/lib/gsc-oauth";
import { GscConnectButton } from "@/components/admin/gsc-connect-button";
import { withTimeout } from "@/lib/data-cache";

// Admin membaca DB dingin; batas fungsi default bisa memotong render
// menjadi halaman timeout. 60 detik memberi ruang query sah selesai,
// sementara timeout query di src/db/index.ts mencegah gantung tanpa akhir.
export const maxDuration = 60;

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface PageProps {
  searchParams: Promise<{
    gsc?: string;
    range?: string;
    bots?: string;
    class?: string;
  }>;
}

export default async function AdminAnalyticsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const rawRange = params.range;
  const range: AnalyticsRange =
    rawRange === "today" || rawRange === "7d" || rawRange === "30d" || rawRange === "all"
      ? rawRange
      : "30d";

  // Filter kelas kunjungan; tautan lama ?bots=1/0 dipetakan ke sistem baru.
  const classFilter: AnalyticsClassFilter =
    params.class === "human" || params.class === "automation" || params.class === "unknown" || params.class === "all"
      ? params.class
      : params.bots === "1"
        ? "all"
        : "human";

  // Batas 15 detik per sumber: DB dingin/lambat tidak boleh menggantung
  // halaman sampai timeout platform. Bila lewat, tampilkan pemberitahuan
  // jujur + tombol coba lagi, bukan angka nol palsu.
  const [data, events, gscStatus] = await Promise.all([
    withTimeout(getVisitorAnalytics(range, classFilter), 15_000, "admin-analytics:visitor").catch(() => null),
    withTimeout(getAnalyticsEventsSummary(range), 15_000, "admin-analytics:events").catch(() => null),
    withTimeout(getGscConnectionStatus(), 15_000, "admin-analytics:gsc").catch(
      () => ({ state: "belum-izin", connectedAt: null }) as const
    ),
  ]);
  if (!data || !events) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl sm:text-2xl font-bold font-heading tracking-tight">Visitor Analytics</h1>
        <Card>
          <CardHeader>
            <CardTitle>Data analitik sedang lambat dimuat</CardTitle>
            <CardDescription>
              Database belum menjawab dalam 15 detik, jadi angka tidak ditampilkan
              daripada menampilkan nol yang menyesatkan. Ini biasanya pulih sendiri
              dalam semenit.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/admin/analytics">Coba lagi</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }
  const gscNotice: Record<string, string> = {
    terhubung: "Search Console terhubung (izin hanya membaca).",
    terputus: "Search Console diputuskan dan tokennya dicabut.",
    ditolak: "Persetujuan Search Console dibatalkan; belum terhubung.",
    gagal: "Persetujuan Search Console gagal; coba lagi dari tombol di bawah.",
    "env-belum":
      "Env GSC_OAUTH_CLIENT_ID/GSC_OAUTH_CLIENT_SECRET belum terpasang di Vercel Production.",
  };

  const classLabels: Record<AnalyticsClassFilter, string> = {
    human: "Manusia",
    automation: "Otomasi",
    unknown: "Belum Jelas",
    all: "Semua",
  };
  const dataSinceLabel = data.dataSince
    ? new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Jakarta",
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(data.dataSince))
    : null;

  const rangeLabels: Record<AnalyticsRange, string> = {
    today: "Hari Ini",
    "7d": "7 Hari Terakhir",
    "30d": "30 Hari Terakhir",
    all: "Semua Waktu",
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-heading tracking-tight flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" /> Visitor Analytics
            <Badge variant="outline" className="text-[10px] h-5 px-1.5 text-emerald-800 dark:text-emerald-300 border-emerald-500/40">
              Aktif // Teroptimasi
            </Badge>
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Tayangan dipisah Manusia / Otomasi / Belum Jelas dari sinyal jaringan, kota datacenter, dan User-Agent.
            {dataSinceLabel ? ` Data tercatat sejak ${dataSinceLabel}.` : ""} Kunjungan perangkat yang pernah membuka admin tidak dicatat.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Time range selector */}
          <div className="inline-flex rounded-md shadow-xs bg-muted p-0.5 text-xs">
            {(["today", "7d", "30d", "all"] as AnalyticsRange[]).map((r) => {
              const active = range === r;
              return (
                <Link
                  key={r}
                  href={`/admin/analytics?range=${r}&class=${classFilter}`}
                  className={`px-2.5 py-1.5 rounded-sm font-medium transition-colors ${
                    active
                      ? "bg-background text-foreground shadow-xs font-bold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {rangeLabels[r]}
                </Link>
              );
            })}
          </div>

          {/* Filter kelas kunjungan */}
          <div className="inline-flex rounded-md shadow-xs bg-muted p-0.5 text-xs" aria-label="Filter kelas kunjungan">
            {(["human", "automation", "unknown", "all"] as AnalyticsClassFilter[]).map((c) => {
              const active = classFilter === c;
              return (
                <Link
                  key={c}
                  href={`/admin/analytics?range=${range}&class=${c}`}
                  className={`px-2.5 py-1.5 rounded-sm font-medium transition-colors ${
                    active
                      ? "bg-background text-foreground shadow-xs font-bold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {classLabels[c]}
                </Link>
              );
            })}
          </div>

          <Button asChild variant="outline" size="sm" className="h-8 text-xs gap-1.5">
            <Link href={`/admin/analytics?range=${range}&class=${classFilter}`}>
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Segarkan</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Kartu per kelas: angka manusia tidak lagi tercampur otomasi */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {(
          [
            { key: "human", label: "Manusia", icon: Users, color: "text-emerald-800 dark:text-emerald-300", note: "Jaringan residensial / Indonesia / referrer pencarian-sosial" },
            { key: "automation", label: "Otomasi", icon: Bot, color: "text-amber-800 dark:text-amber-300", note: "Bot berlabel, ASN/kota datacenter, cloud" },
            { key: "unknown", label: "Belum Jelas", icon: Compass, color: "text-muted-foreground", note: "Sinyal tidak cukup kuat, tidak dipaksa" },
          ] as { key: VisitorClass; label: string; icon: typeof Users; color: string; note: string }[]
        ).map(({ key, label, icon: Icon, color, note }) => {
          const stat = data.classBreakdown[key];
          return (
            <Card key={key} className="hover:border-foreground/30 transition-all">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  {label} ({rangeLabels[range]})
                </CardTitle>
                <Icon className={`h-4 w-4 ${color}`} />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold font-mono ${color}`}>
                  {stat.hits.toLocaleString("id-ID")}
                  <span className="text-xs font-sans font-medium text-muted-foreground"> tayangan</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {stat.unique.toLocaleString("id-ID")} pengunjung unik · hari ini {stat.todayHits.toLocaleString("id-ID")} tayangan / {stat.todayUnique.toLocaleString("id-ID")} unik
                </p>
                <p className="text-[11px] text-muted-foreground/80 mt-1">{note}</p>
              </CardContent>
            </Card>
          );
        })}

        <Card className="hover:border-foreground/30 transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Rincian: {classLabels[classFilter]}
            </CardTitle>
            <Eye className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono text-[var(--vt-ink)]">
              {data.totalHits.toLocaleString("id-ID")}
              <span className="text-xs font-sans font-medium text-muted-foreground"> tayangan</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {data.uniqueVisitors.toLocaleString("id-ID")} pengunjung unik ({rangeLabels[range]})
              {dataSinceLabel ? ` · data sejak ${dataSinceLabel}` : ""}
            </p>
            <p className="text-[11px] text-muted-foreground/80 mt-1">
              Semua rincian di bawah mengikuti filter kelas ini. Tayangan bukan jumlah orang.
            </p>
          </CardContent>
        </Card>
      </div>


      {/* Klik & minat per bagian: bahan review dan revisi konten */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Eye className="h-4 w-4 text-primary" /> Klik &amp; Minat per Bagian
          </CardTitle>
          <CardDescription>
            Klik Beli toko, CTA/email layanan, klik keluar artikel, dan membuka
            proyek/sertifikat ({rangeLabels[range]}). Angka utama manusia;
            otomasi dan belum jelas dipisah. Klik bukan penjualan.
            {events.dataSince
              ? ` Pencatatan klik mulai ${new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "short", year: "numeric" }).format(new Date(events.dataSince))}.`
              : " Belum ada klik tercatat; pencatatan mulai sejak fitur ini live."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex flex-wrap gap-2 text-xs">
            <Badge variant="outline">Klik manusia: {events.totalClicksHuman.toLocaleString("id-ID")}</Badge>
            <Badge variant="outline">Klik otomasi: {events.totalClicksAutomation.toLocaleString("id-ID")}</Badge>
            <Badge variant="outline">Klik belum jelas: {events.totalClicksUnknown.toLocaleString("id-ID")}</Badge>
          </div>
          {(
            [
              ["toko", "Toko — klik Beli per produk"],
              ["layanan", "Layanan — tayangan & klik CTA/email"],
              ["artikel", "Artikel — pembaca & klik ke layanan/toko"],
              ["proyek", "Proyek — dibuka"],
              ["sertifikat", "Sertifikat — dibuka"],
            ] as [AnalyticsSection, string][]
          ).map(([section, label]) => (
            <div key={section} className="space-y-1.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{label}</h3>
              {events.bySection[section].length === 0 ? (
                <p className="text-xs text-muted-foreground">Belum ada data pada periode ini.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="text-left text-muted-foreground">
                        <th className="py-1 pr-2 font-medium">Item</th>
                        <th className="py-1 pr-2 font-medium text-right">Dilihat (manusia)</th>
                        <th className="py-1 pr-2 font-medium text-right">Klik (manusia)</th>
                        <th className="py-1 pr-2 font-medium text-right">Klik per 100 lihat</th>
                        <th className="py-1 font-medium text-right">Otomasi / belum jelas</th>
                      </tr>
                    </thead>
                    <tbody>
                      {events.bySection[section].slice(0, 10).map((row) => (
                        <tr key={row.itemSlug} className="border-t border-border/60">
                          <td className="py-1.5 pr-2">
                            <span className="font-medium">{row.itemLabel || row.itemSlug}</span>
                            {row.itemLabel ? (
                              <span className="block font-mono text-[10px] text-muted-foreground">{row.itemSlug}</span>
                            ) : null}
                          </td>
                          <td className="py-1.5 pr-2 text-right font-mono">{row.viewsHuman.toLocaleString("id-ID")}</td>
                          <td className="py-1.5 pr-2 text-right font-mono font-bold">{row.clicksHuman.toLocaleString("id-ID")}</td>
                          <td className="py-1.5 pr-2 text-right font-mono">
                            {row.clickRateHuman === null ? "—" : row.clickRateHuman.toLocaleString("id-ID")}
                          </td>
                          <td className="py-1.5 text-right font-mono text-muted-foreground">
                            {row.clicksAutomation.toLocaleString("id-ID")} / {row.clicksUnknown.toLocaleString("id-ID")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
          {events.recentBuyClicks.length > 0 ? (
            <div className="space-y-1.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Klik Beli terakhir
              </h3>
              <ul className="space-y-1 text-xs text-muted-foreground">
                {events.recentBuyClicks.map((click, idx) => (
                  <li key={idx}>
                    {new Intl.DateTimeFormat("id-ID", {
                      timeZone: "Asia/Jakarta",
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    }).format(new Date(click.createdAt))}{" "}
                    WIB — {click.itemLabel || click.itemSlug || "produk"} dari{" "}
                    <span className="font-mono">{click.sourcePath}</span> (
                    {click.visitorClass === "human"
                      ? "manusia"
                      : click.visitorClass === "automation"
                        ? "otomasi"
                        : "belum jelas"}
                    )
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <p className="text-[11px] text-muted-foreground/80">
            Cara membaca: ramai dilihat tapi sedikit diklik berarti ajakan atau
            harga perlu direvisi. Sedikit dilihat tapi rasio klik tinggi berarti
            tinggal dipromosikan. Penjualan affiliate tetap dilihat di partner.
          </p>
        </CardContent>
      </Card>

      {/* Main Breakdown: Top Pages & Top Referrers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Pages */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Compass className="h-4 w-4 text-primary" /> Halaman Paling Banyak Dikunjungi
            </CardTitle>
            <CardDescription>
              Path URL dengan intensitas kunjungan tertinggi ({rangeLabels[range]}).
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
            {data.topPages.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground">
                Belum ada data kunjungan tercatat pada periode ini.
              </div>
            ) : (
              <div className="space-y-2.5">
                {data.topPages.map((page, idx) => {
                  const pct =
                    data.totalHits > 0 ? Math.round((page.hits / data.totalHits) * 100) : 0;
                  return (
                    <div key={page.path} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 truncate pr-2">
                          <span className="font-mono text-[10px] text-muted-foreground w-4">
                            #{idx + 1}
                          </span>
                          <Link
                            href={page.path}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono truncate hover:underline hover:text-primary flex items-center gap-1"
                            title={page.path}
                          >
                            <span>{page.path}</span>
                            <ArrowUpRight className="h-2.5 w-2.5 text-muted-foreground shrink-0" />
                          </Link>
                        </div>
                        <div className="flex items-center gap-3 shrink-0 text-muted-foreground font-mono">
                          <span className="text-[11px] font-bold text-foreground">
                            {page.hits.toLocaleString("id-ID")} hit
                          </span>
                          <span className="text-[10px]">
                            ({page.unique.toLocaleString("id-ID")} unik)
                          </span>
                        </div>
                      </div>
                      <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all"
                          style={{ width: `${Math.max(pct, 2)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Referrers */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Globe2 className="h-4 w-4 text-[var(--vt-blue)]" /> Sumber Trafik (Referrers)
            </CardTitle>
            <CardDescription>
              Asal usul tautan luar dan mesin pencari yang mendatangkan pengunjung.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
            {data.topReferrers.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground">
                Belum ada data referrer tercatat pada periode ini.
              </div>
            ) : (
              <div className="space-y-2.5">
                {data.topReferrers.map((ref) => {
                  const pct =
                    data.totalHits > 0 ? Math.round((ref.hits / data.totalHits) * 100) : 0;
                  return (
                    <div key={ref.domain} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <div className="font-medium text-foreground truncate pr-2 flex items-center gap-1.5">
                          <span>{ref.domain}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 font-mono">
                          <span className="font-bold text-foreground">
                            {ref.hits.toLocaleString("id-ID")}
                          </span>
                          <span className="text-muted-foreground text-[10px]">({pct}%)</span>
                        </div>
                      </div>
                      <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[var(--vt-blue)] rounded-full transition-all"
                          style={{ width: `${Math.max(pct, 2)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Geografi & Sebaran Lokasi Pengunjung (Negara & Lokasi Lengkap) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Asal Negara */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Globe2 className="h-4 w-4 text-indigo-600" /> Asal Negara Pengunjung
            </CardTitle>
            <CardDescription>
              Distribusi negara asal pengunjung berdasarkan edge geolocation headers ({rangeLabels[range]}).
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
            {data.countryBreakdown.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground">
                Belum ada data negara tercatat pada periode ini.
              </div>
            ) : (
              <div className="space-y-2.5">
                {data.countryBreakdown.map((item) => (
                  <div key={item.code} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="font-medium text-foreground truncate pr-2 flex items-center gap-2">
                        <span className="text-base shrink-0">{item.flag}</span>
                        <span className="truncate">{item.name}</span>
                        <span className="text-[10px] text-muted-foreground font-mono">({item.code})</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 font-mono">
                        <span className="font-bold text-foreground">
                          {item.count.toLocaleString("id-ID")}
                        </span>
                        <span className="text-muted-foreground text-[10px]">({item.percentage}%)</span>
                      </div>
                    </div>
                    <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 rounded-full transition-all"
                        style={{ width: `${Math.max(item.percentage, 2)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Lokasi Lengkap (Kota, Wilayah/Provinsi, Negara) */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <MapPin className="h-4 w-4 text-emerald-600" /> Sebaran Lokasi Lengkap (Location)
            </CardTitle>
            <CardDescription>
              Detail kota dan wilayah administrasi/provinsi pengunjung ({rangeLabels[range]}).
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
            {data.locationBreakdown.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground">
                Belum ada data lokasi tercatat pada periode ini.
              </div>
            ) : (
              <div className="space-y-2.5">
                {data.locationBreakdown.map((item, idx) => (
                  <div key={`${item.fullLocation}-${idx}`} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="font-medium text-foreground truncate pr-2 flex items-center gap-2">
                        <span className="text-base shrink-0">{item.flag}</span>
                        <span className="truncate">{item.fullLocation}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 font-mono">
                        <span className="font-bold text-foreground">
                          {item.count.toLocaleString("id-ID")}
                        </span>
                        <span className="text-muted-foreground text-[10px]">({item.percentage}%)</span>
                      </div>
                    </div>
                    <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 rounded-full transition-all"
                        style={{ width: `${Math.max(item.percentage, 2)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Network & ISP Distribution */}
      <div>
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Wifi className="h-4 w-4 text-cyan-600" /> Penyedia Jaringan & ISP (Network)
            </CardTitle>
            <CardDescription>
              Operator jaringan / organisasi ASN visitor ({rangeLabels[range]}). Tipe koneksi seluler bukan penyedia.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
            {data.networkBreakdown.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground">
                Belum ada data jaringan/ISP terdeteksi pada periode ini.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2.5">
                {data.networkBreakdown.map((item) => (
                  <div key={item.network} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="font-medium text-foreground truncate pr-2 flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-cyan-500 shrink-0" />
                        <span className="truncate font-mono">{item.network}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 font-mono">
                        <span className="font-bold text-foreground">
                          {item.count.toLocaleString("id-ID")}
                        </span>
                        <span className="text-muted-foreground text-[10px]">({item.percentage}%)</span>
                      </div>
                    </div>
                    <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-cyan-600 rounded-full transition-all"
                        style={{ width: `${Math.max(item.percentage, 2)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
            {data.connectionBreakdown.length > 0 && (
              <p className="text-[11px] text-muted-foreground mt-3">
                Tipe koneksi tercatat (data lama):{" "}
                {data.connectionBreakdown
                  .map((c) => `${c.name} ${c.count.toLocaleString("id-ID")} (${c.percentage}%)`)
                  .join(" · ")}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Visits Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Activity className="h-4 w-4 text-primary" /> Log Kunjungan Terbaru (Waktu Asia/Jakarta)
          </CardTitle>
          <CardDescription>
            30 entri hit historis tersimpan dalam zona waktu WIB (UTC+7) di database PostgreSQL (Supabase).
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data.recentVisits.length === 0 ? (
            <div className="py-8 text-center text-xs text-muted-foreground">
              Belum ada log kunjungan tersimpan di database.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="border-b border-border/60 text-muted-foreground font-mono">
                  <tr>
                    <th className="py-2 pr-3">Waktu (WIB / Jakarta)</th>
                    <th className="py-2 px-3">Halaman</th>
                    <th className="py-2 px-3">Lokasi (Location)</th>
                    <th className="py-2 px-3">Jaringan (Network)</th>
                    <th className="py-2 px-3">Tipe</th>
                    <th className="py-2 px-3">Referrer</th>
                    <th className="py-2 pl-3 text-right">Visitor ID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40 font-mono">
                  {data.recentVisits.map((visit) => (
                    <tr key={visit.id} className="hover:bg-muted/40 transition-colors">
                      <td className="py-2.5 pr-3 text-muted-foreground whitespace-nowrap">
                        <span className="text-foreground font-semibold">
                          {new Intl.DateTimeFormat("id-ID", {
                            timeZone: "Asia/Jakarta",
                            hour: "2-digit",
                            minute: "2-digit",
                            second: "2-digit",
                          }).format(new Date(visit.createdAt))}{" "}
                          WIB
                        </span>{" "}
                        <span className="text-[10px] text-muted-foreground">
                          ({new Intl.DateTimeFormat("id-ID", {
                            timeZone: "Asia/Jakarta",
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                          }).format(new Date(visit.createdAt))})
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-foreground max-w-[180px] truncate" title={visit.path}>
                        {visit.path}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 font-sans">
                          <span className="text-sm shrink-0" title={visit.countryName}>{visit.countryFlag}</span>
                          <span className="text-foreground font-medium truncate max-w-[170px]" title={visit.fullLocation}>
                            {visit.fullLocation}
                          </span>
                        </span>
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        {visit.network ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-foreground font-mono truncate max-w-[150px]" title={visit.network}>
                            <Wifi className="h-2.5 w-2.5 text-cyan-500 shrink-0" />
                            <span className="truncate">{visit.network}</span>
                          </span>
                        ) : (
                          <span className="text-muted-foreground/60 italic font-sans">-</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <Badge
                          variant="outline"
                          title={visit.classReason}
                          className={`text-[10px] h-4 px-1.5 font-mono ${
                            visit.visitorClass === "automation"
                              ? "text-amber-800 dark:text-amber-300 border-amber-500/40"
                              : visit.visitorClass === "human"
                                ? "text-emerald-800 dark:text-emerald-300 border-emerald-500/40"
                                : "text-muted-foreground border-border"
                          }`}
                        >
                          {visit.visitorClass === "automation" ? "Otomasi" : visit.visitorClass === "human" ? "Manusia" : "Belum Jelas"}
                        </Badge>
                      </td>
                      <td className="py-2.5 px-3 max-w-[140px] truncate text-muted-foreground text-[11px]" title={visit.referrer || "Direct"}>
                        {visit.referrer || "Direct"}
                      </td>
                      <td className="py-2.5 pl-3 text-right text-muted-foreground/70">
                        <code>#{visit.ipHashShort}</code>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Status connector agent — ringkas, satu kartu, tanpa kunci ditampilkan */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Connector Agent (Anchi)</CardTitle>
          <CardDescription>
            Jalur resmi agent membaca analitik/katalog dan membuat draft.
            Aksi berdampak (publish, hapus, harga, pengaturan) terkunci
            persetujuan Anda per aksi dan tercatat di audit log.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-2 text-sm">
          <Badge variant="outline" className={process.env.SIGITADI_CONNECTOR_API_KEY ? "text-emerald-800 border-emerald-500/40" : "text-amber-800 border-amber-500/40"}>
            {process.env.SIGITADI_CONNECTOR_API_KEY ? "Aktif" : "Belum diaktifkan (env kunci kosong)"}
          </Badge>
          <span className="text-muted-foreground">
            Baca: analitik, katalog, kesehatan, domain/SSL, distribusi.
            Draft selalu tidak tayang.
          </span>
          <div className="flex w-full flex-wrap items-center gap-2 border-t pt-3">
            <Badge
              variant="outline"
              className={
                gscStatus.state === "terhubung"
                  ? "text-emerald-800 border-emerald-500/40"
                  : "text-amber-800 border-amber-500/40"
              }
            >
              {gscStatus.state === "terhubung"
                ? "Search Console terhubung (read-only)"
                : gscStatus.state === "env-belum"
                  ? "Search Console: env OAuth belum terpasang"
                  : "Search Console: tinggal persetujuan Anda"}
            </Badge>
            {gscStatus.state === "terhubung" ? (
              <form method="post" action="/api/admin/gsc-oauth/disconnect">
                <Button type="submit" variant="outline" size="sm" className="min-h-11">
                  Putuskan Search Console
                </Button>
              </form>
            ) : (
              <GscConnectButton />
            )}
            <span className="text-muted-foreground">
              Izin Google hanya membaca data Search Console; bisa dicabut
              kapan saja dari tombol ini atau akun Google Anda.
            </span>
            {params.gsc && gscNotice[params.gsc] ? (
              <span className="w-full font-medium">{gscNotice[params.gsc]}</span>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
