"use client";

import * as React from "react";
import { Eye, EyeOff, LockOpen, ShieldAlert } from "lucide-react";
import { SECURITY_LIMITS } from "@pdftoolkit/config";
import type { PDFEncryptionInfo } from "@pdftoolkit/types";

export interface UnlockPdfFormState {
  password: string;
  confirmAuthorized: boolean;
}

export const DEFAULT_UNLOCK_PDF_STATE: UnlockPdfFormState = {
  password: "",
  confirmAuthorized: false,
};

interface UnlockPdfPanelProps {
  value: UnlockPdfFormState;
  onChange: (next: UnlockPdfFormState) => void;
  encryptionInfo?: PDFEncryptionInfo;
  attemptsUsed: number;
}

export function UnlockPdfPanel({
  value,
  onChange,
  encryptionInfo,
  attemptsUsed,
}: UnlockPdfPanelProps) {
  const [showPw, setShowPw] = React.useState(false);
  const maxAttempts = SECURITY_LIMITS.maxPasswordAttemptsPerDocument;
  const remaining = Math.max(0, maxAttempts - attemptsUsed);

  if (encryptionInfo && !encryptionInfo.isEncrypted) {
    return (
      <div className="rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] p-3 text-xs flex items-start gap-2">
        <LockOpen className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]" />
        <div>
          <p className="font-semibold text-[var(--color-heading)]">
            This PDF is not encrypted
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--color-muted)]">
            No password protection was detected, so unlocking is unnecessary.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 text-xs">
      {encryptionInfo?.isEncrypted && (
        <div className="rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] p-3 flex items-start gap-2">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />
          <div>
            <p className="font-semibold text-[var(--color-heading)]">
              Detected Encryption: {encryptionInfo.algorithm ?? "Standard PDF"}
            </p>
            <p className="mt-0.5 text-[11px] text-[var(--color-muted)]">
              {encryptionInfo.requiresPassword
                ? "Enter your authorized PDF password to remove protection locally."
                : "This PDF opens without a password. Confirm permission to remove its restrictions."}
            </p>
          </div>
        </div>
      )}

      {encryptionInfo?.requiresPassword && (
        <div className="space-y-1.5">
          <label
            htmlFor="unlock-pdf-password"
            className="block font-semibold text-[var(--color-heading)]"
          >
            Document Password
          </label>
          <div className="relative flex items-center">
            <input
              id="unlock-pdf-password"
              type={showPw ? "text" : "password"}
              autoComplete="off"
              value={value.password}
              onChange={(e) => onChange({ ...value, password: e.target.value })}
              disabled={remaining === 0}
              placeholder="Enter authorized password"
              className="h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-[var(--color-surface)] pl-3 pr-10 text-sm text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none"
            />
            <button
              type="button"
              aria-label={showPw ? "Hide password" : "Show password"}
              onClick={() => setShowPw((p) => !p)}
              className="absolute right-2.5 p-1 text-[var(--color-muted)] hover:text-[var(--color-heading)] cursor-pointer"
            >
              {showPw ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          <p className="text-[11px] text-[var(--color-muted)]">
            Session attempts remaining: {remaining} of {maxAttempts}
          </p>
        </div>
      )}

      <label className="flex items-start gap-2 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 cursor-pointer">
        <input
          type="checkbox"
          checked={value.confirmAuthorized}
          onChange={(e) =>
            onChange({ ...value, confirmAuthorized: e.target.checked })
          }
          className="mt-0.5 accent-[var(--color-primary)]"
        />
        <span className="text-[11px] text-[var(--color-body)]">
          I confirm I am authorized to remove password protection from this PDF
          document.
        </span>
      </label>
    </div>
  );
}
