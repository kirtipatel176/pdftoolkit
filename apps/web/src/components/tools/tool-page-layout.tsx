import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
  UploadCloud,
} from "lucide-react";
import { formatDecimalBytes } from "@pdftoolkit/config";
import { getToolById } from "@pdftoolkit/tool-registry";
import type { ToolDefinition } from "@pdftoolkit/types";
import { ToolIcon } from "@/components/tools/tool-icon";
import { ToolCard } from "@/components/tools/tool-card";
import { AdvertisementSlot } from "@/components/ads/advertisement-slot";
import { Badge } from "@/components/ui/badge";
import { ToolStatusDialog } from "@/components/tools/tool-status-dialog";

interface ToolPageLayoutProps {
  tool: ToolDefinition;
  steps: readonly string[];
  benefits: readonly string[];
  faqs: readonly { question: string; answer: string }[];
}

export function ToolPageLayout({
  tool,
  steps,
  benefits,
  faqs,
}: ToolPageLayoutProps) {
  const relatedTools = tool.relatedTools
    .map((id) => getToolById(id))
    .filter((t): t is ToolDefinition => Boolean(t));

  return (
    <>
      {/* Above-the-fold Tool Header & Isolated Workspace CTA */}
      <section className="border-b border-[var(--color-border)] bg-gradient-to-br from-[#FFF4F4] via-[var(--color-surface)] to-[#FFF8F8] py-10">
        <div className="container-pdftoolkit">
          <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-muted)]">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link href="/" className="hover:text-[var(--color-heading)]">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
              <li>
                <Link href="/tools" className="hover:text-[var(--color-heading)]">
                  Tools
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
              <li className="font-medium text-[var(--color-heading)]">
                {tool.name}
              </li>
            </ol>
          </nav>

          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary-light)] text-[var(--color-primary)]">
                  <ToolIcon name={tool.icon} className="h-6 w-6" />
                </span>
                <div>
                  <Badge variant="neutral">
                    {tool.category === "image" ? "Image Tool" : "PDF Tool"}
                  </Badge>
                  <h1 className="mt-1 text-3xl font-bold tracking-tight text-[var(--color-heading)] sm:text-4xl">
                    {tool.name}
                  </h1>
                </div>
              </div>

              <p className="mt-3 max-w-2xl text-base text-[var(--color-body)]">
                {tool.description}
              </p>

              {/* Visual Dropzone CTA linking to isolated workspace */}
              <div className="mt-6 rounded-[var(--radius-card)] border-2 border-dashed border-[var(--color-border)] bg-[var(--color-background)] p-8 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-primary-light)] text-[var(--color-primary)]">
                  <UploadCloud className="h-6 w-6" aria-hidden="true" />
                </span>
                <h2 className="mt-3 text-base font-semibold text-[var(--color-heading)]">
                  Open Isolated Processing Workspace
                </h2>
                <p className="mt-1 text-xs text-[var(--color-muted)]">
                  Files are selected and inspected inside the ad-free{" "}
                  <code>tools.pdftoolkit.in</code> workspace. Public pages never
                  expose selected file contents to third-party scripts.
                </p>

                <div className="mt-5">
                  <Link
                    href={`/workspace/${tool.slug}`}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-primary)] px-6 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
                  >
                    <span>Select Files in Workspace</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>

                <dl className="mt-6 grid grid-cols-1 gap-3 border-t border-[var(--color-border)] pt-4 text-xs sm:grid-cols-3">
                  <div>
                    <dt className="text-[var(--color-muted)]">Supported Input</dt>
                    <dd className="mt-0.5 font-semibold uppercase text-[var(--color-heading)]">
                      {tool.inputFormats.join(", ")}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--color-muted)]">Max File Size</dt>
                    <dd className="mt-0.5 font-semibold text-[var(--color-heading)]">
                      {formatDecimalBytes(tool.limits.maxFileSizeBytes)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--color-muted)]">Privacy</dt>
                    <dd className="mt-0.5 inline-flex items-center gap-1 font-semibold text-[var(--color-success)]">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>No Permanent Storage</span>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Desktop-only Sidebar Ad Slot (1 of max 2 per public page) */}
            <div className="hidden lg:block lg:col-span-4">
              <AdvertisementSlot placement="TOOL_SIDEBAR" />
            </div>
          </div>
        </div>
      </section>

      {/* Instructions & Benefits */}
      <section className="py-10">
        <div className="container-pdftoolkit grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
            <h2 className="text-xl font-bold text-[var(--color-heading)]">
              How to use {tool.name}
            </h2>
            <ol className="mt-4 space-y-3 text-sm text-[var(--color-body)]">
              {steps.map((step, i) => (
                <li key={step} className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-light)] text-xs font-bold text-[var(--color-primary)]">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
            <h2 className="text-xl font-bold text-[var(--color-heading)]">
              Key Benefits
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-[var(--color-body)]">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]"
                    aria-hidden="true"
                  />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Content Ad Slot (2 of max 2 per public page) */}
      <div className="container-pdftoolkit py-4">
        <AdvertisementSlot placement="TOOL_CONTENT" />
      </div>

      {/* Related Tools */}
      {relatedTools.length > 0 && (
        <section className="border-t border-[var(--color-border)] bg-[var(--color-surface)] py-10">
          <div className="container-pdftoolkit">
            <h2 className="text-xl font-bold text-[var(--color-heading)]">
              Related Tools
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-[var(--grid-gap)] sm:grid-cols-3">
              {relatedTools.map((rel) => (
                <ToolCard key={rel.id} tool={rel} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section className="py-10">
        <div className="container-pdftoolkit max-w-3xl">
          <h2 className="text-xl font-bold text-[var(--color-heading)]">
            {tool.name} FAQ
          </h2>
          <div className="mt-4 space-y-3">
            {faqs.map((item) => (
              <details
                key={item.question}
                className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
              >
                <summary className="cursor-pointer text-sm font-semibold text-[var(--color-heading)]">
                  {item.question}
                </summary>
                <p className="mt-2 text-sm text-[var(--color-body)]">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <ToolStatusDialog />
    </>
  );
}
