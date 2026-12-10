"use client";

import * as React from "react";
import { Lock, Unlock } from "lucide-react";

interface DimensionInputProps {
  width?: number;
  height?: number;
  onWidthChange: (val: number | undefined) => void;
  onHeightChange: (val: number | undefined) => void;
  error?: string;
}

export function DimensionInput({
  width,
  height,
  onWidthChange,
  onHeightChange,
  error,
}: DimensionInputProps) {
  return (
    <div className="space-y-1.5">
      <span className="block text-xs font-semibold text-[var(--color-heading)]">
        Dimensions (px, max 8000)
      </span>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label htmlFor="dim-width" className="sr-only">
            Width in pixels
          </label>
          <input
            id="dim-width"
            type="number"
            min={1}
            max={8000}
            placeholder="Width"
            value={width ?? ""}
            onChange={(e) =>
              onWidthChange(
                e.target.value === "" ? undefined : Number(e.target.value)
              )
            }
            className="h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="dim-height" className="sr-only">
            Height in pixels
          </label>
          <input
            id="dim-height"
            type="number"
            min={1}
            max={8000}
            placeholder="Height"
            value={height ?? ""}
            onChange={(e) =>
              onHeightChange(
                e.target.value === "" ? undefined : Number(e.target.value)
              )
            }
            className="h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none"
          />
        </div>
      </div>
      {error && (
        <p role="alert" className="text-xs font-medium text-[var(--color-error)]">
          {error}
        </p>
      )}
    </div>
  );
}

export function AspectRatioToggle({
  locked,
  onToggle,
}: {
  locked: boolean;
  onToggle: (locked: boolean) => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={locked}
      onClick={() => onToggle(!locked)}
      className="inline-flex items-center gap-1.5 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-1.5 text-xs font-medium text-[var(--color-heading)] hover:bg-[var(--color-surface)] cursor-pointer"
    >
      {locked ? (
        <Lock className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
      ) : (
        <Unlock className="h-3.5 w-3.5 text-[var(--color-muted)]" aria-hidden="true" />
      )}
      <span>{locked ? "Aspect ratio locked" : "Aspect ratio unlocked"}</span>
    </button>
  );
}
