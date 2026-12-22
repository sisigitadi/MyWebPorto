import {
  boolean,
  customType,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

/**
 * Tipe bytea untuk Drizzle: drizzle-orm 0.45 tidak menyediakannya
 * bawaan, jadi didefinisikan via customType. Driver postgres-js mengirim
 * biner Buffer langsung di wire protocol PostgreSQL.
 */
const bytea = customType<{ data: Buffer }>({
  dataType() {
    return "bytea";
  },
});

/** Profil tunggal pemilik website */
export const profiles = pgTable(
  "profiles",
  {
    id: text("id").primaryKey().$defaultFn(() => "owner"),
    name: text("name").notNull(),
    headline: text("headline").notNull(),
    headlineEn: text("headline_en"),
    bio: text("bio").notNull(),
    bioEn: text("bio_en"),
    avatarUrl: text("avatar_url"),
    email: text("email").notNull(),
    phone: text("phone"),
    location: text("location"),
    cvUrl: text("cv_url"),
    // Pembayaran manual toko (QRIS + info transfer), dikelola dari /admin/profile
    paymentQrUrl: text("payment_qr_url"),
    paymentBankInfo: text("payment_bank_info"),
    availableForHire: boolean("available_for_hire").notNull().default(true),
    // Label badge "Full-time // Freelance // Konsultasi Proyek" di Hero.
    // Dikelola dari Kelola Pribadi (admin). Bisa dikosongkan → fallback i18n.
    availabilityBadge: text("availability_badge"),
    availabilityBadgeEn: text("availability_badge_en"),
    skills: jsonb("skills")
      .$type<string[]>()
      .notNull()
      .default([]),
    stats: jsonb("stats")
      .$type<{ label: string; labelEn?: string | null; value: string }[]>()
      .notNull()
      .default([]),
    socialLinks: jsonb("social_links")
      .$type<{
        github?: string;
        linkedin?: string;
        instagram?: string;
        twitter?: string;
        portfolio?: string;
        telegram?: string;
        tiktok?: string;
        youtube?: string;
        facebook?: string;
        discord?: string;
        slack?: string;
        reddit?: string;
        medium?: string;
      }>()
      .notNull()
      .default({}),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("profiles_id_idx").on(table.id)]
).enableRLS();

/** Proyek / portofolio */
export const projects = pgTable(
  "projects",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    titleEn: text("title_en"),
    summary: text("summary"),
    summaryEn: text("summary_en"),
    description: text("description").notNull(),
    descriptionEn: text("description_en"),
    imageUrl: text("image_url").notNull(),
    demoUrl: text("demo_url"),
    repoUrl: text("repo_url"),
    techStacks: jsonb("tech_stacks")
      .$type<string[]>()
      .notNull()
      .default([]),
    featured: boolean("featured").notNull().default(false),
    published: boolean("published").notNull().default(true),
    order: integer("order").notNull().default(0),
    // Penjadwalan tayang: null = langsung tayang (bila published). Masa depan = tersembunyi publik.
    publishAt: timestamp("publish_at", { withTimezone: true }),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("projects_slug_idx").on(table.slug),
    index("projects_published_idx").on(table.published),
  ]
).enableRLS();

/** Layanan / keahlian yang ditawarkan */
export const services = pgTable(
  "services",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    title: text("title").notNull(),
    titleEn: text("title_en"),
    description: text("description").notNull(),
    descriptionEn: text("description_en"),
    published: boolean("published").notNull().default(true),
    order: integer("order").notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("services_published_idx").on(table.published)]
).enableRLS();

/** Produk yang ditampilkan sebagai katalog */
export const products = pgTable(
  "products",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    slug: text("slug").unique(),
    title: text("title").notNull(),
    titleEn: text("title_en"),
    description: text("description").notNull(),
    descriptionEn: text("description_en"),
    imageUrl: text("image_url").notNull(),
    priceLabel: text("price_label"),
    priceLabelEn: text("price_label_en"),
    // Harga coret (label) + nominal Rupiah untuk keranjang (null = tanya/hubungi)
    comparePriceLabel: text("compare_price_label"),
    priceAmount: integer("price_amount"),
    // Etalase toko: badge, kategori, stok (null = digital/tanpa batas), galeri
    badge: text("badge"),
    category: text("category"),
    stock: integer("stock"),
    gallery: jsonb("gallery").$type<string[]>().notNull().default([]),
    ctaUrl: text("cta_url"),
    purchaseType: text("purchase_type").notNull().default("whatsapp"),
    customWhatsapp: text("custom_whatsapp"),
    customButtonLabel: text("custom_button_label"),
    referralCode: text("referral_code"),
    published: boolean("published").notNull().default(true),
    order: integer("order").notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("products_published_idx").on(table.published)]
).enableRLS();

/** Testimoni klien */
export const testimonials = pgTable(
  "testimonials",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    clientName: text("client_name").notNull(),
    clientRole: text("client_role"),
    clientRoleEn: text("client_role_en"),
    content: text("content").notNull(),
    contentEn: text("content_en"),
    avatarUrl: text("avatar_url"),
    rating: integer("rating").notNull().default(5),
    published: boolean("published").notNull().default(true),
    order: integer("order").notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("testimonials_published_idx").on(table.published)]
).enableRLS();

export const articles = pgTable(
  "articles",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    titleEn: text("title_en"),
    summary: text("summary"),
    summaryEn: text("summary_en"),
    content: text("content").notNull(),
    contentEn: text("content_en"),
    imageUrl: text("image_url"),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    featured: boolean("featured").notNull().default(false),
    published: boolean("published").notNull().default(true),
    order: integer("order").notNull().default(0),
    // Penjadwalan tayang: null = langsung tayang (bila published). Masa depan = tersembunyi publik.
    publishAt: timestamp("publish_at", { withTimezone: true }),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("articles_slug_idx").on(table.slug),
    index("articles_published_idx").on(table.published),
  ]
).enableRLS();

/**
 * Audit log admin — siapa mengubah apa dan kapan.
 * Ditulis best-effort (tidak pernah menggagalkan mutasi) via src/lib/audit.ts.
 * Retensi dibatasi di level aplikasi (default 500 baris terbaru).
 */
export const auditLogs = pgTable(
  "audit_logs",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    action: text("action").notNull(),
    entity: text("entity").notNull(),
    entityId: text("entity_id"),
    actor: text("actor"),
    detail: text("detail"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("audit_logs_created_idx").on(table.createdAt)]
).enableRLS();

/**
 * Pengaturan aplikasi key/value — konfigurasi yang diisi dari UI admin tanpa
 * redeploy. Saat ini menampung konfigurasi Cloud AI Sigit_Bot (provider, key,
 * model, base URL) di baris tunggal dengan key "cloud_ai".
 *
 * Keamanan: value boleh berisi rahasia (API key). Module pengakses
 * (src/lib/settings.ts) wajib mem-mask saat mengembalikan ke client, dan
 * penulisan hanya boleh terjadi lewat server action yang memanggil verifyAdmin.
 */
export const settings = pgTable(
  "settings",
  {
    key: text("key").primaryKey(),
    value: jsonb("value").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("settings_updated_at_idx").on(table.updatedAt)]
).enableRLS();
/**
 * Riwayat snapshot konfigurasi God Mode (Fase 4) — menyimpan versi snapshot
 * settings (os_apps, ui_strings, features) saat dipublikasikan, agar dapat
 * ditinjau dan di-rollback sewaktu-waktu.
 */
export const settingsHistory = pgTable(
  "settings_history",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    key: text("key").notNull(),
    value: jsonb("value").notNull(),
    label: text("label"),
    actor: text("actor"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("settings_history_key_idx").on(table.key),
    index("settings_history_created_idx").on(table.createdAt),
  ]
).enableRLS();

export type SettingsHistory = typeof settingsHistory.$inferSelect;
export type NewSettingsHistory = typeof settingsHistory.$inferInsert;


/**
 * Media library — gambar upload admin disimpan LANGSUNG sebagai bytea di
 * Postgres. Satu-satunya penyimpanan: tidak ada CDN/S3 terpisah, tidak ada
 * public/uploads di serverless (read-only). Dilayani via GET /api/media/[id].
 *
 * Mengapa bytea dan bukan base64 di jsonb: jsonb meng-encode biner sebagai
 * base64 (+33% ukuran) dan tidak bisa di-decode native di wire protocol.
 * bytea utuh sampai 2MB terbukti roundtrip mulus lewat driver postgres-js.
 */
export const media = pgTable(
  "media",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    // Nama asli untuk display di media library (basename saja, anti traversal).
    name: text("name").notNull(),
    // MIME hasil validasi magic bytes — dipakai sebagai Content-Type saat disajikan.
    mime: text("mime").notNull(),
    // Ukuran dalam byte untuk display dan penegakan MAX_IMAGE_SIZE.
    size: integer("size").notNull(),
    // Isi gambar. Baris besar sengaja dipisah ke kolom terpisah agar SELECT
    // metadata (list) tidak ikut memuat biner.
    data: bytea("data").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("media_created_at_idx").on(table.createdAt)]
).enableRLS();

export type Media = typeof media.$inferSelect;
export type NewMedia = typeof media.$inferInsert;

/**
 * Visitor analytics / hits log: analitik kunjungan internal di PostgreSQL (Supabase).
 * (Catatan: Pelacakan aktif saat ini dinonaktifkan sesuai konfigurasi sistem).
 *
 * Privasi (UU PDP & Anti-Slop):
 * - IP mentah TIDAK PERNAH disimpan. Hanya salted SHA-256 hash.
 * - Tanpa cookie pelacak pihak ketiga (credentials: "omit").
 * - Geolocation diambil dari edge headers (Vercel / Cloudflare).
 * - User-Agent diurai untuk bot/crawler, OS, browser, device.
 */
export const visitorHits = pgTable(
  "visitor_hits",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    ipHash: text("ip_hash").notNull(),
    path: text("path").notNull(),
    referrer: text("referrer"),
    userAgent: text("user_agent"),
    browser: text("browser"),
    os: text("os"),
    device: text("device"),
    country: text("country"),
    city: text("city"),
    region: text("region"),
    timezone: text("timezone"),
    asn: text("asn"),
    network: text("network"),
    isBot: boolean("is_bot").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("visitor_hits_created_at_idx").on(table.createdAt),
    index("visitor_hits_ip_hash_idx").on(table.ipHash),
    index("visitor_hits_path_idx").on(table.path),
    index("visitor_hits_is_bot_idx").on(table.isBot),
  ]
).enableRLS();

export type VisitorHit = typeof visitorHits.$inferSelect;
export type NewVisitorHit = typeof visitorHits.$inferInsert;

/** Peristiwa klik (Beli toko, CTA layanan, klik keluar artikel, buka proyek/sertifikat) */
export const analyticsEvents = pgTable(
  "analytics_events",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    eventType: text("event_type").notNull(),
    section: text("section").notNull(),
    itemSlug: text("item_slug"),
    itemLabel: text("item_label"),
    sourcePath: text("source_path").notNull(),
    target: text("target"),
    visitorClass: text("visitor_class").notNull().default("unknown"),
    ipHash: text("ip_hash").notNull(),
    userAgent: text("user_agent"),
    asn: text("asn"),
    network: text("network"),
    country: text("country"),
    city: text("city"),
    isBot: boolean("is_bot").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("analytics_events_created_at_idx").on(table.createdAt),
    index("analytics_events_section_item_idx").on(table.section, table.itemSlug),
  ]
).enableRLS();

export type AnalyticsEvent = typeof analyticsEvents.$inferSelect;
export type NewAnalyticsEvent = typeof analyticsEvents.$inferInsert;

export type Setting = typeof settings.$inferSelect;
export type NewSetting = typeof settings.$inferInsert;

export type Profile = typeof profiles.$inferSelect;
export type NewProfile = typeof profiles.$inferInsert;

export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;

export type Service = typeof services.$inferSelect;
export type NewService = typeof services.$inferInsert;

export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;

export type Testimonial = typeof testimonials.$inferSelect;
export type NewTestimonial = typeof testimonials.$inferInsert;

/** Sertifikat narasumber, kompetensi, penghargaan, dan pelatihan */
export const certificates = pgTable(
  "certificates",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    titleEn: text("title_en"),
    category: text("category").notNull().default("competency"),
    role: text("role"),
    roleEn: text("role_en"),
    issuer: text("issuer").notNull(),
    issuerEn: text("issuer_en"),
    eventName: text("event_name"),
    eventNameEn: text("event_name_en"),
    topic: text("topic"),
    topicEn: text("topic_en"),
    issuedDate: text("issued_date").notNull(),
    expiryDate: text("expiry_date"),
    credentialId: text("credential_id"),
    showCredentialId: boolean("show_credential_id").notNull().default(false),
    credentialUrl: text("credential_url"),
    imageUrl: text("image_url"),
    description: text("description"),
    descriptionEn: text("description_en"),
    featured: boolean("featured").notNull().default(false),
    published: boolean("published").notNull().default(true),
    order: integer("order").notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("certificates_slug_idx").on(table.slug),
    index("certificates_published_idx").on(table.published),
    index("certificates_category_idx").on(table.category),
  ]
).enableRLS();

export type Certificate = typeof certificates.$inferSelect;
export type NewCertificate = typeof certificates.$inferInsert;

export type Article = typeof articles.$inferSelect;
export type NewArticle = typeof articles.$inferInsert;

export type AuditLog = typeof auditLogs.$inferSelect;
export type NewAuditLog = typeof auditLogs.$inferInsert;

/**
 * Pesanan toko (orders) — mencatat setiap transaksi produk digital atau pesanan jasa.
 */
export const orders = pgTable(
  "orders",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    invoiceNumber: text("invoice_number").notNull().unique(),
    customerName: text("customer_name").notNull(),
    customerPhone: text("customer_phone").notNull(),
    customerEmail: text("customer_email"),
    customerAddress: text("customer_address"),
    customerNotes: text("customer_notes"),
    items: jsonb("items")
      .$type<
        Array<{
          productId: string;
          title: string;
          titleEn?: string | null;
          price: number;
          quantity: number;
          subtotal: number;
          imageUrl?: string | null;
        }>
      >()
      .notNull()
      .default([]),
    totalAmount: integer("total_amount").notNull().default(0),
    currency: text("currency").notNull().default("IDR"),
    paymentMethod: text("payment_method").notNull().default("qris"),
    paymentProofUrl: text("payment_proof_url"),
    status: text("status").notNull().default("pending"),
    referralCode: text("referral_code"),
    projectUrl: text("project_url"),
    adminNotes: text("admin_notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("orders_invoice_idx").on(table.invoiceNumber),
    index("orders_status_idx").on(table.status),
    index("orders_created_at_idx").on(table.createdAt),
    index("orders_customer_phone_idx").on(table.customerPhone),
  ]
).enableRLS();

export type Order = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;

/**
 * Direktori pelanggan (customers) — mencatat profil pembeli untuk retensi, loyalitas, dan promosi.
 */
export const customers = pgTable(
  "customers",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    name: text("name").notNull(),
    phone: text("phone").notNull().unique(),
    email: text("email"),
    address: text("address"),
    totalOrders: integer("total_orders").notNull().default(1),
    totalSpent: integer("total_spent").notNull().default(0),
    lastOrderAt: timestamp("last_order_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("customers_phone_idx").on(table.phone),
    index("customers_email_idx").on(table.email),
    index("customers_last_order_idx").on(table.lastOrderAt),
  ]
).enableRLS();

export type Customer = typeof customers.$inferSelect;
export type NewCustomer = typeof customers.$inferInsert;

