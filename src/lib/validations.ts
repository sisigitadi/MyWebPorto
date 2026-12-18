import { z } from "zod";
import { isSafeLinkHref, isSafeMediaPath, isSafeProjectUrl } from "@/lib/url-safety";

// Helper validator for URL or local relative paths (e.g., /api/media/<id>)
const imageOrUrlSchema = z
  .string()
  .refine(
    (val) => val === "" || isSafeProjectUrl(val),
    {
      message: "URL Gambar/Avatar tidak valid (harus URL valid atau path /api/media/...)",
    }
  );

const safeUrlSchema = z
  .string()
  .refine(
    (val) => val === "" || isSafeLinkHref(val),
    {
      message: "Format URL tidak valid (harus diawali http://, https://, /, #, mailto:, atau tel:)",
    }
  );

export const ProfileSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter").max(100, "Nama maksimal 100 karakter"),
  headline: z.string().min(2, "Headline minimal 2 karakter").max(200, "Headline maksimal 200 karakter"),
  headlineEn: z.string().max(200, "Headline EN maksimal 200 karakter").optional().or(z.literal("")),
  bio: z.string().min(10, "Bio minimal 10 karakter").max(50000, "Bio maksimal 50000 karakter"),
  bioEn: z.string().max(50000, "Bio EN maksimal 50000 karakter").optional().or(z.literal("")),
  avatarUrl: imageOrUrlSchema.optional().or(z.literal("")),
  email: z.string().email("Email tidak valid").max(254, "Email maksimal 254 karakter"),
  phone: z.string().max(30, "Nomor telepon maksimal 30 karakter").optional().or(z.literal("")),
  location: z.string().max(100, "Lokasi maksimal 100 karakter").optional().or(z.literal("")),
  cvUrl: safeUrlSchema.optional().or(z.literal("")),
  paymentQrUrl: imageOrUrlSchema.optional().or(z.literal("")),
  paymentBankInfo: z.string().max(1000, "Info pembayaran maksimal 1000 karakter").optional().or(z.literal("")),
  availableForHire: z.boolean().default(true),
  availabilityBadge: z.string().max(120, "Label ketersediaan maksimal 120 karakter").optional().or(z.literal("")),
  availabilityBadgeEn: z.string().max(120, "Label ketersediaan EN maksimal 120 karakter").optional().or(z.literal("")),
  skills: z.array(z.string().max(50, "Skill maksimal 50 karakter")).max(50, "Maksimal 50 skills").default([]),
  stats: z
    .array(
      z.object({
        label: z.string().min(1).max(50),
        labelEn: z.string().max(50).optional().or(z.literal("")),
        value: z.string().min(1).max(30),
      })
    )
    .max(10, "Maksimal 10 stats")
    .default([]),
  socialLinks: z
    .object({
      github: safeUrlSchema.optional().or(z.literal("")),
      linkedin: safeUrlSchema.optional().or(z.literal("")),
      instagram: safeUrlSchema.optional().or(z.literal("")),
      twitter: safeUrlSchema.optional().or(z.literal("")),
      portfolio: safeUrlSchema.optional().or(z.literal("")),
      telegram: safeUrlSchema.optional().or(z.literal("")),
      tiktok: safeUrlSchema.optional().or(z.literal("")),
      youtube: safeUrlSchema.optional().or(z.literal("")),
      facebook: safeUrlSchema.optional().or(z.literal("")),
      discord: safeUrlSchema.optional().or(z.literal("")),
      slack: safeUrlSchema.optional().or(z.literal("")),
      reddit: safeUrlSchema.optional().or(z.literal("")),
      medium: safeUrlSchema.optional().or(z.literal("")),
    })
    .default({}),
});

export const ProjectSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(2, "Judul proyek minimal 2 karakter").max(150, "Judul maksimal 150 karakter"),
  titleEn: z.string().max(150).optional().or(z.literal("")),
  slug: z
    .string()
    .min(2, "Slug minimal 2 karakter")
    .max(100, "Slug maksimal 100 karakter")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug hanya huruf kecil, angka, dan tanda hubung"),
  summary: z.string().max(500, "Summary maksimal 500 karakter").optional().or(z.literal("")),
  summaryEn: z.string().max(500).optional().or(z.literal("")),
  description: z.string().min(10, "Deskripsi minimal 10 karakter").max(50000, "Deskripsi maksimal 50000 karakter"),
  descriptionEn: z.string().max(50000).optional().or(z.literal("")),
  imageUrl: imageOrUrlSchema.refine((val) => val.length > 0, {
    message: "URL gambar proyek wajib diisi",
  }),
  demoUrl: safeUrlSchema.optional().or(z.literal("")),
  repoUrl: safeUrlSchema.optional().or(z.literal("")),
  techStacks: z.array(z.string().max(40)).max(30).default([]),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  publishAt: z
    .string()
    .max(100, "Jadwal tayang tidak valid")
    .optional()
    .or(z.literal(""))
    .refine((v) => !v || !Number.isNaN(new Date(v).getTime()), {
      message: "Jadwal tayang harus tanggal valid (atau kosong untuk langsung tayang)",
    }),
  order: z.number().int().min(0).max(9999).default(0),
});

export const ServiceSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(2, "Nama layanan minimal 2 karakter").max(150),
  titleEn: z.string().max(150).optional().or(z.literal("")),
  description: z.string().min(5, "Deskripsi minimal 5 karakter").max(50000),
  descriptionEn: z.string().max(50000).optional().or(z.literal("")),
  published: z.boolean().default(true),
  order: z.number().int().min(0).max(9999).default(0),
});

export const ProductSchema = z.object({
  id: z.string().optional(),
  slug: z
    .string()
    .min(2, "Slug minimal 2 karakter")
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug hanya huruf kecil, angka, dan tanda hubung")
    .optional()
    .or(z.literal("")),
  title: z.string().min(2, "Nama produk minimal 2 karakter").max(150),
  titleEn: z.string().max(150).optional().or(z.literal("")),
  description: z.string().min(5, "Deskripsi minimal 5 karakter").max(50000),
  descriptionEn: z.string().max(50000).optional().or(z.literal("")),
  imageUrl: imageOrUrlSchema.refine((val) => val.length > 0, {
    message: "URL gambar produk wajib diisi",
  }),
  priceLabel: z.string().max(100).optional().or(z.literal("")),
  priceLabelEn: z.string().max(100).optional().or(z.literal("")),
  comparePriceLabel: z.string().max(100).optional().or(z.literal("")),
  priceAmount: z.preprocess(
    (v) => (v === "" || v === undefined ? null : v),
    z.coerce.number().int().min(0).max(999999999).nullable().optional()
  ),
  badge: z.string().max(30).optional().or(z.literal("")),
  category: z.string().max(60).optional().or(z.literal("")),
  stock: z.preprocess(
    (v) => (v === "" || v === undefined ? null : v),
    z.coerce.number().int().min(0).max(999999).nullable().optional()
  ),
  gallery: z.array(imageOrUrlSchema).max(10).default([]),
  ctaUrl: safeUrlSchema.optional().or(z.literal("")),
  published: z.boolean().default(true),
  order: z.number().int().min(0).max(9999).default(0),
  purchaseType: z.enum(["whatsapp", "whatsapp_custom", "freelanceops", "external", "referral", "affiliate"]).optional(),
  customWhatsapp: z.string().max(30).optional().or(z.literal("")),
  customButtonLabel: z.string().max(50).optional().or(z.literal("")),
  referralCode: z.string().max(50).optional().or(z.literal("")),
});

export const TestimonialSchema = z.object({
  id: z.string().optional(),
  clientName: z.string().min(2, "Nama klien minimal 2 karakter").max(100),
  clientRole: z.string().max(100).optional().or(z.literal("")),
  clientRoleEn: z.string().max(100).optional().or(z.literal("")),
  content: z.string().min(5, "Isi testimoni minimal 5 karakter").max(2000),
  contentEn: z.string().max(2000).optional().or(z.literal("")),
  avatarUrl: imageOrUrlSchema.optional().or(z.literal("")),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  published: z.boolean().default(true),
  order: z.number().int().min(0).max(9999).default(0),
});

export const ArticleSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(2, "Judul artikel minimal 2 karakter").max(200),
  titleEn: z.string().max(200).optional().or(z.literal("")),
  slug: z
    .string()
    .min(2, "Slug minimal 2 karakter")
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug hanya huruf kecil, angka, dan tanda hubung"),
  summary: z.string().max(500).optional().or(z.literal("")),
  summaryEn: z.string().max(500).optional().or(z.literal("")),
  content: z.string().min(10, "Isi artikel minimal 10 karakter").max(50000),
  contentEn: z.string().max(50000).optional().or(z.literal("")),
  imageUrl: imageOrUrlSchema.optional().or(z.literal("")),
  tags: z.array(z.string().max(30)).max(20).default([]),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  publishAt: z
    .string()
    .max(100, "Jadwal tayang tidak valid")
    .optional()
    .or(z.literal(""))
    .refine((v) => !v || !Number.isNaN(new Date(v).getTime()), {
      message: "Jadwal tayang harus tanggal valid (atau kosong untuk langsung tayang)",
    }),
  order: z.number().int().min(0).max(9999).default(0),
});

export const CERTIFICATE_CATEGORIES = [
  "speaker",
  "competency",
  "award",
  "training",
] as const;

export const CertificateSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(2, "Judul sertifikat minimal 2 karakter").max(200, "Judul maksimal 200 karakter"),
  titleEn: z.string().max(200, "Judul EN maksimal 200 karakter").optional().or(z.literal("")),
  slug: z
    .string()
    .min(2, "Slug minimal 2 karakter")
    .max(120, "Slug maksimal 120 karakter")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug hanya huruf kecil, angka, dan tanda hubung"),
  category: z.enum(CERTIFICATE_CATEGORIES).default("competency"),
  role: z.string().max(120, "Peran maksimal 120 karakter").optional().or(z.literal("")),
  roleEn: z.string().max(120, "Peran EN maksimal 120 karakter").optional().or(z.literal("")),
  issuer: z.string().min(2, "Penerbit / penyelenggara minimal 2 karakter").max(160, "Penerbit maksimal 160 karakter"),
  issuerEn: z.string().max(160, "Penerbit EN maksimal 160 karakter").optional().or(z.literal("")),
  eventName: z.string().max(200, "Nama acara maksimal 200 karakter").optional().or(z.literal("")),
  eventNameEn: z.string().max(200, "Nama acara EN maksimal 200 karakter").optional().or(z.literal("")),
  topic: z.string().max(240, "Topik materi maksimal 240 karakter").optional().or(z.literal("")),
  topicEn: z.string().max(240, "Topik materi EN maksimal 240 karakter").optional().or(z.literal("")),
  issuedDate: z.string().min(4, "Tanggal atau tahun terbit wajib diisi (mis. 2025-10)").max(40),
  expiryDate: z.string().max(40, "Masa berlaku maksimal 40 karakter").optional().or(z.literal("")),
  credentialId: z.string().max(120, "Nomor kredensial maksimal 120 karakter").optional().or(z.literal("")),
  showCredentialId: z.boolean().default(false),
  credentialUrl: safeUrlSchema.optional().or(z.literal("")),
  imageUrl: imageOrUrlSchema.optional().or(z.literal("")),
  description: z.string().max(5000, "Deskripsi maksimal 5000 karakter").optional().or(z.literal("")),
  descriptionEn: z.string().max(5000, "Deskripsi EN maksimal 5000 karakter").optional().or(z.literal("")),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  order: z.number().int().min(0).max(9999).default(0),
});

export type ProfileFormValues = z.infer<typeof ProfileSchema>;
export type ProjectFormValues = z.infer<typeof ProjectSchema>;
export type ServiceFormValues = z.infer<typeof ServiceSchema>;
export type ProductFormValues = z.infer<typeof ProductSchema>;
export type TestimonialFormValues = z.infer<typeof TestimonialSchema>;
export type ArticleFormValues = z.infer<typeof ArticleSchema>;
export type CertificateFormValues = z.infer<typeof CertificateSchema>;

export const OrderItemSchema = z.object({
  productId: z.string(),
  title: z.string(),
  titleEn: z.string().nullable().optional(),
  price: z.number().int().min(0),
  quantity: z.number().int().min(1),
  subtotal: z.number().int().min(0),
  imageUrl: z.string().nullable().optional(),
});

export const CreateOrderInputSchema = z.object({
  customerName: z.string().min(2, "Nama minimal 2 karakter").max(100),
  customerPhone: z.string().min(6, "Nomor WhatsApp/telepon tidak valid").max(30),
  customerEmail: z.string().email("Format email tidak valid").optional().or(z.literal("")),
  customerAddress: z.string().max(500).optional().or(z.literal("")),
  customerNotes: z.string().max(1000).optional().or(z.literal("")),
  items: z.array(OrderItemSchema).min(1, "Minimal 1 produk dalam pesanan"),
  totalAmount: z.number().int().min(0),
  currency: z.enum(["IDR", "USD"]).default("IDR"),
  paymentMethod: z.enum(["qris", "bank", "wa_direct", "paypal", "wise", "freelanceops"]).default("qris"),
  paymentProofUrl: z
    .string()
    .trim()
    .max(120, "Path bukti pembayaran terlalu panjang")
    .refine(
      (val) => val === "" || isSafeMediaPath(val),
      "URL bukti pembayaran harus berasal dari media terunggah (/api/media/...)."
    )
    .optional()
    .or(z.literal("")),
  referralCode: z.string().max(50).optional().or(z.literal("")),
});

export type OrderItem = z.infer<typeof OrderItemSchema>;
export type CreateOrderInput = z.infer<typeof CreateOrderInputSchema>;

