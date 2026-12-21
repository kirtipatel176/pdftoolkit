"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, GripVertical, Upload } from "lucide-react";
import { formatDecimalBytes } from "@pdftoolkit/config";
import type { SupportedFormat, WorkspaceFile } from "@pdftoolkit/types";
import { getFileSelectionLabel } from "@/components/tools/pdf-tool-copy";
import { useHydrated } from "@/hooks/use-hydrated";
import { Button } from "@/components/ui/button";
import {
  FilePreviewPlaceholder,
  FileSizeIndicator,
  FileTypeIndicator,
  RemoveFileButton,
} from "@/components/workspace/file-indicators";

interface FilePickerProps {
  accept: string;
  multiple?: boolean;
  onSelect: (files: FileList) => void;
  label?: string;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

export function FilePicker({
  accept,
  multiple = false,
  onSelect,
  label = "Select Files",
  inputRef: externalRef,
}: FilePickerProps) {
  const internalRef = React.useRef<HTMLInputElement>(null);
  const ref = externalRef ?? internalRef;

  return (
    <>
      <input
        ref={ref}
        type="file"
        accept={accept}
        multiple={multiple}
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onSelect(e.target.files);
            e.target.value = "";
          }
        }}
      />
      <Button
        variant="primary"
        onClick={() => ref.current?.click()}
        className="min-h-[52px] w-full bg-[var(--color-action)] px-5 text-base sm:w-auto"
      >
        <Upload className="h-4 w-4" aria-hidden="true" />
        <span>{label}</span>
      </Button>
    </>
  );
}

interface FileDropzoneProps {
  allowedFormats: readonly SupportedFormat[];
  maxFileSizeBytes: number;
  maxFiles?: number;
  limitsText?: string;
  selectionHint?: string;
  multiple?: boolean;
  onFilesSelected: (files: FileList) => void;
  hasFiles: boolean;
}

export function FileDropzone({
  allowedFormats,
  maxFileSizeBytes,
  maxFiles,
  limitsText,
  selectionHint,
  multiple = false,
  onFilesSelected,
  hasFiles,
}: FileDropzoneProps) {
  const [dragging, setDragging] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const ready = useHydrated();
  if (!ready)
    return (
      <div
        role="status"
        className="grid min-h-44 place-items-center rounded-lg border border-dashed border-[var(--color-border)] text-sm"
      >
        Preparing file selection…
      </div>
    );
  const acceptAttr = allowedFormats
    .flatMap((format) =>
      format === "jpg" ? [".jpg", ".jpeg"] : [`.${format}`],
    )
    .join(",");
  const formatLabel = allowedFormats.map((f) => f.toUpperCase()).join(" / ");

  return (
    <div
      onDragEnter={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "copy";
        if (!dragging) setDragging(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setDragging(false);
        }
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
          onFilesSelected(e.dataTransfer.files);
        }
      }}
      className={`rounded-[var(--radius-card)] border-2 border-dashed transition-colors ${
        hasFiles ? "p-3" : "p-4 sm:p-7"
      } ${
        dragging
          ? "border-[var(--color-primary)] bg-[var(--color-primary-light)]"
          : "border-[var(--color-border)] bg-[var(--color-surface)]"
      }`}
    >
      {!hasFiles ? (
        <div className="flex flex-col items-center text-center">
          <span className="mb-3 flex size-11 justify-center rounded-lg bg-[var(--color-primary-light)] text-[var(--color-primary-hover)]">
            <Upload className="m-auto size-5" aria-hidden="true" />
          </span>
          <FilePicker
            accept={acceptAttr}
            multiple={multiple}
            onSelect={onFilesSelected}
            label={getFileSelectionLabel(allowedFormats, multiple)}
            inputRef={inputRef}
          />
          {selectionHint && (
            <p className="mt-2.5 text-sm font-medium">{selectionHint}</p>
          )}
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-body)]">
            {limitsText ??
              `${formatLabel} · ${formatDecimalBytes(maxFileSizeBytes)} per file${multiple && maxFiles ? ` · Up to ${maxFiles} files` : ""}`}
          </p>
          <p className="mt-1 hidden text-xs text-[var(--color-muted)] pointer-fine:block">
            You can also drag files here.
          </p>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[var(--color-body)]">
            {limitsText ?? `${formatDecimalBytes(maxFileSizeBytes)} per file`}
          </p>
          <FilePicker
            accept={acceptAttr}
            multiple={multiple}
            onSelect={onFilesSelected}
            label={multiple ? "Add more files" : "Select another file"}
            inputRef={inputRef}
          />
        </div>
      )}
    </div>
  );
}

export function FileCard({
  file,
  onRemove,
  reorderControls,
  dragProps,
  listIndex,
  className = "",
}: {
  file: WorkspaceFile;
  onRemove: () => void;
  reorderControls?: React.ReactNode;
  dragProps?: React.LiHTMLAttributes<HTMLLIElement>;
  listIndex?: number;
  className?: string;
}) {
  return (
    <li
      {...dragProps}
      data-file-index={listIndex}
      className={`flex min-w-0 items-center gap-1 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5 sm:gap-2 sm:p-2.5 ${className}`}
    >
      <FilePreviewPlaceholder extension={file.extension} />
      <div className="min-w-0 flex-1">
        <p
          title={file.name}
          className="truncate text-sm font-medium text-[var(--color-heading)]"
        >
          {file.name}
        </p>
        <div className="flex flex-wrap items-center gap-x-1.5">
          <FileTypeIndicator extension={file.extension} />
          <FileSizeIndicator bytes={file.sizeBytes} />
          {!file.basicCheckPassed && file.basicCheckError && (
            <span className="break-words text-xs font-medium text-[var(--color-error)]">
              {file.basicCheckError}
            </span>
          )}
        </div>
      </div>
      {reorderControls}
      <RemoveFileButton fileName={file.name} onRemove={onRemove} />
    </li>
  );
}

export function FileList({
  files,
  onRemove,
}: {
  files: readonly WorkspaceFile[];
  onRemove: (id: string) => void;
}) {
  if (files.length === 0) return null;
  return (
    <ul aria-label="Selected files" className="space-y-2.5">
      {files.map((file) => (
        <FileCard
          key={file.id}
          file={file}
          onRemove={() => onRemove(file.id)}
        />
      ))}
    </ul>
  );
}

export function ReorderableFileList({
  files,
  onRemove,
  onReorder,
}: {
  files: readonly WorkspaceFile[];
  onRemove: (id: string) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
}) {
  const [dragIndex, setDragIndex] = React.useState<number | null>(null);
  const [overIndex, setOverIndex] = React.useState<number | null>(null);

  const [announcement, setAnnouncement] = React.useState("");
  const touchDrag = React.useRef<{ index: number; pointerId: number } | null>(
    null,
  );
  const controlClass =
    "inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-[var(--color-heading)] hover:bg-[var(--color-background)] disabled:opacity-25";

  function move(from: number, to: number) {
    if (from === to || !files[from] || !files[to]) return;
    onReorder(from, to);
    setAnnouncement(
      `${files[from].name} moved to position ${to + 1} of ${files.length}.`,
    );
  }

  function rowAtPointer(event: React.PointerEvent) {
    const row = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest("[data-file-index]");
    return row?.parentElement?.getAttribute("aria-label") ===
      "Reorderable file list"
      ? Number(row.getAttribute("data-file-index"))
      : null;
  }

  function stopDrag() {
    touchDrag.current = null;
    setDragIndex(null);
    setOverIndex(null);
  }

  if (files.length === 0) return null;

  return (
    <>
      <p className="sr-only" role="status">
        {announcement}
      </p>
      <ul aria-label="Reorderable file list" className="space-y-2.5">
        {files.map((file, index) => (
          <FileCard
            key={file.id}
            file={file}
            listIndex={index}
            onRemove={() => onRemove(file.id)}
            className={
              dragIndex === index
                ? "opacity-50"
                : overIndex === index &&
                    dragIndex !== null &&
                    dragIndex !== index
                  ? "border-[var(--color-primary)] ring-2 ring-[var(--color-primary)]/30"
                  : ""
            }
            dragProps={{
              draggable: true,
              onDragStart: (e) => {
                e.dataTransfer.effectAllowed = "move";
                e.dataTransfer.setData("text/plain", String(index));
                setDragIndex(index);
              },
              onDragOver: (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
                if (overIndex !== index) setOverIndex(index);
              },
              onDragLeave: (e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                  setOverIndex((prev) => (prev === index ? null : prev));
                }
              },
              onDrop: (e) => {
                e.preventDefault();
                if (dragIndex !== null) move(dragIndex, index);
                stopDrag();
              },
              onDragEnd: () => {
                setDragIndex(null);
                setOverIndex(null);
              },
            }}
            reorderControls={
              <div className="flex shrink-0 items-center">
                <span
                  aria-hidden="true"
                  className="flex size-11 touch-none select-none items-center justify-center text-[var(--color-muted)] pointer-fine:size-6 pointer-fine:cursor-grab"
                  onPointerDown={(event) => {
                    if (event.pointerType === "mouse" || !event.isPrimary)
                      return;
                    event.currentTarget.setPointerCapture(event.pointerId);
                    touchDrag.current = { index, pointerId: event.pointerId };
                    setDragIndex(index);
                  }}
                  onPointerMove={(event) => {
                    if (touchDrag.current?.pointerId === event.pointerId) {
                      setOverIndex(rowAtPointer(event));
                    }
                  }}
                  onPointerUp={(event) => {
                    const drag = touchDrag.current;
                    if (drag?.pointerId !== event.pointerId) return;
                    const target = rowAtPointer(event);
                    if (target !== null) move(drag.index, target);
                    stopDrag();
                  }}
                  onPointerCancel={stopDrag}
                  onLostPointerCapture={stopDrag}
                >
                  <GripVertical className="size-4" />
                </span>
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => move(index, index - 1)}
                  aria-label={`Move ${file.name} up`}
                  className={controlClass}
                >
                  <ArrowUp className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={index === files.length - 1}
                  onClick={() => move(index, index + 1)}
                  aria-label={`Move ${file.name} down`}
                  className={controlClass}
                >
                  <ArrowDown className="size-4" aria-hidden="true" />
                </button>
              </div>
            }
          />
        ))}
      </ul>
    </>
  );
}
