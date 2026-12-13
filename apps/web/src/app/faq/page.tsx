import type { Metadata } from "next";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildInfoPageMetadata,
  buildWebPageJsonLd,
} from "@pdftoolkit/seo";
import { InfoPageLayout } from "@/components/layout/info-page-layout";
import { FAQ_ITEMS } from "@/components/home/faq-section";

const FAQ_TITLE = "Frequently Asked Questions | PDFToolkit";
const FAQ_DESCRIPTION =
  "Answers to common questions about PDFToolkit browser-first PDF tools, file limits, privacy, and encryption.";

export const metadata: Metadata = buildInfoPageMetadata({
  title: FAQ_TITLE,
  description: FAQ_DESCRIPTION,
  path: "/faq",
});

export default function FaqPage() {
  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "FAQ", path: "/faq" },
    ]),
    buildWebPageJsonLd({
      title: FAQ_TITLE,
      description: FAQ_DESCRIPTION,
      path: "/faq",
    }),
    buildFaqJsonLd(FAQ_ITEMS),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <InfoPageLayout
        title="Frequently Asked Questions"
        description="Everything you need to know about PDFToolkit's free browser-first PDF utilities."
      >
        <div className="space-y-5">
          {FAQ_ITEMS.map((item) => (
            <section
              key={item.question}
              className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
            >
              <h2 className="text-base font-semibold text-[var(--color-heading)]">
                {item.question}
              </h2>
              <p className="mt-2 text-sm text-[var(--color-body)]">
                {item.answer}
              </p>
            </section>
          ))}
        </div>
      </InfoPageLayout>
    </>
  );
}
