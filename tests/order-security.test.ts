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

import { getOrderByInvoice, uploadPaymentProof } from "@/lib/order-actions";

describe("order-actions security guards", () => {
  beforeEach(() => {
    vi.clearAllMocks();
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
});
