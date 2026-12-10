"use client";

import * as React from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { SECURITY_LIMITS } from "@pdftoolkit/config";
import { Button } from "@/components/ui/button";

interface PDFPasswordDialogProps {
  open: boolean;
  filename?: string;
  attemptsUsed: number;
  errorMessage: string | null;
  isVerifying?: boolean;
  onSubmit: (password: string) => void | Promise<unknown>;
  onCancel: () => void;
}

export function PDFPasswordDialog({
  open,
  filename,
  attemptsUsed,
  errorMessage,
  isVerifying = false,
  onSubmit,
  onCancel,
}: PDFPasswordDialogProps) {
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);

  if (!open) return null;

  const maxAttempts = SECURITY_LIMITS.maxPasswordAttemptsPerDocument;
  const remaining = Math.max(0, maxAttempts - attemptsUsed);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-password-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
    >
      <div className="w-full max-w-md rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-lg">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary-light)] text-[var(--color-primary)]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2
              id="pdf-password-title"
              className="text-base font-bold text-[var(--color-heading)]"
            >
              Password Required
            </h2>
            <p className="truncate text-xs text-[var(--color-muted)]">
              {filename
                ? `Enter password to unlock "${filename}".`
                : "Enter the document password to unlock processing."}
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const val = password;
            setPassword("");
            void onSubmit(val);
          }}
          className="mt-4 space-y-4"
        >
          <div>
            <label
              htmlFor="pdf-password-input"
              className="block text-xs font-semibold text-[var(--color-heading)]"
            >
              Document Password
            </label>
            <div className="relative mt-1.5 flex items-center">
              <input
                id="pdf-password-input"
                type={showPassword ? "text" : "password"}
                autoComplete="off"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={remaining === 0}
                className="h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-[var(--color-surface)] pl-3 pr-10 text-sm text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 p-1 text-[var(--color-muted)] hover:text-[var(--color-heading)] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-[var(--color-muted)]">
            <span>
              Attempts remaining: {remaining} of {maxAttempts}
            </span>
            <span>Passwords are never stored or logged.</span>
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="rounded-[var(--radius-button)] bg-[#FEF3F2] p-2.5 text-xs font-medium text-[var(--color-error)]"
            >
              {errorMessage}
            </p>
          )}

          <div className="flex items-center justify-end gap-2">
            <Button
              variant="secondary"
              onClick={() => {
                setPassword("");
                onCancel();
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={remaining === 0 || isVerifying}
            >
              {isVerifying ? "Verifying..." : "Unlock Document"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
