import * as React from "react";
import { ChevronDown } from "lucide-react";

export const FAQ_ITEMS: readonly { question: string; answer: string }[] = [
  {
    question: "Is PDFToolkit completely free to use?",
    answer:
      "Yes. All PDF tools on PDFToolkit are free with no registration, no subscriptions, and no watermarks. Labelled ads on public pages help fund the tools. Processing and downloads take place in an ad-free workspace.",
  },
  {
    question: "Are my PDF files uploaded or stored on your servers?",
    answer:
      "No permanent document storage exists. All PDF tools process your files locally inside your browser using JavaScript, Web Workers, PDF.js, pdf-lib, and QPDF WebAssembly.",
  },
  {
    question: "What are the file size and page limits?",
    answer:
      "On desktop devices, limits support up to 20 MB per PDF (15 MB per image for JPG/PNG to PDF), 50 MB per batch, up to 10 files (5 files for Compress PDF), and 200 pages per PDF. Conservative limits apply automatically on mobile and tablet devices.",
  },
  {
    question: "Do advertisements ever access my documents or passwords?",
    answer:
      "Never. Third-party advertisement scripts are excluded from the isolated processing workspace, and file contents, filenames, and passwords are never shared with analytics or advertising code.",
  },
  {
    question: "How does PDF encryption and password unlocking work?",
    answer:
      "Protect PDF applies AES-256 Revision 6 encryption in your browser. Unlock PDF decrypts standard password-protected PDFs only when you supply the authorized password (up to 5 failed attempts before a 60-second cooldown).",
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
            Answers about privacy, browser-first limits, and how PDFToolkit
            works.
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
