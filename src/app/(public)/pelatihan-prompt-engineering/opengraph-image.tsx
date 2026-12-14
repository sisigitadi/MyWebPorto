import { ImageResponse } from "next/og";
import { OG_IMAGE_SIZE, OG_IMAGE_CONTENT_TYPE, renderSectionOgElement } from "@/lib/og-section-renderer";
import { getLandingPage } from "@/lib/landing-pages";

const page = getLandingPage("pelatihan-prompt-engineering");

export const runtime = "nodejs";
export const alt = `${page.ogTitle}: Sigit Adi Irianto`;
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default async function Image() {
  const element = await renderSectionOgElement({
    section: "layanan",
    title: page.ogTitle,
    subtitle: page.ogSubtitle,
    badge: page.ogBadge,
  });
  return new ImageResponse(element, { ...size });
}
