import { describe, expect, it } from "vitest";
import {
  LANG_COOKIE,
  langCookieValue,
  parseLanguage,
  readLangCookie,
  resolveLanguage,
} from "@/lib/lang-cookie";
import { consolidateLangQuery } from "@/proxy";
import { NextRequest } from "next/server";

/**
 * ?lang=id di-308 ke URL kanonik bersih oleh proxy; cookie yang diset pada
 * redirect itulah yang membuat client benar-benar kembali ke Indonesia
 * meski localStorage masih menyimpan "en".
 */
describe("resolusi bahasa ?lang= / cookie / localStorage", () => {
  it("parameter URL menang atas cookie dan localStorage", () => {
    expect(resolveLanguage({ urlParam: "id", cookie: "en", stored: "en" })).toBe("id");
    expect(resolveLanguage({ urlParam: "en", cookie: "id", stored: "id" })).toBe("en");
  });

  it("cookie menang atas localStorage (kasus ?lang=id sesudah redirect)", () => {
    expect(resolveLanguage({ urlParam: null, cookie: "id", stored: "en" })).toBe("id");
    expect(resolveLanguage({ urlParam: null, cookie: "en", stored: "id" })).toBe("en");
  });

  it("jatuh ke localStorage lalu default Indonesia", () => {
    expect(resolveLanguage({ stored: "en" })).toBe("en");
    expect(resolveLanguage({})).toBe("id");
    expect(resolveLanguage({ urlParam: "fr", cookie: "xx", stored: null })).toBe("id");
  });

  it("parseLanguage hanya menerima id/en", () => {
    expect(parseLanguage("id")).toBe("id");
    expect(parseLanguage("en")).toBe("en");
    expect(parseLanguage("EN")).toBeNull();
    expect(parseLanguage(null)).toBeNull();
  });

  it("readLangCookie membaca cookie di antara cookie lain", () => {
    expect(readLangCookie(`a=1; ${LANG_COOKIE}=en; b=2`)).toBe("en");
    expect(readLangCookie(`${LANG_COOKIE}=id`)).toBe("id");
    expect(readLangCookie("a=1")).toBeNull();
    expect(readLangCookie(null)).toBeNull();
  });

  it("langCookieValue berbentuk cookie persisten SameSite=Lax", () => {
    const value = langCookieValue("id");
    expect(value).toContain(`${LANG_COOKIE}=id`);
    expect(value).toContain("Path=/");
    expect(value).toContain("SameSite=Lax");
  });
});

describe("proxy consolidateLangQuery", () => {
  it("?lang=id redirect 308 ke URL bersih + Set-Cookie bahasa id", () => {
    const res = consolidateLangQuery(
      new NextRequest("https://sigitadi.id/integrasi-ai?lang=id")
    );
    expect(res).not.toBeNull();
    expect(res!.status).toBe(308);
    expect(res!.headers.get("location")).toBe("https://sigitadi.id/integrasi-ai");
    expect(res!.headers.get("set-cookie")).toContain(`${LANG_COOKIE}=id`);
  });

  it("?lang=en tidak di-redirect (varian Inggris tetap bisa dibagikan)", () => {
    expect(
      consolidateLangQuery(new NextRequest("https://sigitadi.id/integrasi-ai?lang=en"))
    ).toBeNull();
  });

  it("tanpa parameter lang tidak diapa-apakan", () => {
    expect(consolidateLangQuery(new NextRequest("https://sigitadi.id/"))).toBeNull();
  });
});
