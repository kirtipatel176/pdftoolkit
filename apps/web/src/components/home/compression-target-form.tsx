"use client";

import { trackEvent } from "@pdftoolkit/analytics";
import { useAdvertisementContext } from "@/components/ads/advertisement-provider";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import {
  COMPRESSION_LIMITS,
  DECIMAL_KB,
  DECIMAL_MB,
  formatDecimalBytes,
} from "@pdftoolkit/config";

type TargetUnit = "kb" | "mb";

export interface TargetPreset {
  label: string;
  unit: TargetUnit;
  target: number;
}

const unitBytes: Record<TargetUnit, number> = {
  kb: DECIMAL_KB,
  mb: DECIMAL_MB,
};
const { minTargetSizeBytes, maxTargetSizeBytes } = COMPRESSION_LIMITS;

export function CompressionTargetForm({
  presets,
}: {
  presets: readonly TargetPreset[];
}) {
  const { analyticsConsentGranted } = useAdvertisementContext();
  const [size, setSize] = useState("100");
  const [unit, setUnit] = useState<TargetUnit>("kb");
  const target = Number(size);
  const bytes = target * unitBytes[unit];
  const valid =
    Number.isFinite(bytes) &&
    bytes >= minTargetSizeBytes &&
    bytes <= maxTargetSizeBytes;

  return (
    <form
      action="/workspace/compress-pdf/"
      method="get"
      onSubmit={() => {
        if (valid)
          trackEvent(
            { event: "tool_selected", toolId: "compress-pdf" },
            analyticsConsentGranted,
          );
      }}
      aria-labelledby="compression-target-title"
      className="min-w-0 rounded-[10px] border border-[#E4E4E7] bg-white p-4 sm:p-5 lg:p-6"
    >
      <h3
        id="compression-target-title"
        className="text-xl font-bold tracking-tight text-[#18181B]"
      >
        Choose your target size.
      </h3>
      <p className="mt-1 text-[15px] leading-relaxed text-[#71717A]">
        Select a preset or enter your own file size.
      </p>

      {(["kb", "mb"] as const).map((group) => (
        <fieldset key={group} className="mt-4 min-w-0">
          <legend className="pb-1.5 text-xs font-semibold text-[#52525B]">
            {group === "kb" ? "Kilobytes" : "Megabytes"}
          </legend>
          <div
            className={`grid grid-cols-2 gap-2 min-[360px]:grid-cols-3 ${group === "kb" ? "lg:grid-cols-5" : ""}`}
          >
            {presets
              .filter((preset) => preset.unit === group)
              .map((preset) => {
                const selected =
                  valid && bytes === preset.target * unitBytes[preset.unit];
                return (
                  <button
                    key={preset.label}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setSize(String(preset.target));
                      setUnit(preset.unit);
                    }}
                    className={`min-h-11 cursor-pointer rounded-lg border px-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CC2025] ${
                      selected
                        ? "border-[#E9292D] bg-[#FFF1F1] text-[#B91C1C]"
                        : "border-[#E4E4E7] bg-white text-[#18181B] hover:border-[#E9292D]"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
          </div>
        </fieldset>
      ))}

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)_minmax(76px,25%)] items-end gap-2.5">
        <label className="min-w-0 text-sm font-semibold">
          Custom size
          <input
            type="number"
            name="target"
            inputMode="decimal"
            required
            min={minTargetSizeBytes / unitBytes[unit]}
            max={maxTargetSizeBytes / unitBytes[unit]}
            step="any"
            value={size}
            onChange={(event) => setSize(event.currentTarget.value)}
            aria-invalid={!valid || undefined}
            aria-describedby={
              valid ? "compression-target-note" : "compression-target-error"
            }
            className="mt-1.5 block min-h-11 w-full rounded-lg border border-[#A1A1AA] px-3 text-base font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CC2025] aria-invalid:border-[#CC2025]"
          />
        </label>
        <div className="min-w-0">
          <label
            htmlFor="compression-selector-unit"
            className="text-sm font-semibold"
          >
            Unit
          </label>
          <select
            id="compression-selector-unit"
            name="unit"
            value={unit}
            onChange={(event) =>
              setUnit(event.currentTarget.value as TargetUnit)
            }
            className="mt-1.5 block min-h-11 w-full rounded-lg border border-[#A1A1AA] bg-white px-2 text-base font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CC2025]"
          >
            <option value="kb">KB</option>
            <option value="mb">MB</option>
          </select>
        </div>
      </div>

      {!valid && (
        <p
          id="compression-target-error"
          role="alert"
          className="mt-2 text-sm font-medium text-[#B91C1C]"
        >
          Enter a target between {formatDecimalBytes(minTargetSizeBytes)} and{" "}
          {formatDecimalBytes(maxTargetSizeBytes)}.
        </p>
      )}

      {/* A document navigation applies the workspace's own security headers. */}
      <button
        type="submit"
        disabled={!valid}
        className="mt-4 flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-[9px] bg-[#E9292D] px-3 py-2 text-[19px] leading-tight font-bold text-white hover:bg-[#CC2025] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CC2025] disabled:cursor-not-allowed disabled:bg-[#E4E4E7] disabled:text-[#52525B]"
      >
        {valid
          ? `Compress PDF to ${target} ${unit.toUpperCase()}`
          : "Compress PDF"}
        <ArrowRight className="size-[18px] shrink-0" aria-hidden="true" />
      </button>
      <p id="compression-target-note" className="mt-2 text-sm text-[#71717A]">
        Final file size depends on the original PDF.
      </p>
    </form>
  );
}
