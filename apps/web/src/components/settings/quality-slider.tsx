"use client";

import * as React from "react";

interface QualitySliderProps {
  label?: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  error?: string;
}

export function QualitySlider({
  label = "Quality",
  value,
  onChange,
  min = 10,
  max = 100,
  error,
}: QualitySliderProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <label
          htmlFor="quality-slider"
          className="font-semibold text-[var(--color-heading)]"
        >
          {label}
        </label>
        <span className="font-semibold tabular-nums text-[var(--color-primary)]">
          {value}%
        </span>
      </div>
      <input
        id="quality-slider"
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[var(--color-primary)] cursor-pointer"
      />
      {error && (
        <p role="alert" className="text-xs font-medium text-[var(--color-error)]">
          {error}
        </p>
      )}
    </div>
  );
}
