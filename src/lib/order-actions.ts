"use server";

import { db, isDbConnected } from "@/db";
import * as schema from "@/db/schema";
import { eq, desc, sql, and, or, ilike, inArray, isNull, lt } from "drizzle-orm";
import { headers } from "next/headers";
import { verifyAdmin } from "@/lib/admin-auth";
import { sanitizeError, ValidationError } from "@/lib/error-utils";
import { logAudit } from "@/lib/audit";
import { getProfile } from "@/lib/actions";
import { parseLegacyBankInfo, normalizeBankAccounts, type BankAccountItem } from "@/lib/whatsapp-order";
import { CreateOrderInputSchema, type CreateOrderInput } from "@/lib/validations";
import { isSafeProjectUrl } from "@/lib/url-safety";
import { matchesImageSignature, putMedia } from "@/lib/storage";
import { rateLimit, cleanupRateLimits } from "@/lib/rate-limit";
import { isRetiredProductSlug } from "@/lib/public-catalog";
import { extractClientIp } from "@/lib/client-ip";

export type { BankAccountItem, CreateOrderInput };


import { cache } from "react";
import { revalidatePath } from "next/cache";
import { bustSiteDataCache, getCachedSiteData } from "@/lib/data-cache";
import {
  DEFAULT_STORE_CONFIG,
  type InternationalPaymentConfig,
  type PaymentMethodsConfig,
  type StoreConfig,
} from "./store-config";

export type { InternationalPaymentConfig, PaymentMethodsConfig, StoreConfig };


/**
 * Mengambil konfigurasi toko terpusat dari tabel settings (key "store_config").
 * Bila belum pernah diatur, fallback otomatis ke paymentQrUrl & paymentBankInfo di profil.
 */
async function getStoreConfigInternal(strict = false): Promise<StoreConfig> {
  const profile = await getProfile().catch(() => null);

  if (!isDbConnected) {
    if (strict) throw new Error("getStoreConfig strict: database tidak terhubung");
    return {
      ...DEFAULT_STORE_CONFIG,
      adminWhatsapp: profile?.phone || "",
      qrisImageUrl: profile?.paymentQrUrl || "",
      bankAccounts: normalizeBankAccounts(parseLegacyBankInfo(profile?.paymentBankInfo)),
    };
  }

  try {
    const row = await db.query.settings.findFirst({
      where: eq(schema.settings.key, "store_config"),
    });

    if (row && row.value && typeof row.value === "object") {
      const cfg = row.value as Partial<StoreConfig>;
      const rawBankAccounts = Array.isArray(cfg.bankAccounts) && cfg.bankAccounts.length > 0
        ? cfg.bankAccounts
        : parseLegacyBankInfo(profile?.paymentBankInfo);
      const bankAccounts = normalizeBankAccounts(rawBankAccounts);

      return {
        adminWhatsapp: cfg.adminWhatsapp || profile?.phone || "",
        bankAccounts,
        qrisImageUrl: cfg.qrisImageUrl || profile?.paymentQrUrl || "",
        qrisMerchantName: cfg.qrisMerchantName || "",
        paymentMethods: {
          qris: cfg.paymentMethods?.qris !== false,
          bank: cfg.paymentMethods?.bank !== false,
          paypal: cfg.paymentMethods?.paypal !== false,
          wa_direct: cfg.paymentMethods?.wa_direct !== false,
        },
        internationalPayment: {
          paypalUrl: cfg.internationalPayment?.paypalUrl || "",
          wiseInfo: cfg.internationalPayment?.wiseInfo || "",
          stripeUrl: cfg.internationalPayment?.stripeUrl || "",
          instructionsEn: cfg.internationalPayment?.instructionsEn || DEFAULT_STORE_CONFIG.internationalPayment.instructionsEn,
        },
        storeNotice: cfg.storeNotice || "",
        whatsappOnlyMode: Boolean(cfg.whatsappOnlyMode),
        allowPaymentProofUpload: cfg.allowPaymentProofUpload !== false,
      };
    }

    // Fallback awal ke profil
    return {
      ...DEFAULT_STORE_CONFIG,
      adminWhatsapp: profile?.phone || "",
      qrisImageUrl: profile?.paymentQrUrl || "",
      bankAccounts: normalizeBankAccounts(parseLegacyBankInfo(profile?.paymentBankInfo)),
      whatsappOnlyMode: false,
      allowPaymentProofUpload: true,
    };
  } catch (err) {
    if (strict) throw err;
    console.error("[order-actions] getStoreConfig gagal:", err);
    return {
      ...DEFAULT_STORE_CONFIG,
      adminWhatsapp: profile?.phone || "",
      qrisImageUrl: profile?.paymentQrUrl || "",
      bankAccounts: normalizeBankAccounts(parseLegacyBankInfo(profile?.paymentBankInfo)),
      whatsappOnlyMode: false,
      allowPaymentProofUpload: true,
    };
  }
}

const getStoreConfigCached = cache(async (fresh: boolean): Promise<StoreConfig> =>
  getCachedSiteData("store-config", () => getStoreConfigInternal(true), {
    fallback: () => getStoreConfigInternal(false),
    lastResort: DEFAULT_STORE_CONFIG,
    fresh,
  })
);

export async function getStoreConfig(opts: { fresh?: boolean } = {}): Promise<StoreConfig> {
  return getStoreConfigCached(Boolean(opts.fresh));
}

/**
 * Menyimpan konfigurasi toko oleh admin terotentikasi.
 * Otomatis menyinkronkan data rekening ke profil pemilik dan merevalidasi halaman publik.
 */
export async function saveStoreConfig(data: Partial<StoreConfig>) {
  try {
    await verifyAdmin();
    if (!isDbConnected) {
      return { success: false, error: "Database tidak terhubung" };
    }

    const current = await getStoreConfig();
    const updatedBankAccounts = Array.isArray(data.bankAccounts)
      ? normalizeBankAccounts(data.bankAccounts)
      : current.bankAccounts;

    const updated: StoreConfig = {
      adminWhatsapp: data.adminWhatsapp !== undefined ? data.adminWhatsapp.trim() : current.adminWhatsapp,
      bankAccounts: updatedBankAccounts,
      qrisImageUrl: data.qrisImageUrl !== undefined ? data.qrisImageUrl.trim() : current.qrisImageUrl,
      qrisMerchantName: data.qrisMerchantName !== undefined ? data.qrisMerchantName.trim() : (current.qrisMerchantName || ""),
      paymentMethods: {
        qris: data.paymentMethods?.qris !== undefined ? Boolean(data.paymentMethods.qris) : (current.paymentMethods?.qris !== false),
        bank: data.paymentMethods?.bank !== undefined ? Boolean(data.paymentMethods.bank) : (current.paymentMethods?.bank !== false),
        paypal: data.paymentMethods?.paypal !== undefined ? Boolean(data.paymentMethods.paypal) : (current.paymentMethods?.paypal !== false),
        wa_direct: data.paymentMethods?.wa_direct !== undefined ? Boolean(data.paymentMethods.wa_direct) : (current.paymentMethods?.wa_direct !== false),
      },
      internationalPayment: {
        ...current.internationalPayment,
        ...(data.internationalPayment || {}),
      },
      storeNotice: data.storeNotice !== undefined ? data.storeNotice.trim() : current.storeNotice,
      whatsappOnlyMode: data.whatsappOnlyMode !== undefined ? Boolean(data.whatsappOnlyMode) : Boolean(current.whatsappOnlyMode),
      allowPaymentProofUpload: data.allowPaymentProofUpload !== undefined ? Boolean(data.allowPaymentProofUpload) : (current.allowPaymentProofUpload !== false),
    };

    await db
      .insert(schema.settings)
      .values({
        key: "store_config",
        value: updated,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: schema.settings.key,
        set: {
          value: updated,
          updatedAt: new Date(),
        },
      });

    // Sinkronisasi nomor rekening aktif ke profil pemilik
    const activeBanks = updatedBankAccounts.filter((b) => b.isActive !== false);
    const legacyBankInfoText = activeBanks.length > 0
      ? activeBanks
        .map((b) => `${b.bankName} ${b.accountNumber}${b.accountHolder ? ` a.n. ${b.accountHolder}` : ""}${b.notes ? ` (${b.notes})` : ""}`)
        .join("\n")
      : "";

    try {
      await db
        .update(schema.profiles)
        .set({
          paymentBankInfo: legacyBankInfoText,
          paymentQrUrl: updated.qrisImageUrl || null,
          updatedAt: new Date(),
        })
        .where(eq(schema.profiles.id, "owner"));
    } catch (syncErr) {
      console.warn("[order-actions] Gagal sinkronisasi data rekening ke profile:", syncErr);
    }

    await logAudit({
      action: "UPDATE",
      entity: "SETTINGS",
      entityId: "store_config",
      detail: `Memperbarui konfigurasi metode pembayaran & rekening (WA: ${updated.adminWhatsapp || "-"}, ${updatedBankAccounts.length} rekening)`,
    });

    // Revalidasi rute yang terpengaruh konfigurasi toko (+ profil ikut
    // berubah di atas, jadi cache data publik dibuang sekalian)
    bustSiteDataCache();
    revalidatePath("/");
    revalidatePath("/(public)", "layout");
    revalidatePath("/toko");
    revalidatePath("/admin/profile");
    revalidatePath("/admin/orders");

    return {
      success: true,
      message: "Pengaturan metode pembayaran & rekening berhasil disimpan dan langsung aktif di publik!",
    };
  } catch (err) {
    return { success: false, error: sanitizeError(err) };
  }
}

// ==========================================
// ORDER CREATION & SECURITY HELPERS
// ==========================================

const ORDER_RATE_LIMIT = 10;
const ORDER_RATE_WINDOW_MS = 5 * 60_000;
const INVOICE_ALPHANUM = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ";

async function orderClientIp(): Promise<string> {
  try {
    const h = await headers();
    return extractClientIp(h, "unknown");
  } catch {
    return "unknown";
  }
}

function generateInvoiceSuffix(len = 6): string {
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  return Array.from(bytes, (b) => INVOICE_ALPHANUM[b % INVOICE_ALPHANUM.length]).join("");
}

function maskPhone(phone: string): string {
  const trimmed = (phone || "").trim();
  if (trimmed.length <= 6) return "***";
  return `${trimmed.slice(0, 4)}****${trimmed.slice(-3)}`;
}

function maskEmail(email: string | null | undefined): string | null {
  if (!email) return null;
  const trimmed = email.trim();
  const atIdx = trimmed.indexOf("@");
  if (atIdx <= 1) return `***${trimmed.slice(Math.max(0, atIdx))}`;
  return `${trimmed.slice(0, 2)}***${trimmed.slice(atIdx)}`;
}

function maskAddress(address: string | null | undefined): string | null {
  if (!address) return null;
  const trimmed = address.trim();
  if (trimmed.length <= 8) return "***";
  return `${trimmed.slice(0, 6)}...`;
}

function maskName(name: string | null | undefined): string {
  if (!name) return "***";
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "***";
  return words
    .map((w) => {
      if (w.length <= 2) return `${w[0] ?? "*"}*`;
      return `${w.slice(0, 2)}${"*".repeat(Math.min(4, w.length - 2))}`;
    })
    .join(" ");
}

function maskPublicOrderPii(order: schema.Order): schema.Order {
  return {
    ...order,
    customerName: maskName(order.customerName),
    customerPhone: maskPhone(order.customerPhone),
    customerEmail: maskEmail(order.customerEmail),
    customerAddress: maskAddress(order.customerAddress),
    adminNotes: null,
  };
}

/**
 * Menyimpan pesanan baru ke tabel orders dan meng-upsert data pembeli ke tabel customers.
 */
export async function createOrder(input: CreateOrderInput) {
  try {
    const ip = await orderClientIp();
    const rl = rateLimit(`create-order:${ip}`, ORDER_RATE_LIMIT, ORDER_RATE_WINDOW_MS);
    cleanupRateLimits();
    if (!rl.allowed) {
      return {
        success: false,
        error: "Terlalu banyak permintaan pembuatan pesanan. Silakan tunggu beberapa menit.",
      };
    }

    const parsed = CreateOrderInputSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Data pesanan tidak valid",
      };
    }

    const data = parsed.data;
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const yyyy = now.getFullYear();
    const dateStr = `${dd}${mm}${yyyy}`;
    const randomSuffix = generateInvoiceSuffix(6);
    const invoiceNumber = `INV-${dateStr}-${randomSuffix}`;
    const cleanPhone = data.customerPhone.replace(/\D/g, "");

    if (!isDbConnected) {
      return {
        success: true,
        invoiceNumber,
        orderId: `order-local-${Date.now()}`,
        message: "Pesanan tercatat (mode offline)",
      };
    }

    // Validasi harga, ketersediaan, & stok langsung dari tabel products di server
    const requestedProductIds = Array.from(new Set(data.items.map((it) => it.productId)));
    const dbProducts = await db
      .select()
      .from(schema.products)
      .where(inArray(schema.products.id, requestedProductIds));
    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    const authoritativeItems: schema.Order["items"] = [];
    for (const item of data.items) {
      const dbProd = productMap.get(item.productId);
      if (!dbProd || !dbProd.published || isRetiredProductSlug(dbProd.slug)) {
        return {
          success: false,
          error: `Produk "${item.title}" tidak ditemukan atau sedang tidak tersedia.`,
        };
      }
      if (dbProd.stock !== null && dbProd.stock !== undefined && dbProd.stock < item.quantity) {
        return {
          success: false,
          error:
            dbProd.stock <= 0
              ? `Stok untuk produk "${dbProd.title}" sudah habis.`
              : `Stok untuk produk "${dbProd.title}" hanya tersisa ${dbProd.stock}.`,
        };
      }
      const authoritativePrice = typeof dbProd.priceAmount === "number" && dbProd.priceAmount >= 0 ? dbProd.priceAmount : 0;
      authoritativeItems.push({
        productId: dbProd.id,
        title: dbProd.title,
        titleEn: dbProd.titleEn || item.titleEn || null,
        price: authoritativePrice,
        quantity: item.quantity,
        subtotal: authoritativePrice * item.quantity,
        imageUrl: dbProd.imageUrl || item.imageUrl || null,
      });
    }

    const authoritativeTotal = authoritativeItems.reduce((sum, it) => sum + it.subtotal, 0);

    // 1. Simpan pesanan & kurangi stok produk terbatas secara atomik
    const insertedOrder = await db.transaction(async (tx) => {
      for (const item of authoritativeItems) {
        const dbProd = productMap.get(item.productId);
        if (dbProd && dbProd.stock !== null && dbProd.stock !== undefined) {
          const updatedStock = await tx
            .update(schema.products)
            .set({
              stock: sql`${schema.products.stock} - ${item.quantity}`,
              updatedAt: now,
            })
            .where(
              and(
                eq(schema.products.id, item.productId),
                sql`${schema.products.stock} >= ${item.quantity}`
              )
            )
            .returning({ id: schema.products.id });
          if (updatedStock.length === 0) {
            throw new ValidationError(`Stok untuk produk "${dbProd.title}" tidak mencukupi.`);
          }
        }
      }

      const [created] = await tx
        .insert(schema.orders)
        .values({
          invoiceNumber,
          customerName: data.customerName.trim(),
          customerPhone: data.customerPhone.trim(),
          customerEmail: data.customerEmail?.trim() || null,
          customerAddress: data.customerAddress?.trim() || null,
          customerNotes: data.customerNotes?.trim() || null,
          items: authoritativeItems,
          totalAmount: authoritativeTotal,
          currency: data.currency || "IDR",
          paymentMethod: data.paymentMethod,
          paymentProofUrl: data.paymentProofUrl?.trim() || null,
          status: "pending",
          referralCode: data.referralCode?.trim() || null,
          createdAt: now,
          updatedAt: now,
        })
        .returning();

      return created;
    });

    // 2. Upsert ke tabel customers untuk keperluan promosi/retensi (totalSpent hanya bertambah saat pesanan dibayar)
    try {
      if (cleanPhone) {
        const existingCust = await db.query.customers.findFirst({
          where: eq(schema.customers.phone, cleanPhone),
        });

        const newTags: string[] = existingCust?.tags || [];
        if (!newTags.includes("Pelanggan Baru") && !existingCust) {
          newTags.push("Pelanggan Baru");
        }
        if (data.paymentMethod === "paypal" && !newTags.includes("Pembeli Internasional")) {
          newTags.push("Pembeli Internasional");
        }
        if (data.paymentMethod === "freelanceops" && !newTags.includes("Klien Jasa Proyek")) {
          newTags.push("Klien Jasa Proyek");
        }
        if (existingCust && existingCust.totalOrders >= 2 && !newTags.includes("Pelanggan Setia")) {
          newTags.push("Pelanggan Setia");
        }

        if (existingCust) {
          await db
            .update(schema.customers)
            .set({
              name: data.customerName.trim(),
              email: data.customerEmail?.trim() || existingCust.email,
              address: data.customerAddress?.trim() || existingCust.address,
              totalOrders: existingCust.totalOrders + 1,
              lastOrderAt: now,
              tags: newTags,
              updatedAt: now,
            })
            .where(eq(schema.customers.id, existingCust.id));
        } else {
          await db.insert(schema.customers).values({
            name: data.customerName.trim(),
            phone: cleanPhone,
            email: data.customerEmail?.trim() || null,
            address: data.customerAddress?.trim() || null,
            totalOrders: 1,
            totalSpent: 0,
            lastOrderAt: now,
            tags: newTags,
            createdAt: now,
            updatedAt: now,
          });
        }
      }
    } catch (custErr) {
      console.warn("[order-actions] upsert customer gagal (non-fatal):", custErr);
    }

    revalidatePath("/");
    revalidatePath("/toko");
    revalidatePath("/admin/orders");
    revalidatePath("/admin/customers");

    return {
      success: true,
      invoiceNumber,
      orderId: insertedOrder?.id || invoiceNumber,
      message: "Pesanan berhasil dicatat!",
    };
  } catch (err) {
    console.error("[order-actions] createOrder gagal:", err);
    return { success: false, error: sanitizeError(err) };
  }
}

// ==========================================
// ADMIN ORDER MANAGEMENT
// ==========================================

export interface OrderFilterParams {
  status?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

export async function getOrders(filters: OrderFilterParams = {}) {
  try {
    await verifyAdmin();
    if (!isDbConnected) {
      return { success: true, orders: [], total: 0 };
    }

    const { status, search, limit = 50, offset = 0 } = filters;
    const conditions = [];

    if (status && status !== "all") {
      conditions.push(eq(schema.orders.status, status));
    }

    if (search && search.trim()) {
      const q = `%${search.trim()}%`;
      conditions.push(
        or(
          ilike(schema.orders.invoiceNumber, q),
          ilike(schema.orders.customerName, q),
          ilike(schema.orders.customerPhone, q),
          ilike(schema.orders.customerEmail, q),
          ilike(schema.orders.referralCode, q)
        )
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [list, countRes] = await Promise.all([
      db.query.orders.findMany({
        where: whereClause,
        orderBy: [desc(schema.orders.createdAt)],
        limit,
        offset,
      }),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(schema.orders)
        .where(whereClause),
    ]);

    return { success: true, orders: list, total: countRes[0]?.count ?? list.length };
  } catch (err) {
    return { success: false, error: sanitizeError(err), orders: [], total: 0 };
  }
}

/**
 * Mendapatkan detail pesanan berdasarkan nomor invoice (Akses Publik / Mandiri).
 */
export async function getOrderByInvoice(invoiceNumber: string) {
  const normalized = (invoiceNumber || "").trim().toUpperCase();
  if (!isDbConnected || !normalized || normalized.length > 64) return null;
  try {
    const ip = await orderClientIp();
    const rl = rateLimit(`order-lookup:${ip}`, 30, ORDER_RATE_WINDOW_MS);
    cleanupRateLimits();
    if (!rl.allowed) return null;

    const row = await db.query.orders.findFirst({
      where: eq(schema.orders.invoiceNumber, normalized),
    });
    return row ? maskPublicOrderPii(row) : null;
  } catch (err) {
    console.error("[order-actions] getOrderByInvoice error:", err);
    return null;
  }
}

/**
 * Memperbarui status pesanan, catatan admin, atau tautan proyek Agency Hub.
 */
export async function updateOrderStatus(
  orderId: string,
  status: "pending" | "paid" | "processing" | "completed" | "cancelled",
  adminNotes?: string,
  projectUrl?: string
) {
  try {
    await verifyAdmin();
    if (!isDbConnected) {
      return { success: false, error: "Database tidak terhubung" };
    }

    const existing = await db.query.orders.findFirst({
      where: eq(schema.orders.id, orderId),
    });

    if (!existing) {
      return { success: false, error: "Pesanan tidak ditemukan" };
    }

    const normalizedProjectUrl =
      projectUrl === undefined ? undefined : projectUrl.trim();
    if (normalizedProjectUrl && !isSafeProjectUrl(normalizedProjectUrl)) {
      return {
        success: false,
        error: "Tautan proyek/unduhan harus diawali http://, https://, atau path internal / yang aman.",
      };
    }

    const wasPaid =
      existing.status === "paid" ||
      existing.status === "processing" ||
      existing.status === "completed";
    const isNowPaid =
      status === "paid" || status === "processing" || status === "completed";
    const wasCancelled = existing.status === "cancelled";
    const isNowCancelled = status === "cancelled";
    const orderItems = Array.isArray(existing.items) ? existing.items : [];
    const now = new Date();

    await db.transaction(async (tx) => {
      if (!wasCancelled && isNowCancelled) {
        // Kembalikan stok produk berbatas saat pesanan dibatalkan
        for (const item of orderItems) {
          if (!item.productId || !Number.isFinite(item.quantity) || item.quantity <= 0) continue;
          await tx
            .update(schema.products)
            .set({
              stock: sql`${schema.products.stock} + ${item.quantity}`,
              updatedAt: now,
            })
            .where(
              and(
                eq(schema.products.id, item.productId),
                sql`${schema.products.stock} IS NOT NULL`
              )
            );
        }
      } else if (wasCancelled && !isNowCancelled) {
        // Reservasi ulang stok saat pesanan dibuka kembali dari cancelled
        const ids = Array.from(new Set(orderItems.map((it) => it.productId).filter(Boolean)));
        const prods = ids.length
          ? await tx.select().from(schema.products).where(inArray(schema.products.id, ids))
          : [];
        const prodMap = new Map(prods.map((p) => [p.id, p]));
        for (const item of orderItems) {
          const prod = prodMap.get(item.productId);
          if (prod && prod.stock !== null && prod.stock !== undefined && item.quantity > 0) {
            const updated = await tx
              .update(schema.products)
              .set({
                stock: sql`${schema.products.stock} - ${item.quantity}`,
                updatedAt: now,
              })
              .where(
                and(
                  eq(schema.products.id, item.productId),
                  sql`${schema.products.stock} >= ${item.quantity}`
                )
              )
              .returning({ id: schema.products.id });
            if (updated.length === 0) {
              throw new ValidationError(
                `Stok untuk produk "${prod.title}" tidak mencukupi untuk mengaktifkan kembali pesanan.`
              );
            }
          }
        }
      }

      await tx
        .update(schema.orders)
        .set({
          status,
          adminNotes: adminNotes !== undefined ? adminNotes.trim() : existing.adminNotes,
          projectUrl: normalizedProjectUrl !== undefined ? normalizedProjectUrl : existing.projectUrl,
          updatedAt: now,
        })
        .where(eq(schema.orders.id, orderId));

      // Akumulasikan atau koreksi totalSpent pelanggan secara atomik
      const cleanPhone = existing.customerPhone.replace(/\D/g, "");
      if (cleanPhone && existing.totalAmount > 0) {
        if (!wasPaid && isNowPaid) {
          await tx
            .update(schema.customers)
            .set({
              totalSpent: sql`${schema.customers.totalSpent} + ${existing.totalAmount}`,
              updatedAt: now,
            })
            .where(eq(schema.customers.phone, cleanPhone));
        } else if (wasPaid && !isNowPaid) {
          await tx
            .update(schema.customers)
            .set({
              totalSpent: sql`GREATEST(0, ${schema.customers.totalSpent} - ${existing.totalAmount})`,
              updatedAt: now,
            })
            .where(eq(schema.customers.phone, cleanPhone));
        }
      }
    });

    await logAudit({
      action: "UPDATE",
      entity: "ORDER",
      entityId: orderId,
      detail: `Mengubah status pesanan ${existing.invoiceNumber} -> ${status.toUpperCase()}`,
    });

    revalidatePath("/");
    revalidatePath("/toko");
    revalidatePath("/admin/products");
    revalidatePath("/admin/orders");
    revalidatePath("/admin/customers");
    revalidatePath(`/order/${existing.invoiceNumber}`);

    return { success: true, message: `Status pesanan berhasil diubah menjadi ${status}!` };
  } catch (err) {
    return { success: false, error: sanitizeError(err) };
  }
}

/**
 * Menghitung jumlah pesanan berstatus "pending" untuk notifikasi admin.
 */
export async function getPendingOrdersCount(): Promise<number> {
  if (!isDbConnected) return 0;
  try {
    await verifyAdmin();
    const rows = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(schema.orders)
      .where(eq(schema.orders.status, "pending"));
    return rows[0]?.count || 0;
  } catch {
    return 0;
  }
}

// ==========================================
// CUSTOMER DIRECTORY (RETENSI & PROMO)
// ==========================================

export async function getCustomers(searchQuery?: string) {
  try {
    await verifyAdmin();
    if (!isDbConnected) {
      return { success: true, customers: [], total: 0 };
    }

    let whereClause = undefined;
    if (searchQuery && searchQuery.trim()) {
      const q = `%${searchQuery.trim()}%`;
      whereClause = or(
        ilike(schema.customers.name, q),
        ilike(schema.customers.phone, q),
        ilike(schema.customers.email, q),
        ilike(schema.customers.address, q)
      );
    }

    const [list, countRes] = await Promise.all([
      db.query.customers.findMany({
        where: whereClause,
        orderBy: [desc(schema.customers.lastOrderAt)],
        limit: 100,
      }),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(schema.customers)
        .where(whereClause),
    ]);

    return { success: true, customers: list, total: countRes[0]?.count ?? list.length };
  } catch (err) {
    return { success: false, error: sanitizeError(err), customers: [], total: 0 };
  }
}

/**
 * Menghapus pesanan oleh admin dan mengembalikan stok yang belum dibatalkan.
 */
export async function deleteOrder(orderId: string) {
  try {
    await verifyAdmin();
    if (!isDbConnected) {
      return { success: false, error: "Database tidak terhubung" };
    }

    const existing = await db.query.orders.findFirst({
      where: eq(schema.orders.id, orderId),
    });

    if (!existing) {
      return { success: false, error: "Pesanan tidak ditemukan" };
    }

    const now = new Date();
    const orderItems = Array.isArray(existing.items) ? existing.items : [];

    const wasPaid =
      existing.status === "paid" ||
      existing.status === "processing" ||
      existing.status === "completed";

    await db.transaction(async (tx) => {
      if (existing.status !== "cancelled") {
        for (const item of orderItems) {
          if (!item.productId || !Number.isFinite(item.quantity) || item.quantity <= 0) continue;
          await tx
            .update(schema.products)
            .set({
              stock: sql`${schema.products.stock} + ${item.quantity}`,
              updatedAt: now,
            })
            .where(
              and(
                eq(schema.products.id, item.productId),
                sql`${schema.products.stock} IS NOT NULL`
              )
            );
        }
      }

      if (wasPaid && existing.totalAmount > 0) {
        const cleanPhone = existing.customerPhone.replace(/\D/g, "");
        if (cleanPhone) {
          await tx
            .update(schema.customers)
            .set({
              totalSpent: sql`GREATEST(0, ${schema.customers.totalSpent} - ${existing.totalAmount})`,
              updatedAt: now,
            })
            .where(eq(schema.customers.phone, cleanPhone));
        }
      }

      await tx.delete(schema.orders).where(eq(schema.orders.id, orderId));
    });

    await logAudit({
      action: "DELETE",
      entity: "ORDER",
      entityId: orderId,
      detail: `Menghapus pesanan ${existing.invoiceNumber}`,
    });

    revalidatePath("/");
    revalidatePath("/toko");
    revalidatePath("/admin/products");
    revalidatePath("/admin/orders");
    revalidatePath("/admin/customers");
    revalidatePath(`/order/${existing.invoiceNumber}`);

    return { success: true, message: `Pesanan ${existing.invoiceNumber} berhasil dihapus!` };
  } catch (err) {
    return { success: false, error: sanitizeError(err) };
  }
}

/**
 * Membatalkan pesanan `pending` tanpa bukti bayar yang sudah melewati TTL jam
 * dan melepaskan kembali stok produk berbatas secara atomik.
 */
export async function expireStalePendingOrders(ttlHours = 24) {
  try {
    await verifyAdmin();
    if (!isDbConnected) {
      return { success: false, expiredCount: 0, error: "Database tidak terhubung" };
    }
    if (!Number.isFinite(ttlHours) || ttlHours <= 0) {
      return { success: false, expiredCount: 0, error: "Durasi kedaluwarsa tidak valid" };
    }

    const now = new Date();
    const cutoff = new Date(now.getTime() - ttlHours * 3600_000);

    const expiredOrders = await db.transaction(async (tx) => {
      const stale = await tx
        .update(schema.orders)
        .set({
          status: "cancelled",
          adminNotes: sql`CASE WHEN COALESCE(${schema.orders.adminNotes}, '') = '' THEN ${`Kedaluwarsa otomatis (> ${ttlHours} jam tanpa bukti bayar)`} ELSE ${schema.orders.adminNotes} || ${`\nKedaluwarsa otomatis (> ${ttlHours} jam tanpa bukti bayar)`} END`,
          updatedAt: now,
        })
        .where(
          and(
            eq(schema.orders.status, "pending"),
            or(isNull(schema.orders.paymentProofUrl), eq(schema.orders.paymentProofUrl, "")),
            lt(schema.orders.createdAt, cutoff)
          )
        )
        .returning();

      for (const ord of stale) {
        const ordItems = Array.isArray(ord.items) ? ord.items : [];
        for (const item of ordItems) {
          if (!item.productId || !Number.isFinite(item.quantity) || item.quantity <= 0) continue;
          await tx
            .update(schema.products)
            .set({
              stock: sql`${schema.products.stock} + ${item.quantity}`,
              updatedAt: now,
            })
            .where(
              and(
                eq(schema.products.id, item.productId),
                sql`${schema.products.stock} IS NOT NULL`
              )
            );
        }
      }

      return stale;
    });

    if (expiredOrders.length > 0) {
      await logAudit({
        action: "EXPIRE",
        entity: "ORDER",
        entityId: "batch",
        detail: `Kedaluwarsa otomatis ${expiredOrders.length} pesanan pending (> ${ttlHours} jam)`,
      });
      revalidatePath("/");
      revalidatePath("/toko");
      revalidatePath("/admin/products");
      revalidatePath("/admin/orders");
    }

    return {
      success: true,
      expiredCount: expiredOrders.length,
      message:
        expiredOrders.length > 0
          ? `${expiredOrders.length} pesanan pending kedaluwarsa dibatalkan dan stoknya dikembalikan.`
          : "Tidak ada pesanan pending kedaluwarsa yang perlu dibersihkan.",
    };
  } catch (err) {
    return { success: false, expiredCount: 0, error: sanitizeError(err) };
  }
}

/**
 * Mengunggah bukti pembayaran oleh pembeli mandiri pada halaman invoice /order/[invoice].
 */
export async function uploadPaymentProof(invoiceNumber: string, formData: FormData) {
  try {
    const ip = await orderClientIp();
    const rl = rateLimit(`upload-proof:${ip}`, ORDER_RATE_LIMIT, ORDER_RATE_WINDOW_MS);
    cleanupRateLimits();
    if (!rl.allowed) {
      return {
        success: false,
        error: "Terlalu banyak percobaan unggah bukti pembayaran. Silakan tunggu beberapa menit.",
      };
    }

    const file = formData.get("file") as File | null;
    if (!file || file.size === 0) {
      return { success: false, error: "File bukti pembayaran tidak ditemukan." };
    }

    // Maksimal 5MB
    if (file.size > 5 * 1024 * 1024) {
      return { success: false, error: "Ukuran file bukti pembayaran maksimal 5MB." };
    }

    const allowedMimes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
    if (!allowedMimes.includes(file.type)) {
      return { success: false, error: "Format file harus berupa gambar (JPG, PNG, atau WEBP)." };
    }
    const normalizedMime = file.type === "image/jpg" ? "image/jpeg" : file.type;

    if (!isDbConnected) {
      return {
        success: true,
        paymentProofUrl: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&auto=format&fit=crop",
        message: "Bukti transfer tercatat (mode offline lokal).",
      };
    }

    const order = await db.query.orders.findFirst({
      where: eq(schema.orders.invoiceNumber, invoiceNumber.trim().toUpperCase()),
    });

    if (!order) {
      return { success: false, error: "Pesanan dengan nomor invoice tersebut tidak ditemukan." };
    }

    if (order.status !== "pending") {
      return {
        success: false,
        error: "Bukti pembayaran hanya dapat diunggah untuk pesanan yang masih berstatus menunggu pembayaran.",
      };
    }

    if (order.paymentProofUrl) {
      return {
        success: false,
        error: "Bukti pembayaran sudah pernah diunggah untuk pesanan ini. Hubungi admin via WhatsApp jika perlu mengganti bukti transfer.",
      };
    }

    const storeConfig = await getStoreConfig();
    if (storeConfig.allowPaymentProofUpload === false) {
      return {
        success: false,
        error: "Upload bukti transfer mandiri via web sedang dinonaktifkan oleh admin. Silakan kirimkan bukti pembayaran Anda langsung via WhatsApp.",
      };
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    if (!matchesImageSignature(buffer, normalizedMime)) {
      return {
        success: false,
        error: "Isi file gambar tidak valid atau tidak sesuai dengan format JPG/PNG/WEBP.",
      };
    }
    const fileName = file.name || `proof-${order.invoiceNumber}.jpg`;

    const res = await putMedia(fileName, buffer, normalizedMime);
    if (!res.ok) {
      return { success: false, error: res.error || "Gagal menyimpan file bukti pembayaran." };
    }

    const paymentProofUrl = `/api/media/${res.id}`;
    const now = new Date();

    const updated = await db
      .update(schema.orders)
      .set({
        paymentProofUrl,
        updatedAt: now,
      })
      .where(
        and(
          eq(schema.orders.id, order.id),
          eq(schema.orders.status, "pending"),
          or(isNull(schema.orders.paymentProofUrl), eq(schema.orders.paymentProofUrl, ""))
        )
      )
      .returning({ id: schema.orders.id });

    if (updated.length === 0) {
      return {
        success: false,
        error: "Bukti pembayaran sudah pernah diunggah untuk pesanan ini atau status pesanan telah berubah.",
      };
    }

    await logAudit({
      action: "UPDATE",
      entity: "ORDER",
      entityId: order.invoiceNumber,
      detail: `Pembeli mengunggah bukti pembayaran untuk invoice ${order.invoiceNumber} (${paymentProofUrl})`,
    });

    revalidatePath(`/order/${invoiceNumber}`);
    revalidatePath("/admin/orders");

    return {
      success: true,
      paymentProofUrl,
      message: "Bukti transfer berhasil diunggah! Admin akan segera memverifikasi pesanan Anda.",
    };
  } catch (err) {
    console.error("[order-actions] uploadPaymentProof gagal:", err);
    return { success: false, error: sanitizeError(err) };
  }
}

