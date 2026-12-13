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
        description="PDFToolkit processes PDFs locally in your browser with no user accounts or permanent file storage."
        lastUpdated="December 10, 2026"
      >
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[var(--color-heading)]">
            1. Document &amp; File Handling
          </h2>
          <p>
            All 14 enabled PDF tools run directly in your browser using local
            JavaScript, Web Workers, and WebAssembly. Selected files, generated
            outputs, original filenames, and PDF passwords remain in temporary
            browser memory and are never uploaded to or stored on PDFToolkit
            servers.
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
            When analytics or advertising integrations are enabled on public
            pages after consent, they only receive aggregate event metadata
            (such as tool category or completion status) and never receive file
            contents, filenames, document metadata, or passwords. Secure{" "}
            <code>/workspace/</code> routes exclude third-party advertising
            scripts.
          </p>
        </section>
      </InfoPageLayout>
    </>
  );
}
