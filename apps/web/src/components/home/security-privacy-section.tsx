import * as React from "react";
import { ShieldCheck, Cpu, LockKeyhole, Trash2 } from "lucide-react";
import { GLOBAL_PROCESSING_LIMITS, formatDecimalBytes } from "@pdftoolkit/config";

const TRUST_PILLARS = [
  {
    icon: Cpu,
    title: "Browser-First Processing",
    description:
      "Most PDF and image operations are architected to run directly inside your browser via Web Workers, keeping files on your device.",
  },
  {
    icon: LockKeyhole,
    title: "Isolated Tool Workspace",
    description:
      "Document processing lives on tools.pdftoolkit.in with strict isolation and zero third-party advertising scripts.",
  },
  {
    icon: Trash2,
    title: "No Permanent Storage",
    description:
      "No user accounts, no database of documents, and no permanent file retention. Temporary server outputs expire automatically.",
  },
  {
    icon: ShieldCheck,
    title: "Strict File & Stream Limits",
    description: `Decimal limits enforced: ${formatDecimalBytes(
      GLOBAL_PROCESSING_LIMITS.maxPdfFileSizeBytes
    )} PDF, ${formatDecimalBytes(
      GLOBAL_PROCESSING_LIMITS.maxImageFileSizeBytes
    )} image, and ${formatDecimalBytes(
      GLOBAL_PROCESSING_LIMITS.maxBatchSizeBytes
    )} batch caps with signature validation.`,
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
          <h2 className="text-2xl font-bold tracking-tight text-[var(--color-heading)]">
            Built for Security & Privacy
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-body)]">
            PDFToolkit is engineered so you never have to trade document privacy
            for free access. Passwords are never logged or stored, PDF
            JavaScript execution is disabled, and ad scripts stay isolated from
            document data.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-[var(--grid-gap)] sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-background)] p-5"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary-light)] text-[var(--color-primary)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-[var(--color-heading)]">
                  {pillar.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-body)]">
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
