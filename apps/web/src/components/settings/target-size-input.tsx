"use client";

import * as React from "react";
import { COMPRESSION_LIMITS, DECIMAL_KB, DECIMAL_MB } from "@pdftoolkit/config";
import type { SizeUnit } from "@pdftoolkit/types";

interface TargetSizeInputProps {
  minBytes?: number;
  value?: number;
  unit: SizeUnit;
  onValueChange: (val: number | undefined) => void;
  onUnitChange: (unit: SizeUnit) => void;
  error?: string;
}

export function TargetSizeInput({
  minBytes = COMPRESSION_LIMITS.minTargetSizeBytes,
  value,
  unit,
  onValueChange,
  onUnitChange,
  error,
}: TargetSizeInputProps) {
  const bytesPerUnit = unit === "MB" ? DECIMAL_MB : DECIMAL_KB;
  return (
    <div className="space-y-1.5">
      <label
        htmlFor="target-size-input"
        className="block text-xs font-semibold text-[var(--color-heading)]"
      >
        Target Output Size
      </label>
      <div className="flex items-center gap-2">
        <input
          id="target-size-input"
          type="number"
          min={minBytes / bytesPerUnit}
          max={COMPRESSION_LIMITS.maxTargetSizeBytes / bytesPerUnit}
          step="any"
          value={value ?? ""}
          placeholder={unit === "KB" ? "e.g. 200" : "e.g. 1"}
          onChange={(e) => {
            const raw = e.target.value;
            onValueChange(raw === "" ? undefined : Number(raw));
          }}
          className="h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
        />
        <select
          aria-label="Target size unit"
          value={unit}
          onChange={(e) => onUnitChange(e.target.value as SizeUnit)}
          className="h-10 rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3 text-sm font-medium text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none"
        >
          <option value="KB">KB</option>
          <option value="MB">MB</option>
        </select>
      </div>
      {error ? (
        <p
          role="alert"
          className="text-xs font-medium text-[var(--color-error)]"
        >
          {error}
        </p>
      ) : (
        <p className="text-[11px] text-[var(--color-muted)]">
          Best-effort target (decimal units). Exact size cannot be guaranteed
          for all files without quality loss.
        </p>
      )}
    </div>
  );
}
