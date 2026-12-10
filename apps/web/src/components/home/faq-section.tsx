import * as React from "react";
import { ChevronDown } from "lucide-react";

export const FAQ_ITEMS: readonly { question: string; answer: string }[] = [
  {
    question: "Is PDFToolkit completely free to use?",
    answer:
      "Yes. All 32 planned tools and 16 compression presets are free with no login, no registration, no subscriptions, and no watermarks. The platform is supported by non-intrusive advertisements on public pages.",
  },
  {
    question: "Are my files stored on your servers?",
    answer:
      "No permanent document storage exists. Browser-only tools process files locally on your device. For future server-assisted operations (such as PDF encryption/decryption), temporary encrypted objects are automatically purged.",
  },
  {
    question: "What are the file size and page limits?",
    answer:
      "On desktop devices, initial limits support up to 20 MB per PDF, 15 MB per image, 50 MB per batch (up to 10 files), and 200 pages per PDF. Conservative capability-based limits apply on mobile and tablet devices.",
  },
  {
    question: "Do advertisements ever access my documents or passwords?",
    answer:
      "Never. Advertising code is strictly isolated from document contents, filenames, passwords, and private download tokens, and third-party ad scripts are not loaded inside the tools.pdftoolkit.in processing workspace.",
  },
  {
    question: "Why do some tools show a 'Planned' status?",
    answer:
      "Core PDF tools are already live and ready to use. Additional image, conversion, security, and application utilities are actively rolling out in upcoming releases.",
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="scroll-mt-20 py-12">
      <div className="container-pdftoolkit">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--color-heading)]">
            Frequently Asked Questions
          </h2>
          <p className="mt-1 text-sm text-[var(--color-body)]">
            Answers about privacy, limits, and how PDFToolkit works.
          </p>

          <div className="mt-6 space-y-3">
            {FAQ_ITEMS.map((item) => (
              <details
                key={item.question}
                className="group rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-[var(--color-heading)] focus-visible:outline-none">
                  <span>{item.question}</span>
                  <ChevronDown
                    className="h-4 w-4 shrink-0 text-[var(--color-muted)] transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[var(--color-body)]">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
