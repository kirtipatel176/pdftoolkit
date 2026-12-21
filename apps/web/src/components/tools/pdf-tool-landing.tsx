import Link from "next/link";
import {
  ArrowDownToLine,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronRight,
  ListOrdered,
  LockKeyhole,
  Minus,
  Plus,
  Settings2,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { DEVICE_PROCESSING_LIMITS } from "@pdftoolkit/config";
import { getEnabledToolById } from "@pdftoolkit/tool-registry";
import {
  COMPRESSION_TARGET_PAGES,
  getPublishedGuides,
  getVerifiedToolSeoContent,
} from "@pdftoolkit/seo";
import type { ToolDefinition, ToolFaqItem } from "@pdftoolkit/types";
import { SponsoredToolLink } from "@/components/ads/sponsored-tool-link";
import { AdvertisementSlot } from "@/components/ads/advertisement-slot";
import { UploadLimits, WorkspaceLaunchButton } from "./workspace-launch-button";
import { getFileSelectionLabel, PDF_TOOL_COPY } from "./pdf-tool-copy";
import { getPdfToolInputLimits } from "./pdf-tool-limits";
import { ImageTargetLinks } from "./image-target-links";
import { ToolIcon } from "./tool-icon";

function MergeIllustration() {
  return (
    <svg
      viewBox="0 0 112 56"
      className="mx-auto h-14 w-28"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="10"
        y="8"
        width="27"
        height="34"
        rx="4"
        fill="white"
        stroke="#E4A4A6"
        strokeWidth="1.5"
      />
      <rect
        x="18"
        y="14"
        width="27"
        height="34"
        rx="4"
        fill="#FFF1F1"
        stroke="#CC2025"
        strokeWidth="1.5"
      />
      <path
        d="M25 26h13m-13 6h13m-13 6h8m25-10h11m-4-4 4 4-4 4"
        stroke="#CC2025"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="77"
        y="10"
        width="29"
        height="37"
        rx="4"
        fill="#FFF1F1"
        stroke="#CC2025"
        strokeWidth="1.5"
      />
      <path
        d="M84 22h15m-15 6h15m-15 6h15m-15 6h9"
        stroke="#CC2025"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PdfToolLanding({
  tool,
  faqs,
}: {
  tool: ToolDefinition;
  faqs: readonly ToolFaqItem[];
}) {
  const copy = PDF_TOOL_COPY[tool.id]!;
  const content = getVerifiedToolSeoContent(tool.id);
  const limits = getPdfToolInputLimits(tool, DEVICE_PROCESSING_LIMITS.desktop);
  const merge = tool.id === "merge-pdf";
  const label = getFileSelectionLabel(tool.inputFormats, limits.maxFiles > 1);
  const steps = [
    {
      icon: Upload,
      title: merge ? "Select files" : label,
      text: content?.steps[0] ?? (merge
        ? "Choose two or more PDFs."
        : "Choose files from your device."),
    },
    {
      icon: merge ? ListOrdered : Settings2,
      title: copy.configure,
      text: content?.steps[1] ?? copy.instruction,
    },
    {
      icon: ArrowDownToLine,
      title: "Download",
      text: content?.steps[2] ?? (merge
        ? "Merge and save your combined PDF."
        : `${copy.action} and save your files.`),
    },
  ];
  const relatedIds = Array.from(
    new Set([
      ...tool.relatedTools,
      ...(copy.related ? [copy.related] : []),
    ])
  );
  const related = relatedIds.flatMap((id) => {
    const item = getEnabledToolById(id);
    return item ? [item] : [];
  });
  const matchingGuides = getPublishedGuides()
    .filter((guide) => guide.targetToolIds.includes(tool.id))
    .slice(0, 3);
  const features = (content?.settingsInfo ?? []).slice(0, 4);
  const benefits = (content?.benefits ?? [
    "Free to use",
    "No registration required",
    "Mobile-friendly",
    "Private browser processing",
  ]).slice(0, 4);
  const inputLabel = tool.inputFormats.map((f) => f.toUpperCase()).join(", ");
  const outputLabel = tool.outputFormats.map((f) => f.toUpperCase()).join(", ");

  return (
    <div className="pdf-tool-page">
      <div className="container-pdftoolkit hidden lg:block">
        <AdvertisementSlot placement="TOOL_TOP" className="pt-3" />
      </div>

      <div className="container-pdftoolkit">
        <nav
          aria-label="Breadcrumb"
          className="pt-3 text-sm text-[var(--color-muted)]"
        >
          <ol className="flex flex-wrap items-center gap-x-1.5">
            <li>
              <Link
                href="/"
                className="inline-flex min-h-8 items-center hover:underline"
              >
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="size-3.5" />
            </li>
            <li>
              <Link
                href={tool.category === "image" ? "/image-tools/" : "/pdf-tools/"}
                className="inline-flex min-h-8 items-center hover:underline"
              >
                {tool.category === "image" ? "Image tools" : "PDF tools"}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="size-3.5" />
            </li>
            <li
              aria-current="page"
              className="font-medium text-[var(--color-heading)]"
            >
              {tool.name}
            </li>
          </ol>
        </nav>

        <section
          className="mx-auto max-w-[780px] pb-5 pt-4 text-center sm:pb-7 sm:pt-6"
          aria-labelledby="tool-title"
        >
          <h1
            id="tool-title"
            className="text-[28px] leading-tight font-bold tracking-tight sm:text-[40px]"
          >
            {content?.h1 ?? copy.heading}
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-[15px] leading-relaxed sm:text-base">
            {content?.shortDescription ?? copy.description}
          </p>
          <div className="mt-5 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-5 sm:px-8 sm:py-7">
            {merge ? (
              <MergeIllustration />
            ) : (
              <span className="mx-auto flex size-12 items-center justify-center rounded-[10px] bg-[var(--color-primary-light)] text-[var(--color-primary-hover)]">
                <ToolIcon name={tool.icon} className="size-6" />
              </span>
            )}
            <div className="mt-3.5">
              <WorkspaceLaunchButton slug={tool.slug} label={label} />
            </div>
            {merge && (
              <p className="mt-2.5 text-sm font-medium text-[var(--color-heading)]">
                Choose two or more PDF files.
              </p>
            )}
            <p className="mt-2 text-xs leading-relaxed text-[var(--color-body)]">
              <span className="font-semibold">Supported: {inputLabel}</span> →{" "}
              <span>{outputLabel}</span> ·{" "}
              <UploadLimits toolId={tool.id} />
            </p>
          </div>
          <p className="mt-3 inline-flex items-center justify-center gap-2 text-xs font-medium text-[var(--color-body)] sm:text-sm">
            <LockKeyhole
              className="size-4 shrink-0 text-[var(--color-success)]"
              aria-hidden="true"
            />
            100% Free · Private Processing · No Watermark
          </p>
          <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-[var(--color-heading)] sm:text-sm">
            {benefits.map((benefit) => (
              <li key={benefit} className="inline-flex items-center gap-1.5">
                <Check
                  className="size-4 shrink-0 text-[var(--color-success)]"
                  aria-hidden="true"
                />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* One content placement moves before the instructions on smaller screens. */}
      <div className="flex flex-col">
        <section
          className="pdf-tool-section lg:order-first"
          aria-labelledby="tool-steps"
        >
          <h2 id="tool-steps">
            How to{" "}
            {tool.id === "merge-pdf"
              ? "merge PDF files"
              : copy.action.charAt(0).toLowerCase() + copy.action.slice(1)}
          </h2>
          <ol className="mt-4 grid gap-3 sm:grid-cols-3 sm:gap-4">
            {steps.map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                className="flex items-start gap-3 rounded-[10px] border border-[var(--color-border)] p-3.5 sm:flex-col sm:gap-2.5"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-light)] text-[var(--color-primary-hover)]">
                  <Icon className="size-[18px]" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-[15px] font-semibold">{title}</h3>
                  <p className="mt-0.5 text-sm leading-snug">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <div className="container-pdftoolkit w-full">
          <AdvertisementSlot placement="TOOL_CONTENT" className="my-3" />
          <SponsoredToolLink />
        </div>
      </div>

      {features.length > 0 && (
        <section className="pdf-tool-section" aria-labelledby="tool-features">
          <h2 id="tool-features">What you can do</h2>
          <ul className="mt-3.5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {features.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-[15px]">
                <Check
                  className="mt-0.5 size-[18px] shrink-0 text-[var(--color-success)]"
                  aria-hidden="true"
                />
                {item}
              </li>
            ))}
          </ul>
        </section>
      )}

      {!!content?.useCases.length && (
        <section className="pdf-tool-section" aria-labelledby="tool-use-cases">
          <h2 id="tool-use-cases">Practical use cases</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] marker:text-[var(--color-muted)]">
            {content.useCases.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      )}

      {content && (
        <section className="pdf-tool-section" aria-labelledby="tool-quality-limits">
          <h2 id="tool-quality-limits">File quality and limitations</h2>
          <div className="mt-3 space-y-2.5 text-[15px] leading-relaxed text-[var(--color-body)]">
            <p>{content.outputQualityInfo}</p>
            <p>{content.limitationsInfo}</p>
          </div>
        </section>
      )}

      {content && (
        <section className="pdf-tool-section" aria-labelledby="tool-privacy">
          <h2 id="tool-privacy" className="flex items-center gap-2">
            <ShieldCheck
              className="size-5 shrink-0 text-[var(--color-success)]"
              aria-hidden="true"
            />
            <span>Privacy and security</span>
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-body)]">
            {content.securityPrivacyInfo}
          </p>
        </section>
      )}

      {tool.id === "compress-pdf" && (
        <section className="pdf-tool-section" aria-labelledby="tool-target-sizes">
          <h2 id="tool-target-sizes">Target file size presets</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-body)]">
            Need to meet an exact portal or email upload limit? Open a pre-configured compression target:
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {COMPRESSION_TARGET_PAGES.map((preset) => (
              <Link
                key={preset.slug}
                href={`/${preset.slug}/`}
                className="inline-flex min-h-10 items-center rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 py-1.5 text-sm font-medium text-[var(--color-heading)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
              >
                Compress PDF to {preset.label}
              </Link>
            ))}
          </div>
        </section>
      )}

      {(tool.id === "resize-image" || tool.id === "compress-image") && (
        <section className="pdf-tool-section" aria-labelledby="image-size-guides">
          <h2 id="image-size-guides">Image size guides</h2>
          <ImageTargetLinks />
        </section>
      )}

      {tool.id === "compress-image" && (
        <section className="pdf-tool-section" aria-labelledby="image-target-sizes">
          <h2 id="image-target-sizes">Target file size presets</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-body)]">
            Need to meet an exact form or upload limit? Launch Compress Image with a pre-filled target size:
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {[
              { label: "10 KB", target: 10, unit: "kb" },
              { label: "20 KB", target: 20, unit: "kb" },
              { label: "30 KB", target: 30, unit: "kb" },
              { label: "50 KB", target: 50, unit: "kb" },
              { label: "100 KB", target: 100, unit: "kb" },
              { label: "150 KB", target: 150, unit: "kb" },
              { label: "200 KB", target: 200, unit: "kb" },
              { label: "300 KB", target: 300, unit: "kb" },
              { label: "500 KB", target: 500, unit: "kb" },
              { label: "1 MB", target: 1, unit: "mb" },
              { label: "2 MB", target: 2, unit: "mb" },
            ].map((preset) => (
              <Link
                key={preset.label}
                href={`/workspace/compress-image/?target=${preset.target}&unit=${preset.unit}`}
                className="inline-flex min-h-10 items-center rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 py-1.5 text-sm font-medium text-[var(--color-heading)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
              >
                Compress to {preset.label}
              </Link>
            ))}
          </div>
        </section>
      )}

      {matchingGuides.length > 0 && (
        <section className="pdf-tool-section" aria-labelledby="tool-guides">
          <h2 id="tool-guides">Helpful guides</h2>
          <ul className="mt-3 space-y-2">
            {matchingGuides.map((guide) => (
              <li key={guide.slug}>
                <Link
                  href={`/guides/${guide.slug}/`}
                  className="inline-flex items-center gap-2 text-[15px] font-medium text-[var(--color-primary-hover)] hover:underline"
                >
                  <BookOpen className="size-4 shrink-0" aria-hidden="true" />
                  <span>{guide.h1}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {related.length > 0 && (
        <section className="pdf-tool-section" aria-labelledby="tool-related">
          <h2 id="tool-related">
            {tool.category === "image" ? "Related tools" : "Related PDF tools"}
          </h2>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/${item.slug}/`}
                className="group flex min-h-[76px] items-center gap-3 rounded-[10px] border border-[var(--color-border)] p-3 hover:border-[var(--color-primary)]"
              >
                <span
                  className={`flex size-10 shrink-0 items-center justify-center rounded-lg pdf-related-icon pdf-related-${item.accentCategory}`}
                >
                  <ToolIcon name={item.icon} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-semibold text-[var(--color-heading)]">
                    {item.name}
                  </span>
                  <span className="line-clamp-2 text-xs leading-snug text-[var(--color-body)]">
                    {PDF_TOOL_COPY[item.id]?.description ?? item.description}
                  </span>
                </span>
                <ArrowUpRight
                  className="size-4 shrink-0 text-[var(--color-muted)] group-hover:text-[var(--color-primary-hover)]"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </section>
      )}

      {faqs.length > 0 && (
        <section className="pdf-tool-section pb-9" aria-labelledby="tool-faq">
          <h2 id="tool-faq">Frequently asked questions</h2>
          <div className="mt-3 divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
            {faqs.map(({ question, answer }) => (
              <details key={question} className="group">
                <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-3 py-2.5 text-[15px] font-semibold text-[var(--color-heading)] [&::-webkit-details-marker]:hidden">
                  {question}
                  <Plus
                    className="size-4 shrink-0 group-open:hidden"
                    aria-hidden="true"
                  />
                  <Minus
                    className="hidden size-4 shrink-0 group-open:block"
                    aria-hidden="true"
                  />
                </summary>
                <p className="pb-3.5 pr-5 text-[15px] leading-relaxed">
                  {answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
