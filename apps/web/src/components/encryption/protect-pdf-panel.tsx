"use client";

import * as React from "react";
import { Eye, EyeOff, Info, KeyRound, Shield } from "lucide-react";
import { PROTECT_PDF_PASSWORD_POLICY } from "@pdftoolkit/config";
import {
  PDFPasswordManager,
  type QpdfEncryptPermissions,
} from "@pdftoolkit/pdf-engine";
import { Button } from "@/components/ui/button";

export interface ProtectPdfFormState {
  userPassword: string;
  confirmPassword: string;
  existingPassword: string;
  permissions: Required<QpdfEncryptPermissions>;
}

export const DEFAULT_PROTECT_PDF_STATE: ProtectPdfFormState = {
  userPassword: "",
  confirmPassword: "",
  existingPassword: "",
  permissions: {
    print: "full",
    extract: true,
    modify: "none",
    annotate: false,
    form: false,
    assemble: false,
  },
};

interface ProtectPdfPanelProps {
  value: ProtectPdfFormState;
  onChange: (next: ProtectPdfFormState) => void;
  isAlreadyEncrypted: boolean;
}

export function ProtectPdfPanel({
  value,
  onChange,
  isAlreadyEncrypted,
}: ProtectPdfPanelProps) {
  const [showPw, setShowPw] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);

  const utf8Bytes = PDFPasswordManager.getUtf8ByteLength(value.userPassword);
  const length = [...value.userPassword].length;
  const unique = new Set(value.userPassword).size;
  const strength = !length
    ? 0
    : length < 8 || unique < 5
      ? 1
      : length < 12 || unique < 8
        ? 2
        : length < 16
          ? 3
          : 4;
  const validation =
    value.userPassword.length > 0 || value.confirmPassword.length > 0
      ? PDFPasswordManager.validateNewPassword(
          value.userPassword,
          value.confirmPassword,
        )
      : null;

  const handleGenerate = () => {
    const generated = PDFPasswordManager.generateSecurePassword(16);
    setShowPw(true);
    setShowConfirm(true);
    onChange({
      ...value,
      userPassword: generated,
      confirmPassword: generated,
    });
  };

  return (
    <div className="space-y-4 text-xs">
      <div className="rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] p-3 flex items-start gap-2">
        <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />
        <div className="space-y-0.5">
          <p className="font-semibold text-[var(--color-heading)]">
            AES-256 Encryption (PDF 2.0 / R6)
          </p>
          <p className="text-[11px] text-[var(--color-muted)]">
            Passwords stay in short-lived browser memory only and are never
            stored, logged, or sent over the network.
          </p>
        </div>
      </div>

      {isAlreadyEncrypted && (
        <div className="space-y-1.5">
          <label
            htmlFor="protect-existing-password"
            className="block font-semibold text-[var(--color-heading)]"
          >
            Current Document Password
          </label>
          <input
            id="protect-existing-password"
            type={showPw ? "text" : "password"}
            autoComplete="off"
            value={value.existingPassword}
            onChange={(e) =>
              onChange({ ...value, existingPassword: e.target.value })
            }
            placeholder="Enter current password to unlock first"
            className="h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none"
          />
        </div>
      )}

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="protect-new-password"
            className="font-semibold text-[var(--color-heading)]"
          >
            New Password ({PROTECT_PDF_PASSWORD_POLICY.minLength}–
            {PROTECT_PDF_PASSWORD_POLICY.maxLength} chars)
          </label>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleGenerate}
          >
            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Generate Strong Password</span>
          </Button>
        </div>
        <div className="relative flex items-center">
          <input
            id="protect-new-password"
            type={showPw ? "text" : "password"}
            autoComplete="new-password"
            value={value.userPassword}
            onChange={(e) =>
              onChange({ ...value, userPassword: e.target.value })
            }
            placeholder="At least 8 characters"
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
        <p>Use 12 or more characters for stronger protection.</p>
        {length > 0 && (
          <div aria-live="polite" className="flex items-center gap-2">
            <meter
              className="w-24"
              min={0}
              max={4}
              low={2}
              high={3}
              optimum={4}
              value={strength}
              aria-label="Estimated password strength"
            />
            <span>{["", "Weak", "Fair", "Good", "Strong"][strength]}</span>
          </div>
        )}
        <div className="flex justify-between text-[11px] text-[var(--color-muted)]">
          <span>
            Length: {length}/{PROTECT_PDF_PASSWORD_POLICY.maxLength} chars
          </span>
          <span>
            Encoded: {utf8Bytes}/{PROTECT_PDF_PASSWORD_POLICY.maxUtf8Bytes}{" "}
            bytes
          </span>
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="protect-confirm-password"
          className="block font-semibold text-[var(--color-heading)]"
        >
          Confirm Password
        </label>
        <div className="relative flex items-center">
          <input
            id="protect-confirm-password"
            type={showConfirm ? "text" : "password"}
            autoComplete="new-password"
            value={value.confirmPassword}
            onChange={(e) =>
              onChange({ ...value, confirmPassword: e.target.value })
            }
            placeholder="Re-enter password"
            className="h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-input-border)] bg-[var(--color-surface)] pl-3 pr-10 text-sm text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none"
          />
          <button
            type="button"
            aria-label={
              showConfirm ? "Hide confirm password" : "Show confirm password"
            }
            onClick={() => setShowConfirm((p) => !p)}
            className="absolute right-2.5 p-1 text-[var(--color-muted)] hover:text-[var(--color-heading)] cursor-pointer"
          >
            {showConfirm ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {validation && !validation.valid && (
        <p
          role="alert"
          className="rounded-[var(--radius-button)] bg-[#FEF3F2] p-2.5 text-xs font-medium text-[var(--color-error)]"
        >
          {validation.message}
        </p>
      )}

      <details className="rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] p-3 space-y-2.5">
        <summary className="cursor-pointer font-semibold text-[var(--color-heading)]">
          Document Permissions (Optional)
        </summary>
        <div className="mt-2.5 space-y-2.5">
          <div>
            <label
              htmlFor="protect-perm-print"
              className="block font-medium text-[var(--color-heading)] mb-1"
            >
              Printing
            </label>
            <select
              id="protect-perm-print"
              value={value.permissions.print}
              onChange={(e) =>
                onChange({
                  ...value,
                  permissions: {
                    ...value.permissions,
                    print: e.target.value as "full" | "low" | "none",
                  },
                })
              }
              className="h-9 w-full rounded border border-[var(--color-input-border)] bg-[var(--color-surface)] px-2 text-xs"
            >
              <option value="full">Allow High-Resolution Printing</option>
              <option value="low">Allow Low-Resolution Printing</option>
              <option value="none">Disallow Printing</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="protect-perm-modify"
              className="block font-medium text-[var(--color-heading)] mb-1"
            >
              Document Modifications
            </label>
            <select
              id="protect-perm-modify"
              value={value.permissions.modify}
              onChange={(e) =>
                onChange({
                  ...value,
                  permissions: {
                    ...value.permissions,
                    modify: e.target.value as
                      "none" | "assembly" | "form" | "annotate" | "all",
                  },
                })
              }
              className="h-9 w-full rounded border border-[var(--color-input-border)] bg-[var(--color-surface)] px-2 text-xs"
            >
              <option value="none">No Modifications Allowed</option>
              <option value="assembly">Page Assembly Only</option>
              <option value="form">Form Filling &amp; Signing</option>
              <option value="annotate">Annotations &amp; Forms</option>
              <option value="all">Allow All Modifications</option>
            </select>
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={value.permissions.extract}
              onChange={(e) =>
                onChange({
                  ...value,
                  permissions: {
                    ...value.permissions,
                    extract: e.target.checked,
                  },
                })
              }
              className="accent-[var(--color-primary)]"
            />
            <span>Allow copying text and graphics</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={value.permissions.annotate}
              onChange={(e) =>
                onChange({
                  ...value,
                  permissions: {
                    ...value.permissions,
                    annotate: e.target.checked,
                  },
                })
              }
              className="accent-[var(--color-primary)]"
            />
            <span>Allow commenting &amp; annotations</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={value.permissions.form}
              onChange={(e) =>
                onChange({
                  ...value,
                  permissions: {
                    ...value.permissions,
                    form: e.target.checked,
                  },
                })
              }
              className="accent-[var(--color-primary)]"
            />
            <span>Allow filling interactive forms</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={value.permissions.assemble}
              onChange={(e) =>
                onChange({
                  ...value,
                  permissions: {
                    ...value.permissions,
                    assemble: e.target.checked,
                  },
                })
              }
              className="accent-[var(--color-primary)]"
            />
            <span>Allow inserting, rotating, or deleting pages</span>
          </label>

          <p className="flex items-start gap-1.5 text-[11px] text-[var(--color-muted)] pt-1">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              PDF permission flags depend on PDF viewer enforcement and cannot
              prevent screenshots or screen capture.
            </span>
          </p>
        </div>
      </details>
    </div>
  );
}
