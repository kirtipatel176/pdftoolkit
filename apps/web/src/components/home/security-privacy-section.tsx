import * as React from "react";
import { ShieldCheck, Cpu, LockKeyhole, Trash2 } from "lucide-react";
import {
  GLOBAL_PROCESSING_LIMITS,
  formatDecimalBytes,
} from "@pdftoolkit/config";

const TRUST_PILLARS = [
  {
    icon: Cpu,
    bg: "bg-[#2563EB]",
    title: "Browser-First Processing",
    description:
      "All PDF tools run locally inside your browser using JavaScript, Web Workers, PDF.js, pdf-lib, and QPDF WebAssembly.",
  },
  {
    icon: LockKeyhole,
    bg: "bg-[#22C55E]",
    title: "Isolated Tool Workspace",
    description:
      "Document processing runs in isolated /workspace/ routes with strict CSP and zero third-party advertising scripts.",
  },
  {
    icon: Trash2,
    bg: "bg-[#EF4444]",
    title: "No Permanent Storage",
    description:
      "No user accounts, no database of documents, and no permanent file retention. Memory buffers are cleared when you delete or reset.",
  },
  {
    icon: ShieldCheck,
    bg: "bg-[#7C3AED]",
    title: "Strict File & Stream Limits",
    description: `Decimal limits enforced: ${formatDecimalBytes(
      GLOBAL_PROCESSING_LIMITS.maxPdfFileSizeBytes,
    )} per PDF, ${formatDecimalBytes(
      GLOBAL_PROCESSING_LIMITS.maxBatchSizeBytes,
    )} batch cap, and ${GLOBAL_PROCESSING_LIMITS.maxPdfPagesPerFile} pages per PDF on desktop.`,
  },
];

export function SecurityPrivacySection() {
  return (
    <section
      id="security"
      className="scroll-mt-20 border-t border-[var(--color-border)] bg-[var(--color-surface)] py-12"
    >
      <div className="container-pdftoolkit">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-normal text-[var(--color-heading)] sm:text-[32px] sm:leading-[40px]">
            Built for Security &amp; Privacy
          </h2>
          <p className="mt-1.5 text-sm leading-6 text-[var(--color-muted)]">
            PDFToolkit is engineered so you never have to trade document privacy
            for free access. Passwords are never logged or stored, PDF
            JavaScript execution is disabled, and ad scripts stay isolated from
            document data.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-[var(--grid-gap)] sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-background)] p-5"
              >
                <span
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] text-white ${pillar.bg}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-[var(--color-heading)]">
                  {pillar.title}
                </h3>
                <p className="mt-1.5 text-xs leading-5 text-[var(--color-muted)]">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
