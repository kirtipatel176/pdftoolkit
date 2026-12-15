import type { Metadata } from "next";
import {
  buildBreadcrumbJsonLd,
  buildInfoPageMetadata,
  buildWebPageJsonLd,
} from "@pdftoolkit/seo";
import { InfoPageLayout } from "@/components/layout/info-page-layout";

const PRIVACY_TITLE = "Privacy Policy | PDFToolkit";
const PRIVACY_DESCRIPTION =
  "How PDFToolkit handles files, browser-local processing, temporary memory, analytics consent, and advertisements.";

export const metadata: Metadata = buildInfoPageMetadata({
  title: PRIVACY_TITLE,
  description: PRIVACY_DESCRIPTION,
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Privacy Policy", path: "/privacy-policy" },
    ]),
    buildWebPageJsonLd({
      title: PRIVACY_TITLE,
      description: PRIVACY_DESCRIPTION,
      path: "/privacy-policy",
    }),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <InfoPageLayout
        title="Privacy Policy"
        description="PDFToolkit processes supported PDF and image files in your browser without a user account."
        lastUpdated="December 16, 2026"
      >
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[var(--color-heading)]">
            1. Document &amp; File Handling
          </h2>
          <p>
            Supported PDF and image tools process selected files in your browser.
            The processing workspace does not send file contents or passwords to
            a PDFToolkit server. Generated copies remain available temporarily
            in the workspace. A file you download remains on your device until
            you remove it.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[var(--color-heading)]">
            2. Passwords &amp; Encryption Keys
          </h2>
          <p>
            Passwords entered in Protect PDF, Unlock PDF, or encrypted-document
            prompts are kept only in short-lived memory for the active
            operation and cleared afterwards. Passwords are never written to{" "}
            <code>localStorage</code>, <code>sessionStorage</code>, IndexedDB,
            cookies, URLs, or error logs.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[var(--color-heading)]">
            3. Analytics &amp; Advertising Isolation
          </h2>
          <p>
            Optional advertising and analytics can run on public pages after
            consent. Providers may receive ordinary browser request information,
            such as the page URL and IP address. PDFToolkit does not include
            selected files or passwords in these integrations. The{" "}
            <code>/workspace/</code> routes exclude third-party advertising
            scripts, and file downloads do not require advertising consent.
          </p>
        </section>
      </InfoPageLayout>
    </>
  );
}
