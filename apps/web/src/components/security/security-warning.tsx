"use client";

import * as React from "react";
import { AlertCircle, ShieldAlert } from "lucide-react";
import type { ProcessingErrorInfo } from "@pdftoolkit/types";

export function SecurityWarning({ error }: { error: ProcessingErrorInfo }) {
  const isSecurityCode =
    error.code === "UNSAFE_DOCUMENT" ||
    error.code === "UNSUPPORTED_ENCRYPTION" ||
    error.code === "CORRUPTED_PDF" ||
    error.code === "PASSWORD_PROTECTED_PDF" ||
    error.code === "INCORRECT_PASSWORD";

  const Icon = isSecurityCode ? ShieldAlert : AlertCircle;

  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-[var(--radius-card)] border border-[var(--color-error)]/30 bg-[#FEF3F2] p-4"
    >
      <Icon
        className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-error)]"
        aria-hidden="true"
      />
      <div className="text-sm">
        <p className="font-semibold text-[var(--color-heading)]">
          {error.title}
        </p>
        <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-body)]">
          {error.message}
        </p>
        <p className="mt-1.5 text-[11px] font-medium text-[var(--color-muted)]">
          Code: {error.code}
        </p>
      </div>
    </div>
  );
}
