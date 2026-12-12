"use client";

import * as React from "react";

export function OutputFormatSelector({
  value,
  options,
  onChange,
}: {
  value: string;
  options: readonly string[];
  onChange: (format: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor="output-format-select"
        className="block text-xs font-semibold text-[var(--color-heading)]"
      >
        Output Format
      </label>
      <select
        id="output-format-select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-11 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3 text-base font-medium uppercase text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none"
      >
        {options.map((fmt) => (
          <option key={fmt} value={fmt}>
            {fmt.toUpperCase()}
          </option>
        ))}
      </select>
    </div>
  );
}

export function DPISelector({
  value,
  onChange,
}: {
  value: number;
  onChange: (dpi: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor="dpi-select"
        className="block text-xs font-semibold text-[var(--color-heading)]"
      >
        Target DPI
      </label>
      <select
        id="dpi-select"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="min-h-11 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3 text-base text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none"
      >
        <option value={72}>72 DPI (Screen / Web)</option>
        <option value={150}>150 DPI (Standard)</option>
        <option value={200}>200 DPI (Forms / Portals)</option>
        <option value={300}>300 DPI (High Quality / Print)</option>
      </select>
    </div>
  );
}

export function MetadataRemovalToggle({
  checked,
  onChange,
  label = "Remove metadata (EXIF / document info)",
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] p-3">
      <span className="text-xs font-medium text-[var(--color-heading)]">
        {label}
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-[var(--color-primary)]"
      />
    </label>
  );
}

export function GrayscaleToggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] p-3">
      <span className="text-xs font-medium text-[var(--color-heading)]">
        Convert to grayscale
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-[var(--color-primary)]"
      />
    </label>
  );
}

export function OutputFilenameInput({
  value,
  onChange,
  placeholder,
  error,
}: {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  error?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor="output-filename-input"
        className="block text-xs font-semibold text-[var(--color-heading)]"
      >
        Name your file (optional)
      </label>
      <input
        id="output-filename-input"
        type="text"
        autoComplete="off"
        maxLength={150}
        value={value}
        placeholder={placeholder ?? "output"}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-11 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3 text-base text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none"
      />
      {error && (
        <p role="alert" className="text-xs font-medium text-[var(--color-error)]">
          {error}
        </p>
      )}
    </div>
  );
}
