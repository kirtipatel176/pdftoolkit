import type { Metadata } from "next";
import {
  buildBreadcrumbJsonLd,
  buildInfoPageMetadata,
  buildWebPageJsonLd,
} from "@pdftoolkit/seo";
import { InfoPageLayout } from "@/components/layout/info-page-layout";

const COOKIE_TITLE = "Cookie Policy | PDFToolkit";
const COOKIE_DESCRIPTION =
  "How PDFToolkit handles cookies, consent preferences, and privacy-isolated workspaces.";

export const metadata: Metadata = buildInfoPageMetadata({
  title: COOKIE_TITLE,
  description: COOKIE_DESCRIPTION,
  path: "/cookie-policy",
});

export default function CookiePolicyPage() {
  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Cookie Policy", path: "/cookie-policy" },
    ]),
    buildWebPageJsonLd({
      title: COOKIE_TITLE,
      description: COOKIE_DESCRIPTION,
      path: "/cookie-policy",
    }),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <InfoPageLayout
        title="Cookie Policy"
        description="Transparent information about cookies and browser storage on PDFToolkit."
        lastUpdated="December 10, 2026"
      >
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[var(--color-heading)]">
            1. Essential Storage
          </h2>
          <p>
            PDFToolkit does not require user accounts or authentication cookies.
            Selected PDF files and passwords are kept in short-lived memory
            only and are not persisted in cookies, <code>localStorage</code>, or{" "}
            <code>sessionStorage</code>.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[var(--color-heading)]">
            2. Analytics &amp; Advertising Cookies
          </h2>
          <p>
            Optional analytics and public-page advertisement scripts are disabled
            until provider approval and required user consent are granted.
            Workspace routes (<code>/workspace/*</code>) never load third-party
            advertising scripts.
          </p>
          <p>
            Direct sponsor placements can appear without optional cookies. A
            sponsored link opens the advertiser’s website in a separate tab
            when you select it.
          </p>
        </section>
      </InfoPageLayout>
    </>
  );
}
