import { safeJsonLd } from "@/lib/json-ld";
import { getLandingPage } from "@/lib/landing-pages";
import { buildLandingMetadata, buildLandingSchemas } from "@/lib/landing-page-seo";
import { LandingPageContent } from "@/components/public/landing-page-content";

const page = getLandingPage("pelatihan-prompt-engineering");

export const metadata = buildLandingMetadata(page);

export default function Page() {
  const { breadcrumbSchema, serviceSchema, faqSchema } = buildLandingSchemas(page);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(serviceSchema) }} />
      {faqSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(faqSchema) }} />
      )}
      <div className="flex-1 min-h-0 w-full overflow-y-auto vt-scrollbar">
        <LandingPageContent page={page} />
      </div>
    </>
  );
}
