"use client";

import * as React from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

const PAGE_SIZE = 12;

export function PDFZoomController({
  zoom,
  onZoomChange,
}: {
  zoom: number;
  onZoomChange: (z: number) => void;
}) {
  return (
    <div className="inline-flex items-center gap-1 rounded-[var(--radius-button)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-xs">
      <button
        type="button"
        aria-label="Zoom out thumbnails"
        disabled={zoom <= 0.75}
        onClick={() => onZoomChange(Math.max(0.75, zoom - 0.25))}
        className="p-1 text-[var(--color-muted)] hover:text-[var(--color-heading)] disabled:opacity-40 cursor-pointer"
      >
        <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <span className="min-w-[40px] text-center font-medium tabular-nums text-[var(--color-heading)]">
        {Math.round(zoom * 100)}%
      </span>
      <button
        type="button"
        aria-label="Zoom in thumbnails"
        disabled={zoom >= 1.5}
        onClick={() => onZoomChange(Math.min(1.5, zoom + 0.25))}
        className="p-1 text-[var(--color-muted)] hover:text-[var(--color-heading)] disabled:opacity-40 cursor-pointer"
      >
        <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

export function PDFPreviewPagination({
  currentBatch,
  totalBatches,
  onBatchChange,
}: {
  currentBatch: number;
  totalBatches: number;
  onBatchChange: (b: number) => void;
}) {
  if (totalBatches <= 1) return null;
  return (
    <div className="inline-flex items-center gap-2 text-xs">
      <button
        type="button"
        disabled={currentBatch === 0}
        onClick={() => onBatchChange(currentBatch - 1)}
        aria-label="Previous thumbnail page"
        className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--color-border)] bg-[var(--color-surface)] disabled:opacity-40 cursor-pointer"
      >
        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <span className="text-[var(--color-muted)]">
        {currentBatch + 1} / {totalBatches}
      </span>
      <button
        type="button"
        disabled={currentBatch >= totalBatches - 1}
        onClick={() => onBatchChange(currentBatch + 1)}
        aria-label="Next thumbnail page"
        className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--color-border)] bg-[var(--color-surface)] disabled:opacity-40 cursor-pointer"
      >
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

export function PDFPageRangeInput({
  id,
  value,
  onChange,
  placeholder = "e.g. 1-3, 5",
  totalPages,
  error,
  helperText,
}: {
  id?: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  totalPages?: number;
  error?: string | null;
  helperText?: string;
}) {
  const generatedId = React.useId();
  const inputId = id ?? `pdf-page-range-${generatedId}`;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;
  const hasError = Boolean(error);
  const describedBy = hasError
    ? errorId
    : helperText || (totalPages && totalPages > 0)
    ? hintId
    : undefined;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold text-[var(--color-heading)]"
        >
          Custom Page Range
        </label>
        {typeof totalPages === "number" && totalPages > 0 && (
          <span className="text-[11px] font-medium text-[var(--color-muted)]">
            {totalPages === 1 ? "1 page total" : `Pages 1–${totalPages}`}
          </span>
        )}
      </div>
      <input
        id={inputId}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-invalid={hasError}
        aria-describedby={describedBy}
        className={`h-10 w-full rounded-[var(--radius-button)] border bg-[var(--color-surface)] px-3 text-sm text-[var(--color-heading)] focus:outline-none transition-colors ${
          hasError
            ? "border-[var(--color-error)] bg-[var(--color-error-bg)]/30 focus:border-[var(--color-error)] focus:ring-2 focus:ring-[var(--color-error)]/15"
            : "border-[var(--color-input-border)] focus:border-[var(--color-primary)]"
        }`}
      />
      {hasError ? (
        <p
          id={errorId}
          role="alert"
          className="text-xs font-medium text-[var(--color-error)]"
        >
          {error}
        </p>
      ) : (
        (helperText || (totalPages && totalPages > 0)) && (
          <p id={hintId} className="text-[11px] text-[var(--color-muted)]">
            {helperText ??
              (totalPages === 1
                ? "This PDF has 1 page. Enter 1 or choose Extract Every Page."
                : `Enter single pages or ranges within 1–${totalPages ?? 1} (e.g. 1-${Math.min(2, totalPages ?? 1)}).`)}
          </p>
        )
      )}
    </div>
  );
}

export function PDFPageThumbnail({
  pageNumber,
  dataUrl,
  selected,
  rotationDeg = 0,
  onToggle,
}: {
  pageNumber: number;
  dataUrl?: string;
  selected: boolean;
  rotationDeg?: number;
  onToggle?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={selected}
      className={`group relative flex flex-col items-center rounded-[var(--radius-card)] border p-2 transition-colors cursor-pointer ${
        selected
          ? "border-[var(--color-primary)] bg-[var(--color-primary-light)]"
          : "border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-primary)]/50"
      }`}
    >
      <div className="relative flex h-28 w-full items-center justify-center overflow-hidden rounded bg-[var(--color-background)]">
        {dataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={dataUrl}
            alt={`Page ${pageNumber}`}
            className="max-h-full max-w-full object-contain transition-transform"
            style={{ transform: `rotate(${rotationDeg}deg)` }}
          />
        ) : (
          <span className="text-xs font-medium text-[var(--color-muted)]">
            Page {pageNumber}
          </span>
        )}
        {selected && (
          <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--color-primary)] text-white">
            <Check className="h-3 w-3" aria-hidden="true" />
          </span>
        )}
      </div>
      <span className="mt-1.5 text-[11px] font-medium text-[var(--color-heading)]">
        Page {pageNumber}
      </span>
    </button>
  );
}

export function PDFDocumentPreview({
  pdfBytes,
  totalPages,
  selectedPages,
  onTogglePage,
  onSelectAll,
  onClearSelection,
}: {
  pdfBytes: Uint8Array | null;
  totalPages: number;
  selectedPages: number[];
  onTogglePage?: (page: number) => void;
  onSelectAll?: () => void;
  onClearSelection?: () => void;
}) {
  const [batch, setBatch] = React.useState(0);
  const [zoom, setZoom] = React.useState(1);
  const [thumbnails, setThumbnails] = React.useState<Record<number, string>>({});

  const totalBatches = Math.max(1, Math.ceil(totalPages / PAGE_SIZE));
  const startPage = batch * PAGE_SIZE + 1;
  const endPage = Math.min(totalPages, startPage + PAGE_SIZE - 1);

  React.useEffect(() => {
    if (!pdfBytes || totalPages === 0) return;
    let cancelled = false;

    async function renderVisibleBatch() {
      try {
        const { PDFRenderingEngine } = await import("@pdftoolkit/pdf-engine");
        for (let p = startPage; p <= endPage; p++) {
          if (cancelled) break;
          const url = await PDFRenderingEngine.renderThumbnailDataUrl(
            pdfBytes!,
            p,
            0.3 * zoom
          );
          if (url && !cancelled) {
            setThumbnails((prev) => ({ ...prev, [p]: url }));
          }
        }
      } catch {
        // Fallback to numbered placeholders if thumbnail rendering fails
      }
    }

    void renderVisibleBatch();
    return () => {
      cancelled = true;
    };
  }, [pdfBytes, totalPages, startPage, endPage, zoom]);

  if (totalPages === 0) return null;

  const visiblePages = Array.from(
    { length: endPage - startPage + 1 },
    (_, i) => startPage + i
  );
  const selectedSet = new Set(selectedPages);

  return (
    <div className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-[var(--color-heading)]">
            Pages ({totalPages})
          </span>
          {onSelectAll && (
            <button
              type="button"
              onClick={onSelectAll}
              className="font-medium text-[var(--color-primary)] hover:underline cursor-pointer"
            >
              Select all
            </button>
          )}
          {onClearSelection && selectedPages.length > 0 && (
            <button
              type="button"
              onClick={onClearSelection}
              className="font-medium text-[var(--color-muted)] hover:text-[var(--color-heading)] cursor-pointer"
            >
              Clear ({selectedPages.length})
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <PDFZoomController zoom={zoom} onZoomChange={setZoom} />
          <PDFPreviewPagination
            currentBatch={batch}
            totalBatches={totalBatches}
            onBatchChange={setBatch}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
        {visiblePages.map((p) => (
          <PDFPageThumbnail
            key={p}
            pageNumber={p}
            dataUrl={thumbnails[p]}
            selected={selectedSet.has(p)}
            onToggle={() => onTogglePage?.(p)}
          />
        ))}
      </div>
    </div>
  );
}
