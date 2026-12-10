"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, GripVertical, Upload } from "lucide-react";
import { formatDecimalBytes } from "@pdftoolkit/config";
import type { SupportedFormat, WorkspaceFile } from "@pdftoolkit/types";
import { Button } from "@/components/ui/button";
import {
  EmptyFileState,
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
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onSelect(e.target.files);
            e.target.value = "";
          }
        }}
      />
      <Button variant="primary" onClick={() => ref.current?.click()}>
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
  multiple?: boolean;
  onFilesSelected: (files: FileList) => void;
  hasFiles: boolean;
}

export function FileDropzone({
  allowedFormats,
  maxFileSizeBytes,
  maxFiles,
  multiple = false,
  onFilesSelected,
  hasFiles,
}: FileDropzoneProps) {
  const [dragging, setDragging] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const acceptAttr = allowedFormats.map((f) => `.${f}`).join(",");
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
        hasFiles ? "p-4" : "p-6 sm:p-8"
      } ${
        dragging
          ? "border-[var(--color-primary)] bg-[var(--color-primary-light)]"
          : "border-[#F1B8B8] bg-[var(--color-surface)] hover:border-[var(--color-primary)]/70"
      }`}
    >
      {!hasFiles ? (
        <div className="flex flex-col items-center text-center">
          <EmptyFileState
            title={`Drag & drop ${formatLabel} ${multiple ? "files" : "file"} here`}
            subtitle="or click to browse from your device"
          />
          <FilePicker
            accept={acceptAttr}
            multiple={multiple}
            onSelect={onFilesSelected}
            label={multiple ? `Select ${formatLabel} Files` : `Select ${formatLabel} File`}
            inputRef={inputRef}
          />
          <p className="mt-3.5 text-xs text-[var(--color-muted)]">
            Supports {multiple ? "multiple files" : formatLabel} · Max file size:{" "}
            {formatDecimalBytes(maxFileSizeBytes)} each
            {multiple && maxFiles ? ` · Up to ${maxFiles} files` : ""}
          </p>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[var(--color-body)]">
            Drop more {formatLabel} files here or add from your device (Max{" "}
            {formatDecimalBytes(maxFileSizeBytes)} each).
          </p>
          <FilePicker
            accept={acceptAttr}
            multiple={multiple}
            onSelect={onFilesSelected}
            label="Add More Files"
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
  className = "",
}: {
  file: WorkspaceFile;
  onRemove: () => void;
  reorderControls?: React.ReactNode;
  dragProps?: React.LiHTMLAttributes<HTMLLIElement>;
  className?: string;
}) {
  return (
    <li
      {...dragProps}
      className={`flex items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 ${className}`}
    >
      <div className="flex min-w-0 items-center gap-3">
        {reorderControls}
        <FilePreviewPlaceholder extension={file.extension} />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-[var(--color-heading)]">
            {file.name}
          </p>
          <div className="mt-1 flex items-center gap-2">
            <FileTypeIndicator extension={file.extension} />
            <FileSizeIndicator bytes={file.sizeBytes} />
            {!file.basicCheckPassed && file.basicCheckError && (
              <span className="text-[11px] font-medium text-[var(--color-error)]">
                {file.basicCheckError}
              </span>
            )}
          </div>
        </div>
      </div>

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

  if (files.length === 0) return null;

  return (
    <ul aria-label="Reorderable file list" className="space-y-2.5">
      {files.map((file, index) => (
        <FileCard
          key={file.id}
          file={file}
          onRemove={() => onRemove(file.id)}
          className={
            dragIndex === index
              ? "opacity-50"
              : overIndex === index && dragIndex !== null && dragIndex !== index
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
              const raw = e.dataTransfer.getData("text/plain");
              const parsed = raw !== "" ? Number(raw) : NaN;
              const from = dragIndex ?? (Number.isInteger(parsed) ? parsed : null);
              if (from !== null && from !== index) {
                onReorder(from, index);
              }
              setDragIndex(null);
              setOverIndex(null);
            },
            onDragEnd: () => {
              setDragIndex(null);
              setOverIndex(null);
            },
          }}
          reorderControls={
            <div className="flex items-center gap-1">
              <GripVertical
                className="h-4 w-4 text-[var(--color-muted)] cursor-grab active:cursor-grabbing"
                aria-hidden="true"
              />
              <div className="flex flex-col">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => onReorder(index, index - 1)}
                  aria-label={`Move ${file.name} up`}
                  className="p-0.5 text-[var(--color-muted)] hover:text-[var(--color-heading)] disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp className="h-3 w-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={index === files.length - 1}
                  onClick={() => onReorder(index, index + 1)}
                  aria-label={`Move ${file.name} down`}
                  className="p-0.5 text-[var(--color-muted)] hover:text-[var(--color-heading)] disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            </div>
          }
        />
      ))}
    </ul>
  );
}
