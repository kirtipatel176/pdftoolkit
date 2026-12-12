"use client";

import * as React from "react";
import {
  AlertTriangle,
  FileText,
  Image as ImageIcon,
  Plus,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { formatDecimalBytes } from "@pdftoolkit/config";

export function FileSizeIndicator({ bytes }: { bytes: number }) {
  return (
    <span className="text-xs font-medium text-[var(--color-muted)] tabular-nums">
      {formatDecimalBytes(bytes)}
    </span>
  );
}

export function FileTypeIndicator({ extension }: { extension: string }) {
  return (
    <span className="inline-flex items-center rounded border border-[var(--color-border)] bg-[var(--color-background)] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--color-heading)]">
      {extension || "FILE"}
    </span>
  );
}

export function FilePreviewPlaceholder({
  extension,
}: {
  extension: string;
}) {
  const isPdf = extension.toLowerCase() === "pdf";
  return (
    <div
      aria-hidden="true"
      className={`flex h-8 w-8 shrink-0 sm:h-10 sm:w-10 items-center justify-center rounded-[var(--radius-button)] ${
        isPdf
          ? "bg-[var(--color-primary-light)] text-[var(--color-primary)]"
          : "bg-[#EFF6FF] text-[#2563EB]"
      }`}
    >
      {isPdf ? (
        <FileText className="h-5 w-5" />
      ) : (
        <ImageIcon className="h-5 w-5" />
      )}
    </div>
  );
}

export function RemoveFileButton({
  fileName,
  onRemove,
}: {
  fileName: string;
  onRemove: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onRemove}
      aria-label={`Remove ${fileName}`}
      className="inline-flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-button)] text-[var(--color-muted)] hover:bg-[#FEF3F2] hover:text-[var(--color-error)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] cursor-pointer"
    >
      <Trash2 className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}

export function AddMoreFiles({
  disabled,
  onClick,
}: {
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-[var(--radius-button)] border border-dashed border-[var(--color-input-border)] bg-[var(--color-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--color-heading)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] cursor-pointer"
    >
      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Add More Files</span>
    </button>
  );
}

export function EmptyFileState({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-6 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-primary-light)] text-[var(--color-primary)]">
        <UploadCloud className="h-6 w-6" aria-hidden="true" />
      </span>
      <p className="mt-3 text-sm font-semibold text-[var(--color-heading)]">
        {title}
      </p>
      <p className="mt-1 max-w-sm text-xs text-[var(--color-muted)]">
        {subtitle}
      </p>
    </div>
  );
}

export function FileLimitWarning({
  message,
  detail,
}: {
  message: string;
  detail?: string;
}) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-[var(--radius-button)] border border-[var(--color-warning)]/30 bg-[#FFFBEB] p-3 text-xs text-[var(--color-warning)]"
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div>
        <p className="font-semibold">{message}</p>
        {detail && <p className="mt-0.5 text-[var(--color-body)]">{detail}</p>}
      </div>
    </div>
  );
}
