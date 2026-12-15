import Link from "next/link";
import { Check } from "lucide-react";
import { DECIMAL_KB, DECIMAL_MB } from "@pdftoolkit/config";
import { COMPRESSION_TARGET_PAGES } from "@pdftoolkit/seo";
import { getCompressionPresetsByType } from "@pdftoolkit/tool-registry";
import {
  CompressionTargetForm,
  type TargetPreset,
} from "./compression-target-form";

const presets = getCompressionPresetsByType("pdf").map(
  ({ label, targetSizeBytes }) => {
    const unit = targetSizeBytes >= DECIMAL_MB ? "mb" : "kb";
    return {
      label,
      unit,
      target: targetSizeBytes / (unit === "mb" ? DECIMAL_MB : DECIMAL_KB),
    } satisfies TargetPreset;
  },
);

function CompressionIllustration() {
  return (
    <svg
      viewBox="0 0 186 90"
      className="mt-6 hidden h-[90px] w-[186px] lg:block"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8 14a6 6 0 0 1 6-6h35l15 15v52a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6V14Z"
        fill="#F8F9FA"
        stroke="#A1A1AA"
        strokeWidth="1.5"
      />
      <path
        d="M49 8v10a5 5 0 0 0 5 5h10M20 31h32M20 39h32M20 47h22"
        stroke="#A1A1AA"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M79 45h28m-6-6 6 6-6 6"
        stroke="#CC2025"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M123 26a5 5 0 0 1 5-5h26l12 12v32a5 5 0 0 1-5 5h-33a5 5 0 0 1-5-5V26Z"
        fill="#FFF1F1"
        stroke="#CC2025"
        strokeWidth="1.5"
      />
      <path d="M154 21v8a4 4 0 0 0 4 4h8" stroke="#CC2025" strokeWidth="1.5" />
      <text x="19" y="66" fill="#52525B" fontSize="11" fontWeight="600">
        PDF
      </text>
      <text x="133" y="56" fill="#CC2025" fontSize="11" fontWeight="600">
        PDF
      </text>
    </svg>
  );
}

export function CompressionPresetsSection() {
  return (
    <section
      id="compression-presets"
      aria-labelledby="compression-selector-title"
      className="scroll-mt-20 border-y border-[#E4E4E7] bg-white py-8 text-[#18181B] lg:py-11"
    >
      <div className="container-pdftoolkit">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-10">
          <div>
            <h2
              id="compression-selector-title"
              className="max-w-sm text-2xl leading-tight font-bold tracking-tight text-[#18181B] lg:text-[32px]"
            >
              Compress PDF to your required size.
            </h2>
            <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-[#71717A] lg:text-base">
              Make your PDF smaller for online applications, email attachments
              and document uploads.
            </p>
            <CompressionIllustration />
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-[#52525B] lg:mt-4">
              {["Free to use", "No registration"].map((label) => (
                <li key={label} className="flex items-center gap-1.5">
                  <Check
                    className="size-4 shrink-0 text-[#15803D]"
                    aria-hidden="true"
                  />
                  {label}
                </li>
              ))}
            </ul>
          </div>
          <CompressionTargetForm presets={presets} />
        </div>

        <nav
          aria-label="PDF compression preset pages"
          className="mt-6 border-t border-[#E4E4E7] pt-3"
        >
          <ul className="flex flex-wrap gap-x-5">
            {COMPRESSION_TARGET_PAGES.map(({ label, slug }) => (
              <li key={slug}>
                <Link
                  href={`/${slug}/`}
                  prefetch={false}
                  className="inline-flex min-h-11 items-center text-sm font-medium text-[#CC2025] underline decoration-[#EFA8AA] underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CC2025]"
                >
                  Compress to {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
