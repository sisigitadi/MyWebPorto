import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockFindOrder, mockFindSetting, mockHeadersMap } = vi.hoisted(() => ({
  mockFindOrder: vi.fn(),
  mockFindSetting: vi.fn(),
  mockHeadersMap: new Map<string, string>(),
}));

vi.mock("react", () => ({
  cache: <T extends (...args: unknown[]) => unknown>(fn: T) => fn,
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  // data-cache.ts: di test tanpa DB cache dilewati; passthrough cukup.
  unstable_cache: (fn: () => Promise<unknown>) => fn,
  updateTag: vi.fn(),
  revalidateTag: vi.fn(),
}));

vi.mock("next/headers", () => ({
  headers: vi.fn(async () => ({
    get: (key: string) => mockHeadersMap.get(key.toLowerCase()) ?? null,
  })),
}));

vi.mock("@/lib/actions", () => ({
  getProfile: vi.fn(async () => ({
    name: "Sigit",
    email: "sigit@example.com",
    phone: "6281234567890",
    paymentQrUrl: "",
    paymentBankInfo: "",
  })),
}));

vi.mock("@/lib/admin-auth", () => ({
  verifyAdmin: vi.fn(),
}));

vi.mock("@/db", () => ({
  isDbConnected: true,
  db: {
    query: {
      orders: {
        findFirst: mockFindOrder,
      },
      settings: {
        findFirst: mockFindSetting,
      },
    },
  },
}));

import {
  getOrderByInvoice,
  updateOrderStatus,
  uploadPaymentProof,
} from "@/lib/order-actions";
import { CreateOrderInputSchema } from "@/lib/validations";
import { extractInvoiceNumber, INVOICE_NUMBER_EXACT_RE } from "@/lib/whatsapp-order";

describe("order-actions security guards", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFindOrder.mockReset();
    mockFindSetting.mockReset();
    mockHeadersMap.clear();
    mockFindSetting.mockResolvedValue(null);
  });

  it("blocks public overwrite when uploadPaymentProof sees an existing paymentProofUrl", async () => {
    mockHeadersMap.set("x-real-ip", "198.51.100.10");
    mockFindOrder.mockResolvedValueOnce({
      id: "ord-1",
      invoiceNumber: "INV-20261209-ABCDEF",
      status: "pending",
      paymentProofUrl: "https://cdn.example.com/proof.png",
    });

    const fd = new FormData();
    const fakePng = new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])], "proof.png", {
      type: "image/png",
    });
    fd.append("file", fakePng);

    const res = await uploadPaymentProof("INV-20261209-ABCDEF", fd);
    expect(res.success).toBe(false);
    expect(res.error).toContain("sudah pernah diunggah");
  });

  it("rejects overly long invoice strings in getOrderByInvoice", async () => {
    mockHeadersMap.set("x-real-ip", "198.51.100.11");
    const res = await getOrderByInvoice("INV-" + "X".repeat(80));
    expect(res).toBeNull();
    expect(mockFindOrder).not.toHaveBeenCalled();
  });

  it("enforces public rate limit on repeated getOrderByInvoice lookups", async () => {
    mockHeadersMap.set("x-real-ip", "198.51.100.12");
    mockFindOrder.mockResolvedValue(null);

    for (let i = 0; i < 30; i++) {
      const res = await getOrderByInvoice(`INV-20261209-ABC${String(i).padStart(3, "0")}`);
      expect(res).toBeNull();
    }
    expect(mockFindOrder).toHaveBeenCalledTimes(30);

    mockFindOrder.mockResolvedValueOnce({
      id: "ord-31",
      invoiceNumber: "INV-20261209-XYZ999",
      customerName: "Ada",
      customerPhone: "081234567890",
      status: "pending",
    });

    const throttled = await getOrderByInvoice("INV-20261209-XYZ999");
    expect(throttled).toBeNull();
    expect(mockFindOrder).toHaveBeenCalledTimes(30);
  });

  it("masks customerName along with phone, email, address, and adminNotes in public lookup", async () => {
    mockHeadersMap.set("x-real-ip", "198.51.100.55");
    mockFindOrder.mockResolvedValueOnce({
      id: "ord-mask-1",
      invoiceNumber: "INV-20261219-ABC123",
      customerName: "Budi Santoso",
      customerPhone: "081234567890",
      customerEmail: "budi.santoso@example.com",
      customerAddress: "Jl. Merdeka No. 123 Jakarta",
      customerNotes: "Catatan pembeli",
      adminNotes: "Catatan internal admin sensitif",
      items: [],
      totalAmount: 100000,
      currency: "IDR",
      paymentMethod: "qris",
      paymentProofUrl: null,
      projectUrl: null,
      referralCode: null,
      status: "pending",
      createdAt: new Date("2026-12-19T00:00:00Z"),
      updatedAt: new Date("2026-12-19T00:00:00Z"),
    });

    const res = await getOrderByInvoice("INV-20261219-ABC123");
    expect(res).not.toBeNull();
    expect(res?.customerName).not.toBe("Budi Santoso");
    expect(res?.customerName).toBe("Bu** Sa****");
    expect(res?.customerPhone).toContain("****");
    expect(res?.customerEmail).toBe("bu***@example.com");
    expect(res?.customerAddress).toBe("Jl. Me...");
    expect(res?.adminNotes).toBeNull();
  });

  it("rejects dangerous or external paymentProofUrl values in CreateOrderInputSchema", () => {
    const base = {
      customerName: "Budi",
      customerPhone: "08123456789",
      items: [{ productId: "p1", title: "Produk", price: 10000, quantity: 1, subtotal: 10000 }],
      totalAmount: 10000,
      paymentMethod: "qris" as const,
    };

    expect(
      CreateOrderInputSchema.safeParse({ ...base, paymentProofUrl: "" }).success
    ).toBe(true);
    expect(
      CreateOrderInputSchema.safeParse({
        ...base,
        paymentProofUrl: "/api/media/550e8400-e29b-41d4-a716-446655440000",
      }).success
    ).toBe(true);
    expect(
      CreateOrderInputSchema.safeParse({ ...base, paymentProofUrl: "javascript:alert(1)" }).success
    ).toBe(false);
    expect(
      CreateOrderInputSchema.safeParse({ ...base, paymentProofUrl: "data:text/html,xss" }).success
    ).toBe(false);
    expect(
      CreateOrderInputSchema.safeParse({
        ...base,
        paymentProofUrl: "https://evil.example/proof.png",
      }).success
    ).toBe(false);
  });

  it("rejects unsafe projectUrl schemes in updateOrderStatus", async () => {
    mockFindOrder.mockResolvedValue({
      id: "ord-proj-1",
      invoiceNumber: "INV-20261219-ABC123",
      customerPhone: "08123456789",
      items: [],
      totalAmount: 10000,
      status: "pending",
      adminNotes: null,
      projectUrl: null,
    });

    const jsRes = await updateOrderStatus("ord-proj-1", "processing", undefined, "javascript:alert(1)");
    expect(jsRes.success).toBe(false);

    const protoRelRes = await updateOrderStatus("ord-proj-1", "processing", undefined, "//evil.com/x");
    expect(protoRelRes.success).toBe(false);
  });

  it("accepts 6-char and legacy 4-char invoice formats via centralized regex", () => {
    expect(INVOICE_NUMBER_EXACT_RE.test("INV-13102026-4F9K2A")).toBe(true);
    expect(INVOICE_NUMBER_EXACT_RE.test("INV-13102026-0001")).toBe(true);
    expect(extractInvoiceNumber("  inv-13102026-4f9k2a  ")).toBe("INV-13102026-4F9K2A");
    expect(extractInvoiceNumber("INV-BAD")).toBeNull();
  });
});
