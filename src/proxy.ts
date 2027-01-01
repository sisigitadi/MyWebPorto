import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { hasClerkPublishableKey, isProduction } from "@/lib/env";
import { isAdminOwnerConfigured } from "@/lib/admin-auth";
import { resolveSectionRedirect } from "@/lib/section-redirects";
import { resolveHostRedirectUrl } from "@/lib/canonical-host";
import { langCookieValue, parseLanguage } from "@/lib/lang-cookie";
import {
  parseStoredRedirects,
  resolveConnectorRedirect,
  type ConnectorRedirect,
} from "@/lib/connector-redirects";

// Next.js 16: middleware.ts di-rename menjadi proxy.ts (logika gate identik,
// hanya nama file yang berubah — lihat docs Next 16 + clerkMiddleware Clerk).
// createRouteMatcher() deprecated di Clerk (log runtime warning); untuk logika
// non-auth pakai matching native sesuai anjuran Clerk.
const isAdminRoute = (req: NextRequest): boolean =>
  req.nextUrl.pathname.startsWith("/admin") ||
  req.nextUrl.pathname.startsWith("/api/admin");

/**
 * Tempel cookie bahasa pada respons. Wajib untuk ?lang=id: parameternya
 * dibuang redirect kanonikal di bawah, jadi cookie inilah satu-satunya
 * sinyal yang sampai ke client bahwa pengunjung minta Indonesia — tanpa
 * ini localStorage "en" lama menang dan ?lang=id tidak pernah bekerja.
 */
function withLangCookie(res: NextResponse, lang: "id" | "en"): NextResponse {
  res.headers.append("set-cookie", langCookieValue(lang));
  return res;
}

/**
 * Konsolidasi varian URL pre-fill form kontak ke URL kanonik.
 *
 * Dulu tombol "diskusikan artikel/proyek/layanan" membangun
 * "/?contactSubject=…&contactBody=…#kontak". Setiap konten menciptakan satu
 * varian homepage dengan HTML identik dengan "/" → Google menandainya
 * "Crawled - currently not indexed" (duplikat, boros crawl budget). Pre-fill
 * sekarang dibawa via sessionStorage (lihat prefillContact() di
 * src/lib/contact-link.ts); varian lama yang sudah di-crawl/di-bookmark
 * di-redirect permanen (308) ke URL bersih supaya link equity terkonsolidasi
 * dan varian duplikat segera keluar dari indeks.
 */
export function consolidateContactPrefill(req: NextRequest): NextResponse | null {
  const { searchParams } = req.nextUrl;
  if (!searchParams.has("contactSubject") && !searchParams.has("contactBody")) {
    return null;
  }

  const url = req.nextUrl.clone();
  url.searchParams.delete("contactSubject");
  url.searchParams.delete("contactBody");
  if (url.searchParams.get("lang") === "id") {
    url.searchParams.delete("lang");
  }
  // Fragment (#…) tidak dikirim ke server; sematkan #kontak agar pendaratan
  // varian lama tetap scroll ke form, seperti perilaku tombol aslinya. Query
  // lain (mis. ?lang=en) dipertahankan.
  url.hash = "kontak";
  const res = NextResponse.redirect(url, 308);
  return searchParams.get("lang") === "id" ? withLangCookie(res, "id") : res;
}

/**
 * Redirect permanen (308) parameter ?lang=id ke URL kanonik bersih.
 *
 * Bahasa Indonesia adalah default kanonikal seluruh situs (domain .id).
 * Varian URL dengan query ?lang=id adalah 100% redundan dan menciptakan
 * duplikasi crawl di Google Search Console ("Alternate page with proper
 * canonical tag"). Mengarahkan secara permanen (308) ke URL bersih menjamin
 * link equity terkonsolidasi penuh ke kanonikal tanpa membebani crawl budget.
 */
export function consolidateLangQuery(req: NextRequest): NextResponse | null {
  const { searchParams } = req.nextUrl;
  if (searchParams.get("lang") === "id") {
    const url = req.nextUrl.clone();
    url.searchParams.delete("lang");
    return withLangCookie(NextResponse.redirect(url, 308), "id");
  }
  return null;
}

/**
 * Redirect permanen (308) path section SigitOS yang ditulis polos ke anchor
 * section di homepage.
 *
 * Section homepage (theme SigitOS) hidup sebagai anchor —
 * `https://sigitadi.id/#layanan` — bukan rute sendiri. Pengguna yang mengetik
 * "sigitadi.id/layanan" (atau backlink tebekan) mendapat 404, dan GSC
 * berpotensi melaporkannya "Not found (404)". Path polos diarahkan ke anchor
 * section; fragment (#…) tidak dikirim ke server dan tidak diindeks Google
 * sebagai URL terpisah, jadi kanonik tetap `/` — tidak menciptakan varian
 * baru (sama prinsipnya dengan konsolidasi pre-fill kontak di atas). Tabel
 * path→anchor ada di `src/lib/section-redirects.ts` (murni, teruji unit).
 */
export function consolidateSectionPaths(req: NextRequest): NextResponse | null {
  const anchor = resolveSectionRedirect(req.nextUrl.pathname);
  if (!anchor) {
    return null;
  }

  const url = req.nextUrl.clone();
  url.pathname = "/";
  if (url.searchParams.get("lang") === "id") {
    url.searchParams.delete("lang");
  }
  // anchor berbentuk "#layanan"; NextResponse.redirect mempertahankan fragment
  // di header Location. Query lain (mis. ?lang=en) dipertahankan — toggle
  // bahasa client-side tetap bekerja.
  url.hash = anchor.slice(1);
  const res = NextResponse.redirect(url, 308);
  return req.nextUrl.searchParams.get("lang") === "id" ? withLangCookie(res, "id") : res;
}

/**
 * Gate tanpa Clerk — dipakai saat publishable key belum diset / placeholder.
 *
 * Kenapa percabangan ada di level export, bukan di dalam handler
 * clerkMiddleware: SDK Clerk v7 memvalidasi key saat middleware diinisialisasi.
 * Key placeholder membuat SETIAP request melempar "Publishable key not valid"
 * (HTTP 500) sebelum handler dijalankan, jadi early-return di dalam handler
 * tidak pernah tercapai. Mode tanpa Clerk aman untuk dev lokal tanpa
 * kredensial dan CI E2E (lihat SECURITY.md); di produksi tanpa key valid,
 * /admin tetap fail-closed 404 di bawah.
 */
/**
 * Redirect 308 ke host kanonik bila request masuk lewat subdomain alias
 * (`porto.`, `www.`, dan sejenisnya). Tanpa ini dua subdomain menyajikan
 * salinan utuh yang sama dengan canonical masing-masing — otoritas terbelah
 * dua dan crawler unsure URL mana yang benar-benar yang harus diindeks.
 * Hanya subdomain dari domain kanonik yang kena; preview Vercel
 * (`*.vercel.app`) dan localhost dibiarkan utuh.
 */
export function consolidateHostAlias(req: NextRequest): NextResponse | null {
  const target = resolveHostRedirectUrl({
    hostname: req.nextUrl.hostname,
    pathname: req.nextUrl.pathname,
    search: req.nextUrl.search,
  });
  if (!target) return null;
  return NextResponse.redirect(target, 308);
}


/**
 * Redirect dinamis connector: daftar aktif dibaca dari endpoint publik
 * situs sendiri dan di-cache 15 menit per instance, jadi menerapkan /
 * mencabut redirect berlaku tanpa redeploy. Gagal baca = fail-open
 * (halaman normal tetap jalan), tidak pernah mengarang redirect.
 */
let redirectCache: { at: number; list: ConnectorRedirect[] } | null = null;

export async function consolidateConnectorRedirects(
  req: NextRequest,
  fetchImpl: typeof fetch = fetch
): Promise<NextResponse | null> {
  const { pathname } = req.nextUrl;
  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/__clerk")
  ) {
    return null;
  }
  const now = Date.now();
  // Cache 900 detik (1 Jan 2027, kuota CPU gratis 100% terpakai):
  // self-fetch ini memanggil function lain di origin yang sama, jadi
  // tiap kedaluwarsa = satu invokasi ekstra (Fluid CPU). Redirect
  // connector yang baru diterapkan/dicabut berlaku <=15 menit kemudian.
  if (!redirectCache || now - redirectCache.at > 900_000) {
    try {
      const res = await fetchImpl(
        new URL("/api/connector/redirects", req.nextUrl.origin),
        { signal: AbortSignal.timeout(1500), headers: { accept: "application/json" } }
      );
      if (res.ok) {
        const data = (await res.json()) as { redirects?: unknown };
        redirectCache = { at: now, list: parseStoredRedirects(data.redirects) };
      } else if (!redirectCache) {
        redirectCache = { at: now, list: [] };
      }
    } catch {
      if (!redirectCache) redirectCache = { at: now, list: [] };
    }
  }
  const match = resolveConnectorRedirect(pathname, redirectCache.list);
  if (!match) return null;
  const url = req.nextUrl.clone();
  const [targetPath, targetSuffix] = match.to.split(/(?=[?#])/);
  url.pathname = targetPath;
  url.search = "";
  url.hash = "";
  if (targetSuffix?.startsWith("?")) {
    const [query, hash] = targetSuffix.slice(1).split("#");
    url.search = query ? `?${query}` : "";
    if (hash) url.hash = hash;
  } else if (targetSuffix?.startsWith("#")) {
    url.hash = targetSuffix.slice(1);
  }
  return NextResponse.redirect(url, match.status);
}

async function plainProxy(req: NextRequest): Promise<NextResponse> {
  const seoRedirect =
    consolidateHostAlias(req) ??
    consolidateSectionPaths(req) ??
    consolidateContactPrefill(req) ??
    consolidateLangQuery(req) ??
    (await consolidateConnectorRedirects(req));
  if (seoRedirect) return seoRedirect;

  if (isAdminRoute(req) && isProduction()) {
    // Fail-closed: di produksi tanpa kredensial asli, admin 404 (bukan bypass).
    return new NextResponse("Halaman Tidak Ditemukan", { status: 404 });
  }
  const res = NextResponse.next();
  res.headers.set("x-request-id", crypto.randomUUID());
  const urlLang = parseLanguage(req.nextUrl.searchParams.get("lang"));
  return urlLang ? withLangCookie(res, urlLang) : res;
}

const clerkProxy = clerkMiddleware(async (auth, req) => {
  const seoRedirect =
    consolidateHostAlias(req) ??
    consolidateSectionPaths(req) ??
    consolidateContactPrefill(req) ??
    consolidateLangQuery(req) ??
    (await consolidateConnectorRedirects(req));
  if (seoRedirect) return seoRedirect;

  if (isAdminRoute(req)) {
    await auth.protect();

    const { userId } = await auth();

    // Single-owner gate: non-admin dapat 404 (bukan 403) agar tidak leak keberadaan /admin.
    // Fail-closed di produksi: tanpa ADMIN_CLERK_ID yang valid, admin ditolak total
    // (jangan fail-open ke semua user Clerk yang bisa mendaftar).
    if (!isAdminOwnerConfigured()) {
      if (isProduction()) {
        console.warn(`[middleware] ADMIN_CLERK_ID belum diset — admin ditolak: route=${req.nextUrl.pathname}`);
        return new NextResponse("Halaman Tidak Ditemukan", { status: 404 });
      }
    } else if (userId !== process.env.ADMIN_CLERK_ID) {
      // Audit log tanpa PII berlebih — cukup catat percobaan akses ditolak
      console.warn(`[middleware] non-admin access denied: route=${req.nextUrl.pathname} userId=${userId ?? "anon"}`);
      return new NextResponse("Halaman Tidak Ditemukan", { status: 404 });
    }
  }

  // Tambahkan header request-id untuk korelasi log (tanpa expose internal)
  const res = NextResponse.next();
  res.headers.set("x-request-id", crypto.randomUUID());
  const urlLang = parseLanguage(req.nextUrl.searchParams.get("lang"));
  return urlLang ? withLangCookie(res, urlLang) : res;
});

/**
 * Clerk hanya dijalankan pada rute yang benar-benar membutuhkannya
 * (admin, sign-in/up, __clerk, /api/indexnow yang memanggil auth()).
 * Sebelumnya clerkMiddleware membungkus SETIAP halaman publik dan API
 * (analitik, bot, connector) sehingga verifikasi sesi Clerk ikut memakan
 * Fluid Active CPU pada request yang tidak pernah membaca auth. Rute
 * publik cukup plainProxy: redirect host/section/lang/connector + cookie
 * bahasa, tanpa handshake Clerk. Server Action admin tetap aman karena
 * POST-nya masuk lewat path /admin/* (cabang Clerk).
 */
const needsClerk = (req: NextRequest): boolean => {
  const { pathname } = req.nextUrl;
  return (
    isAdminRoute(req) ||
    pathname.startsWith("/sign-in") ||
    pathname.startsWith("/sign-up") ||
    pathname.startsWith("/__clerk") ||
    pathname === "/api/indexnow"
  );
};

export default async function proxy(req: NextRequest, event: NextFetchEvent) {
  if (!hasClerkPublishableKey()) return plainProxy(req);
  if (needsClerk(req)) return clerkProxy(req, event);
  return plainProxy(req);
}

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params.
    // txt/xml wajib ikut dikecualikan: robots.txt, sitemap.xml, llms.txt dan
    // feed.xml adalah file publik untuk crawler. Bila melewati clerkMiddleware,
    // cold start + handshake Clerk bisa membuat live test Google Search Console
    // melaporkan "robots.txt unreachable" secara intermiten (terjadi 16-17 Des
    // 2026) padahal file-nya sendiri sehat. /admin tetap terproteksi karena
    // tidak berakhiran txt/xml dan matcher API di bawah tidak berubah.
    // api/ dikecualikan dari pola umum: endpoint publik (analitik, bot,
    // connector, kontak) tidak butuh redirect/lang-cookie proxy, dan tiap
    // invokasi proxy memakan Fluid Active CPU. Hanya API yang membaca
    // auth Clerk yang tetap masuk matcher di bawah.
    "/((?!_next|api/|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|txt|xml)).*)",
    "/api/admin/:path*",
    "/api/indexnow",
    "/__clerk/:path*",
  ],
};
