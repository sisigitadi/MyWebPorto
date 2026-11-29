import { describe, expect, it } from "vitest";
import { getVisibleProjects, PUBLIC_AI_CONTEXT_LIMIT } from "@/lib/public-catalog";

describe("getVisibleProjects", () => {
  it("menampilkan semua proyek terbit termasuk yang tidak ditandai featured", () => {
    const input = [
      { id: "1", published: true, featured: false },
      { id: "2", published: true, featured: true },
      { id: "3", published: false, featured: true },
      { id: "4", published: true, featured: false },
      { id: "5", published: true, featured: true },
      { id: "6", published: true, featured: true },
      { id: "7", published: true, featured: true },
      { id: "8", published: true, featured: false },
    ];
    const out = getVisibleProjects(input);
    expect(out).toHaveLength(7);
    expect(out.map((p) => p.id)).toEqual(["2", "5", "6", "7", "1", "4", "8"]);
  });

  it("menangani input kosong atau null/undefined dengan aman", () => {
    expect(getVisibleProjects(null)).toEqual([]);
    expect(getVisibleProjects(undefined)).toEqual([]);
    expect(getVisibleProjects([])).toEqual([]);
  });

  it("PUBLIC_AI_CONTEXT_LIMIT cukup untuk katalog aktif (20)", () => {
    expect(PUBLIC_AI_CONTEXT_LIMIT).toBe(20);
  });
});
