/**
 * Bahasa UI dibawa tiga lapis, urutan prioritas:
 * 1. parameter URL ?lang=en|id (link yang dibagikan),
 * 2. cookie `sigit_portfolio_lang` (diset proxy saat ?lang=id di-redirect
 *    ke URL kanonik bersih, dan oleh toggle bahasa),
 * 3. localStorage (persistensi lama client-side).
 *
 * Cookie diperlukan karena ?lang=id sengaja di-308 ke URL bersih demi
 * konsolidasi kanonikal (lihat consolidateLangQuery di proxy.ts) — tanpa
 * cookie, parameter terbuang sebelum client sempat membacanya dan bahasa
 * Inggris yang tersimpan menang, sehingga ?lang=id tidak pernah bekerja.
 */
export type SiteLanguage = "id" | "en";

export const LANG_COOKIE = "sigit_portfolio_lang";
export const LANG_STORAGE_KEY = "sigit_portfolio_lang";

export function parseLanguage(value: string | null | undefined): SiteLanguage | null {
  return value === "id" || value === "en" ? value : null;
}

export function resolveLanguage(input: {
  urlParam?: string | null;
  cookie?: string | null;
  stored?: string | null;
}): SiteLanguage {
  return (
    parseLanguage(input.urlParam) ??
    parseLanguage(input.cookie) ??
    parseLanguage(input.stored) ??
    "id"
  );
}

/** Baca cookie bahasa dari header Cookie mentah (server/proxy) atau document.cookie. */
export function readLangCookie(cookieHeader: string | null | undefined): SiteLanguage | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === LANG_COOKIE) return parseLanguage(decodeURIComponent(rest.join("=")));
  }
  return null;
}

/** Nilai Set-Cookie / document.cookie untuk bahasa terpilih (1 tahun, Lax). */
export function langCookieValue(lang: SiteLanguage): string {
  return `${LANG_COOKIE}=${lang}; Path=/; Max-Age=${60 * 60 * 24 * 365}; SameSite=Lax`;
}
