import { Metadata } from "next";
import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { isAdminOwnerConfigured } from "@/lib/admin-auth";
import { isProduction, hasClerkPublishableKey } from "@/lib/env";
import { ClerkProvider } from "@clerk/nextjs";
import { db, isDbConnected } from "@/db";
import { AdminLayoutShell } from "@/components/admin/admin-layout-shell";
import AnalyticsOptOutMarker from "@/components/admin/analytics-optout-marker";
import { ThemeProvider } from "@/components/public/os/theme-context";
import { getProfile } from "@/lib/actions";
import { withTimeout } from "@/lib/data-cache";

// Lihat catatan maxDuration di page.tsx dashboard: render admin sah saat
// DB dingin tidak boleh dipotong batas fungsi default menjadi 504.
export const maxDuration = 60;

export const metadata: Metadata = {
  title: "Admin Dashboard - MyWebPorto",
  description: "Panel kendali portofolio dan profil karya digital.",
  robots: {
    index: false,
    follow: false,
  },
};

/**
 * Probe ringan reachability database (dipakai badge status di header admin).
 * Batas 6 detik: koneksi dingin ke pooler Supabase dari instance serverless
 * baru terukur bisa >2,5 detik (14 Des 2026 badge "Offline" palsu padahal
 * query publik/media tetap sukses), jadi batas lama terlalu ketat dan
 * memvonis DB mati hanya karena lambat. Error dicatat (tanpa kredensial)
 * agar penyebab asli terlihat di log Vercel.
 */
async function probeDb(): Promise<boolean> {
  if (!isDbConnected) return false;
  try {
    await Promise.race([
      db.query.profiles.findFirst({ columns: { id: true } }),
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout 3s")), 3000)),
    ]);
    return true;
  } catch (err) {
    console.warn(
      "probeDb gagal:",
      err instanceof Error ? `${err.name}: ${err.message}` : "unknown error"
    );
    return false;
  }
}

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { userId } = await auth();

  // Extra server-side check in layout. Fail-closed di produksi: tanpa
  // ADMIN_CLERK_ID yang valid, admin tidak boleh terbuka untuk siapa pun.
  if (!isAdminOwnerConfigured()) {
    if (isProduction()) notFound();
  } else if (userId !== process.env.ADMIN_CLERK_ID) {
    notFound();
  }

  const [profile, dbConnected] = await Promise.all([
    // Profil hanya untuk nama/avatar header: jangan tahan seluruh admin
    // bila baca DB macet (getProfile sendiri berlapis cache+fallback,
    // tetapi antrean pool tetap bisa melewati batasnya).
    withTimeout(getProfile(), 4_000, "admin-layout:profile").catch(() => ({
      name: "Admin",
      avatarUrl: "",
    })),
    probeDb(),
  ]);

  const content = (
    <ThemeProvider>
      <AnalyticsOptOutMarker />
      <AdminLayoutShell
        profileAvatar={profile.avatarUrl}
        profileName={profile.name}
        dbConnected={dbConnected}
      >
        {children}
      </AdminLayoutShell>
    </ThemeProvider>
  );

  if (!hasClerkPublishableKey()) {
    return content;
  }

  return <ClerkProvider>{content}</ClerkProvider>;
}
