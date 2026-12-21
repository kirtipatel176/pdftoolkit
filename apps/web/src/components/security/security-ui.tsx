"use client";

import * as React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import type { SecurityLifecycleState } from "@pdftoolkit/types";

export class SecurityErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="rounded-[var(--radius-card)] border border-[var(--color-error)]/30 bg-[#FEF3F2] p-4 text-xs text-[var(--color-error)]"
        >
          A security component encountered an unexpected error. Please reload
          the workspace.
        </div>
      );
    }
    return this.props.children;
  }
}

export function FileValidationProgress({
  state,
}: {
  state: SecurityLifecycleState;
}) {
  if (
    state !== "BASIC_VALIDATION" &&
    state !== "STRUCTURAL_VALIDATION" &&
    state !== "ENCRYPTION_CHECK" &&
    state !== "ACTIVE_CONTENT_INSPECTION" &&
    state !== "RESOURCE_VALIDATION"
  ) {
    return null;
  }

  const labels: Record<string, string> = {
    BASIC_VALIDATION: "Checking file size and format...",
    STRUCTURAL_VALIDATION: "Inspecting binary signature and structure...",
    ENCRYPTION_CHECK: "Checking encryption status...",
    ACTIVE_CONTENT_INSPECTION: "Inspecting active content...",
    RESOURCE_VALIDATION: "Checking resource and page limits...",
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center gap-2.5 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-xs text-[var(--color-heading)]"
    >
      <Loader2
        className="h-4 w-4 animate-spin text-[var(--color-primary)]"
        aria-hidden="true"
      />
      <span>{labels[state] ?? "Validating file..."}</span>
    </div>
  );
}

export function SecurityInspectionPanel({
  securityState,
  warnings,
}: {
  securityState: SecurityLifecycleState;
  warnings: readonly string[];
}) {
  if (securityState === "IDLE") return null;

  const isValidated = securityState === "VALIDATED";
  const isRejected = securityState === "REJECTED";

  return (
    <div
      role="status"
      className={`rounded-[var(--radius-card)] border p-3.5 text-xs ${
        isValidated
          ? "border-[var(--color-success)]/30 bg-[#F0FDF4]"
          : isRejected
            ? "border-[var(--color-error)]/30 bg-[#FEF3F2]"
            : "border-[var(--color-border)] bg-[var(--color-surface)]"
      }`}
    >
      <div className="flex items-center gap-2 font-semibold text-[var(--color-heading)]">
        {isValidated ? (
          <CheckCircle2
            className="h-4 w-4 text-[var(--color-success)]"
            aria-hidden="true"
          />
        ) : isRejected ? (
          <ShieldAlert
            className="h-4 w-4 text-[var(--color-error)]"
            aria-hidden="true"
          />
        ) : (
          <ShieldCheck
            className="h-4 w-4 text-[var(--color-muted)]"
            aria-hidden="true"
          />
        )}
        <span>
          {isValidated
            ? "Ready to process"
            : isRejected
              ? "Rejected"
              : securityState.replace(/_/g, " ")}
        </span>
      </div>

      {warnings.length > 0 && (
        <ul className="mt-2 space-y-1 text-[var(--color-warning)]">
          {warnings.map((w) => (
            <li key={w} className="flex items-start gap-1.5">
              <AlertTriangle
                className="mt-0.5 h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>{w}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function DigitalSignatureWarning({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-[var(--radius-button)] border border-[var(--color-warning)]/30 bg-[#FFFBEB] p-3 text-xs text-[var(--color-body)]"
    >
      <AlertTriangle
        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-warning)]"
        aria-hidden="true"
      />
      <span>
        <strong>Digital Signature Detected:</strong> Compressing, merging, or
        modifying this PDF may invalidate existing digital signatures.
      </span>
    </div>
  );
}

export function CleanupStatus({ cleaned }: { cleaned: boolean }) {
  if (!cleaned) return null;
  return (
    <div
      role="status"
      className="flex items-center gap-2 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-xs text-[var(--color-muted)]"
    >
      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Temporary file references and object URLs have been released.</span>
    </div>
  );
}
