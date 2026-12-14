import { beforeEach, describe, expect, it, vi } from "vitest";

// Data Cache Next dimock sebagai cache in-memory per keyParts yang hanya
// menyimpan hasil SUKSES — meniru kontrak unstable_cache yang diandalkan
// data-cache.ts (loader yang melempar tidak boleh ikut ter-cache).
const { mockUpdateTag, mockRevalidateTag, cacheStore } = vi.hoisted(() => ({
  mockUpdateTag: vi.fn(),
  mockRevalidateTag: vi.fn(),
  cacheStore: new Map<string, unknown>(),
}));

vi.mock("next/cache", () => ({
  unstable_cache: (
    fn: () => Promise<unknown>,
    keyParts: string[],
    options: { revalidate: number; tags: string[] }
  ) => {
    const key = keyParts.join(":");
    return async () => {
      if (cacheStore.has(key)) return cacheStore.get(key);
      const value = await fn();
      cacheStore.set(key, value);
      expect(options.revalidate).toBe(300);
      expect(options.tags).toContain("site-data");
      return value;
    };
  },
  updateTag: mockUpdateTag,
  revalidateTag: mockRevalidateTag,
}));

vi.mock("@/db", () => ({ isDbConnected: true }));

import {
  bustSiteDataCache,
  DataTimeoutError,
  getCachedSiteData,
  getLastGood,
  rememberLastGood,
  resetDbCooldown,
  siteDataKeyParts,
  withTimeout,
} from "@/lib/data-cache";

beforeEach(() => {
  resetDbCooldown();
});

describe("siteDataKeyParts", () => {
  it("stabil per getter dan membedakan argumen", () => {
    expect(siteDataKeyParts("projects")).toEqual(["site-data", "projects"]);
    expect(siteDataKeyParts("projects", false)).toEqual(["site-data", "projects", "false"]);
    expect(siteDataKeyParts("projects", true)).not.toEqual(siteDataKeyParts("projects", false));
  });
});

describe("withTimeout", () => {
  it("mengembalikan nilai bila promise selesai sebelum batas", async () => {
    await expect(withTimeout(Promise.resolve(42), 1_000, "uji")).resolves.toBe(42);
  });

  it("melempar DataTimeoutError bila promise menggantung", async () => {
    const hanging = new Promise<never>(() => {});
    await expect(withTimeout(hanging, 20, "uji-macet")).rejects.toBeInstanceOf(DataTimeoutError);
  });

  it("meneruskan error promise apa adanya", async () => {
    await expect(withTimeout(Promise.reject(new Error("db putus")), 1_000, "uji")).rejects.toThrow(
      "db putus"
    );
  });
});

describe("last-good", () => {
  it("menyimpan dan membaca nilai terakhir per key", () => {
    rememberLastGood("site-data:uji-last-good", [1, 2, 3]);
    expect(getLastGood<number[]>("site-data:uji-last-good")).toEqual([1, 2, 3]);
    expect(getLastGood("site-data:belum-ada")).toBeUndefined();
  });
});

describe("getCachedSiteData", () => {
  it("baca sukses di-cache: loader strict hanya jalan sekali", async () => {
    const loadStrict = vi.fn(async () => ["sertifikat"]);
    const fallback = vi.fn(async () => ["fallback"]);
    const opts = { fallback, lastResort: [] as string[] };

    await expect(getCachedSiteData("uji-cache", loadStrict, opts)).resolves.toEqual(["sertifikat"]);
    await expect(getCachedSiteData("uji-cache", loadStrict, opts)).resolves.toEqual(["sertifikat"]);
    expect(loadStrict).toHaveBeenCalledTimes(1);
    expect(fallback).not.toHaveBeenCalled();
  });

  it("loader strict yang gagal tidak ter-cache dan jatuh ke fallback", async () => {
    const loadStrict = vi
      .fn<() => Promise<string[]>>()
      .mockRejectedValueOnce(new Error("db error"))
      .mockResolvedValue(["pulih"]);
    const opts = { fallback: async () => ["fallback"], lastResort: [] as string[] };

    await expect(getCachedSiteData("uji-gagal", loadStrict, opts)).resolves.toEqual(["fallback"]);
    // Kegagalan tidak membeku di cache: baca berikutnya mencoba DB lagi.
    await expect(getCachedSiteData("uji-gagal", loadStrict, opts)).resolves.toEqual(["pulih"]);
    expect(loadStrict).toHaveBeenCalledTimes(2);
  });

  it("DB macet (timeout) dijawab last-good, bukan menunggu query", async () => {
    // Nilai bagus dari baca sukses sebelumnya di instance ini.
    rememberLastGood("site-data:uji-macet", ["bagus"]);
    const hanging = vi.fn(() => new Promise<string[]>(() => {}));
    await expect(
      getCachedSiteData("uji-macet", hanging, {
        fallback: async () => ["fallback"],
        lastResort: [] as string[],
        timeoutMs: 20,
      })
    ).resolves.toEqual(["bagus"]);
  });

  it("tanpa last-good dan fallback ikut macet, jawab lastResort", async () => {
    const hanging = () => new Promise<string[]>(() => {});
    await expect(
      getCachedSiteData("uji-macet-total", hanging, {
        fallback: hanging,
        lastResort: ["terakhir"],
        timeoutMs: 20,
        fallbackTimeoutMs: 20,
      })
    ).resolves.toEqual(["terakhir"]);
  });

  it("DataTimeoutError melewatkan options.fallback dan langsung mengembalikan last-good/lastResort", async () => {
    rememberLastGood("site-data:uji-timeout-skip", ["bagus"]);
    const fallback = vi.fn(async () => ["fallback"]);
    const hanging = vi.fn(() => new Promise<string[]>(() => {}));

    await expect(
      getCachedSiteData("uji-timeout-skip", hanging, {
        fallback,
        lastResort: ["terakhir"],
        timeoutMs: 20,
      })
    ).resolves.toEqual(["bagus"]);
    expect(fallback).not.toHaveBeenCalled();
  });

  it("cooldown pasca timeout menahan query berikutnya hingga resetDbCooldown", async () => {
    const fallback = vi.fn(async () => ["fallback"]);
    const failing = vi.fn(async () => {
      throw new DataTimeoutError("uji-cooldown", 20);
    });

    await expect(
      getCachedSiteData("uji-cooldown-1", failing, {
        fallback,
        lastResort: ["aman"],
      })
    ).resolves.toEqual(["aman"]);

    const nextLoader = vi.fn(async () => ["baru"]);
    await expect(
      getCachedSiteData("uji-cooldown-2", nextLoader, {
        fallback,
        lastResort: ["aman-2"],
      })
    ).resolves.toEqual(["aman-2"]);
    expect(nextLoader).not.toHaveBeenCalled();
    expect(fallback).not.toHaveBeenCalled();

    resetDbCooldown();
    await expect(
      getCachedSiteData("uji-cooldown-2", nextLoader, {
        fallback,
        lastResort: ["aman-2"],
      })
    ).resolves.toEqual(["baru"]);
    expect(nextLoader).toHaveBeenCalledTimes(1);
  });
});

describe("bustSiteDataCache", () => {
  it("memakai updateTag site-data (read-your-writes di Server Action)", () => {
    bustSiteDataCache();
    expect(mockUpdateTag).toHaveBeenCalledWith("site-data");
  });
});
