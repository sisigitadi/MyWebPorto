"use server";

import fs from "fs";
import path from "path";
import { db, isDbConnected } from "@/db";
import { getEnvIssues, isDeployReady, type EnvIssue } from "@/lib/env";

import { resolveCloudAIConfig } from "@/lib/cloud-ai-config";
import { getProviderMeta } from "@/lib/ai-providers";
import { auditStoredImageUrls } from "@/lib/media-url-audit";
import { verifyAdmin } from "./admin-auth";

async function cloudAIDetail(): Promise<string> {
  // Config efektif = pengaturan admin (tabel settings) menimpa env. Sebelumnya
  // hanya mengecek env, jadi panel ini bisa melaporkan "OFF" padahal admin sudah
  // memasang key lewat form — gunakan resolveCloudAIConfig agar konsisten.
  const cfg = await resolveCloudAIConfig();
  if (cfg.provider === "off" || !cfg.apiKey) {
    return "OFF (default) — Sigit_Bot 100% lokal TF-IDF, nol egress. Aktifkan via AI_PROVIDER=gemini + GEMINI_API_KEY, atau isi form Cloud AI di bawah (tabel settings).";
  }
  const src = cfg.source === "admin" ? "pengaturan admin" : "env";
  // Label dinamis dari registry (mis. "Anthropic Claude", "Groq (…)") —
  // bukan lagi hardcoded "Gemini/OpenAI-compatible".
  const providerLabel = getProviderMeta(cfg.provider)?.label ?? "Gemini";
  return `ON — ${providerLabel} ${cfg.model} sebagai fallback confidence rendah + konteks katalog live (sumber: ${src}). Rate-limit publik 10/5 mnt/IP.`;
}

function storageDetail(): string {
  if (!isDbConnected) {
    return "Database belum dikonfigurasi: upload gambar tidak akan tersimpan. Isi DATABASE_URL (Supabase PostgreSQL).";
  }
  return "Postgres bytea (tabel media): gambar disimpan langsung di database, dilayani via GET /api/media/<id> dengan cache immutable. Persisten di semua environment, tanpa CDN eksternal.";
}

/**
 * Status kelayakan (feasibility/readiness) + observabilitas untuk /admin/system.
 * Read-only, tidak memutasi data — tetap wajib verifyAdmin() karena berkas
 * "use server" bisa dipanggil langsung sebagai RPC endpoint publik.
 */

export interface EnvCheck {
  key: string;
  label: string;
  configured: boolean;
  maskedValue: string;
  hint: string;
}

export interface SystemStatus {
  generatedAt: string;
  deployReady: boolean;
  envIssues: EnvIssue[];
  runtime: {
    nodeVersion: string;
    platform: string;
    isVercel: boolean;
    appUrl: string;
  };
  env: EnvCheck[];
  database: {
    configured: boolean;
    reachable: boolean;
    latencyMs: number | null;
    detail: string;
  };
  filesystem: {
    key: string;
    label: string;
    path: string;
    writable: boolean;
    detail: string;
  }[];
  integrations: {
    clerk: string;
    translate: string;
    indexNow: string;
    brevo: string;
    storage: string;
    cloudAI: string;
  };
  /**
   * Audit URL gambar tersimpan — apakah ada referensi yang tidak akan ada di
   * produksi (path `/uploads/` yang .gitignore, id media hilang, URL lokal).
   * Sumber kebenaran yang sama dengan `npm run check:media`.
   */
  mediaAudit: {
    checked: boolean;
    scannedColumns: number;
    scannedValues: number;
    error?: string;
    findings: { location: string; url: string; detail: string }[];
  };
  observability: {
    tracing: {
      header: string;
      middleware: string;
      limitation: string;
    };
    logging: {
      strategy: string;
      sources: string[];
      sanitization: string;
      persistence: string;
    };
  };
}

function maskSecret(value: string | undefined, visible = 4): string {
  if (!value) return "—";
  if (value.length <= visible * 2) return "••••";
  return `${value.slice(0, visible)}••••${value.slice(-visible)}`;
}

function isPlaceholder(value: string | undefined): boolean {
  if (!value) return true;
  return value.includes("xxxx") || value.includes("your-form-id") || value.includes("nama-storage-zone");
}

export async function getSystemStatus(): Promise<SystemStatus> {
  await verifyAdmin();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://sigitadi.id (fallback)";
  const dbUrl = process.env.DATABASE_URL;
  const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const adminId = process.env.ADMIN_CLERK_ID;

  const env: EnvCheck[] = [
    {
      key: "NEXT_PUBLIC_APP_URL",
      label: "Canonical URL",
      configured: Boolean(process.env.NEXT_PUBLIC_APP_URL),
      maskedValue: appUrl,
      hint: "Wajib https://sigitadi.id di prod, tanpa trailing slash.",
    },
    {
      key: "DATABASE_URL",
      label: "Supabase PostgreSQL",
      configured: isDbConnected,
      maskedValue: maskSecret(dbUrl, 12),
      hint: "Tanpa ini aplikasi fallback ke data/local-store.json.",
    },
    {
      key: "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY",
      label: "Clerk Publishable",
      configured: Boolean(clerkKey) && !isPlaceholder(clerkKey),
      maskedValue: maskSecret(clerkKey),
      hint: "Placeholder = middleware bypass (dev only).",
    },
    {
      key: "ADMIN_CLERK_ID",
      label: "Admin Owner ID",
      configured: Boolean(adminId) && !isPlaceholder(adminId),
      maskedValue: maskSecret(adminId),
      hint: "Satu-satunya user yang boleh mutasi.",
    },
    {
      key: "INDEXNOW_KEY",
      label: "IndexNow",
      configured: Boolean(process.env.INDEXNOW_KEY) && !isPlaceholder(process.env.INDEXNOW_KEY),
      maskedValue: maskSecret(process.env.INDEXNOW_KEY),
      hint: "Jangan commit key asli. POST /api/indexnow admin-only.",
    },
    {
      key: "BREVO_API_KEY",
      label: "Brevo Mailer",
      configured: Boolean(process.env.BREVO_API_KEY) && !isPlaceholder(process.env.BREVO_API_KEY),
      maskedValue: maskSecret(process.env.BREVO_API_KEY),
      hint: "Server-only API key Brevo (xkeysib-...) untuk POST /api/contact.",
    },
    {
      key: "ENABLE_EXTERNAL_TRANSLATE",
      label: "External Translate",
      configured: true,
      maskedValue: process.env.ENABLE_EXTERNAL_TRANSLATE ?? "true (default)",
      hint: "false = matikan egress Google/MyMemory total.",
    },
  ];

  // --- Database reachability (best-effort, timeout manual) ---
  let reachable = false;
  let latencyMs: number | null = null;
  let dbDetail = "DATABASE_URL belum dikonfigurasi — memakai local-store/dummy.";
  if (isDbConnected) {
    const start = Date.now();
    try {
      await Promise.race([
        db.query.profiles.findFirst(),
        new Promise((_, reject) => setTimeout(() => reject(new Error("timeout 5s")), 5000)),
      ]);
      latencyMs = Date.now() - start;
      reachable = true;
      dbDetail = `Terhubung (${latencyMs} ms). Migrasi: drizzle/0000–0014 (termasuk 0003_product_slugs, 0004_audit_logs, 0005_publish_at, 0006_shop, 0007_purchase_fields, 0008_settings, 0009_availability_badge, 0010_media_library, 0011_visitor_analytics, 0012_orders_customers, 0013_enable_rls, 0014_certificates).`;
    } catch (err) {
      latencyMs = Date.now() - start;
      dbDetail = `Gagal dijangkau: ${err instanceof Error ? err.message.slice(0, 160) : "unknown"}. Cek sslmode=require + npm run db:push.`;
    }
  }

  // --- Filesystem writability ---
  const isVercel = Boolean(process.env.VERCEL);
  const dataDir = isVercel
    ? path.join("/tmp", "my-web-porto-data")
    : path.join(process.cwd(), "data");

  const checkWritable = (dirPath: string): boolean => {
    try {
      fs.accessSync(dirPath, fs.constants.W_OK);
      return true;
    } catch {
      try {
        fs.mkdirSync(dirPath, { recursive: true });
        fs.accessSync(dirPath, fs.constants.W_OK);
        return true;
      } catch {
        return false;
      }
    }
  };

  const filesystem = [
    {
      key: "data",
      label: "Local store",
      path: dataDir,
      writable: checkWritable(dataDir),
      detail: isVercel
        ? "/tmp di Vercel: writable tapi ephemeral (hilang tiap redeploy/instance)."
        : "data/local-store.json: fallback saat DB down.",
    },
    {
      key: "uploads",
      label: "Upload gambar",
      path: "postgres://…/media.data (bytea)",
      writable: isDbConnected,
      detail: isDbConnected
        ? "Tersimpan di tabel media (bytea Postgres), dilayani via /api/media/<id>. Tidak menulis ke filesystem sama sekali — aman di serverless."
        : "WARNING: DATABASE_URL belum diset — upload gambar tidak akan tersimpan.",
    },
  ];

  const clerkConfigured = clerkKey && !isPlaceholder(clerkKey);
  const translateEnabled = (process.env.ENABLE_EXTERNAL_TRANSLATE ?? "true") !== "false";

  // Audit URL gambar — read-only, jadi aman dipanggil tiap buka panel. Error
  // query tidak boleh menjatuhkan seluruh panel: tampilkan sebagai catatan.
  let mediaAudit: SystemStatus["mediaAudit"] = {
    checked: false,
    scannedColumns: 0,
    scannedValues: 0,
    error: isDbConnected ? "Audit gagal dijalankan." : "Database belum dikonfigurasi — audit dilewati.",
    findings: [],
  };
  try {
    const audit = await auditStoredImageUrls();
    mediaAudit = {
      checked: audit.checked,
      scannedColumns: audit.scannedColumns,
      scannedValues: audit.scannedValues,
      ...(audit.truncatedColumns.length
        ? { error: `Sample kolom melimpah: ${audit.truncatedColumns.join(", ")}` }
        : {}),
      // Panel cukup untuk 20 temuan teratas; gate penuh ada di npm run check:media.
      findings: audit.findings.slice(0, 20).map((f) => ({
        location: `${f.field} [${f.row}]`,
        url: f.url,
        detail: f.detail,
      })),
    };
  } catch (err) {
    console.error("auditStoredImageUrls gagal:", err);
  }

  return {
    generatedAt: new Date().toISOString(),
    deployReady: isDeployReady(),
    envIssues: getEnvIssues(),
    runtime: {
      nodeVersion: process.version,
      platform: `${process.platform}-${process.arch}`,
      isVercel,
      appUrl,
    },
    env,
    database: {
      configured: isDbConnected,
      reachable,
      latencyMs,
      detail: dbDetail,
    },
    filesystem,
    integrations: {
      clerk: clerkConfigured
        ? "Live — /admin/* diproteksi auth.protect() + ADMIN_CLERK_ID, non-admin 404."
        : "Placeholder/dev — middleware bypass, JANGAN deploy ke prod seperti ini.",
      translate: translateEnabled
        ? "Opt-in per field via translateFieldAction (Google → MyMemory fallback)."
        : "OFF — egress dimatikan total, isi kolom EN manual.",
      indexNow: "POST /api/indexnow admin-only, 5 req/60s/IP, max 100 URLs, payload 10KB, host allowlist.",
      brevo:
        process.env.BREVO_API_KEY && !isPlaceholder(process.env.BREVO_API_KEY)
          ? "Terkonfigurasi (POST /api/contact → Brevo API v3, 5 req/10m/IP)."
          : "Belum dikonfigurasi — isi BREVO_API_KEY di env.",
      storage: storageDetail(),
      cloudAI: await cloudAIDetail(),
    },
    mediaAudit,
    observability: {
      tracing: {
        header: "x-request-id (UUID per request, diset di src/proxy.ts).",
        middleware: "Non-admin /admin/* dicatat console.warn dengan route + userId (tanpa PII berlebih).",
        limitation: "Belum dikirim ke Sentry/Log Drains — korelasi manual via log server/Vercel Logs.",
      },
      logging: {
        strategy: "console.warn untuk fallback DB/translate/upload, console.error untuk gagal sinkron DB.",
        sources: [
          "src/lib/actions.ts — DB fallback, auto-seed dilewati, sinkron gagal",
          "src/lib/error-utils.ts — sanitizeError() mask + slice(0,500)",
          "src/lib/storage.ts — putMedia/listMediaItems/getMedia gagal query media table",
          "src/lib/translate.ts — Google/MyMemory fallback gagal",
          "src/proxy.ts — proteksi rute /admin & /api/admin (non-admin 404 fail-closed)",
        ],
        sanitization: "Allowlist pesan aman, stack/env tidak pernah ke klien.",
        persistence: "Mutasi admin persisten di tabel audit_logs (fallback local-store, retensi 500). Error teknis: console server + sanitizeError(). Langkah lanjut: Sentry/Log Drains.",
      },
    },
  };
}
