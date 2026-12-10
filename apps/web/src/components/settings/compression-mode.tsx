"use client";

import * as React from "react";
import type { CompressionMode } from "@pdftoolkit/types";

const MODE_OPTIONS: readonly {
  id: CompressionMode;
  label: string;
  hint: string;
}[] = [
  {
    id: "recommended",
    label: "Recommended",
    hint: "Balanced file size and visual clarity",
  },
  {
    id: "maximum-quality",
    label: "Maximum Quality",
    hint: "Minimal compression, highest fidelity",
  },
  {
    id: "maximum-compression",
    label: "Maximum Compression",
    hint: "Smallest output size",
  },
  {
    id: "custom-target-size",
    label: "Custom Target Size",
    hint: "Specify KB or MB target",
  },
  {
    id: "advanced-manual",
    label: "Advanced Manual",
    hint: "Fine-tune quality, DPI & metadata",
  },
];

interface CompressionModeSelectorProps {
  value: CompressionMode;
  onChange: (mode: CompressionMode) => void;
  allowedModes?: readonly CompressionMode[];
}

export function CompressionModeSelector({
  value,
  onChange,
  allowedModes,
}: CompressionModeSelectorProps) {
  const options = allowedModes
    ? MODE_OPTIONS.filter((o) => allowedModes.includes(o.id))
    : MODE_OPTIONS;

  return (
    <fieldset className="space-y-2">
      <legend className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
        Compression Mode
      </legend>
      <div className="grid grid-cols-1 gap-2">
        {options.map((opt) => {
          const active = value === opt.id;
          return (
            <label
              key={opt.id}
              className={`flex cursor-pointer items-start gap-3 rounded-[var(--radius-button)] border p-3 transition-colors ${
                active
                  ? "border-[var(--color-primary)] bg-[var(--color-primary-light)]"
                  : "border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-background)]"
              }`}
            >
              <input
                type="radio"
                name="compression-mode"
                value={opt.id}
                checked={active}
                onChange={() => onChange(opt.id)}
                className="mt-0.5 accent-[var(--color-primary)]"
              />
              <div>
                <p className="text-sm font-medium text-[var(--color-heading)]">
                  {opt.label}
                </p>
                <p className="text-xs text-[var(--color-muted)]">{opt.hint}</p>
              </div>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
