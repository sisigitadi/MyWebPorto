/**
 * Kerangka muat admin: navigasi antarhalaman admin langsung memberi
 * umpan balik visual selagi data halaman tujuan dibaca dari DB,
 * bukan layar diam yang terasa menggantung.
 */
export default function AdminLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Memuat halaman admin">
      <div className="h-8 w-56 animate-pulse rounded-md bg-muted" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-xl bg-muted" />
      <p className="text-sm text-muted-foreground">Memuat data admin…</p>
    </div>
  );
}
