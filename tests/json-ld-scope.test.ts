import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { JsonLdSchema } from "@/components/public/json-ld";
import type { ProfileData } from "@/lib/dummy-data";

const profile = {
  name: "Sigit Adi Irianto",
  headline: "AI & Cybersecurity",
  bio: "Bio singkat.",
  location: "Jakarta",
  email: "a@b.id",
  phone: "+620000",
  avatarUrl: "",
  skills: [],
  socialLinks: {},
} as unknown as ProfileData;

function types(scope: "site" | "home"): string[] {
  const html = renderToStaticMarkup(createElement(JsonLdSchema, { profile, scope }));
  return [...html.matchAll(/<script[^>]*>(.*?)<\/script>/g)].map(
    (m) => (JSON.parse(m[1].replace(/\\u003c/gi, "<")) as { "@type": string })["@type"]
  );
}

describe("JsonLdSchema scope", () => {
  it("site: hanya entitas global Person + WebSite (tanpa ProfilePage)", () => {
    const t = types("site");
    expect(t).toContain("Person");
    expect(t).toContain("WebSite");
    expect(t).not.toContain("ProfilePage");
    expect(t).not.toContain("ProfessionalService");
  });

  it("home: ProfilePage + ProfessionalService, tanpa mengulang Person/WebSite", () => {
    const t = types("home");
    expect(t).toContain("ProfilePage");
    expect(t).toContain("ProfessionalService");
    expect(t).not.toContain("Person");
    expect(t).not.toContain("WebSite");
  });

  it("layout + home tidak menghasilkan blok duplikat", () => {
    const all = [...types("site"), ...types("home")];
    expect(new Set(all).size).toBe(all.length);
  });
});
