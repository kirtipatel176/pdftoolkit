"use client";

import * as React from "react";
import {
  ArrowLeft,
  ArrowRight,
  Copy,
  Redo2,
  RotateCw,
  Trash2,
  Undo2,
} from "lucide-react";
import type { OrganizePageOp } from "@pdftoolkit/pdf-engine";
import { Button } from "@/components/ui/button";

interface OrganizePdfBoardProps {
  operations: OrganizePageOp[];
  totalPages: number;
  canUndo: boolean;
  canRedo: boolean;
  onChange: (nextOps: OrganizePageOp[]) => void;
  onUndo: () => void;
  onRedo: () => void;
  onReset: () => void;
}

export function OrganizePdfBoard({
  operations,
  canUndo,
  canRedo,
  onChange,
  onUndo,
  onRedo,
  onReset,
}: OrganizePdfBoardProps) {
  const [selectedIndices, setSelectedIndices] = React.useState<number[]>([]);
  const [draggedIdx, setDraggedIdx] = React.useState<number | null>(null);

  const toggleIndex = (idx: number) => {
    setSelectedIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const moveItem = (from: number, to: number) => {
    if (to < 0 || to >= operations.length || from === to) return;
    const next = [...operations];
    const [moved] = next.splice(from, 1);
    if (!moved) return;
    next.splice(to, 0, moved);
    setSelectedIndices([]);
    onChange(next);
  };

  const rotateItem = (idx: number) => {
    onChange(
      operations.map((op, i) =>
        i === idx ? { ...op, rotationDelta: (op.rotationDelta + 90) % 360 } : op
      )
    );
  };

  const duplicateItem = (idx: number) => {
    if (operations.length >= 300) return;
    const item = operations[idx];
    if (!item) return;
    const next = [...operations];
    next.splice(idx + 1, 0, { ...item });
    onChange(next);
  };

  const deleteItem = (idx: number) => {
    if (operations.length <= 1) return;
    setSelectedIndices([]);
    onChange(operations.filter((_, i) => i !== idx));
  };

  const batchRotateSelected = () => {
    if (selectedIndices.length === 0) return;
    const set = new Set(selectedIndices);
    onChange(
      operations.map((op, i) =>
        set.has(i) ? { ...op, rotationDelta: (op.rotationDelta + 90) % 360 } : op
      )
    );
  };

  const batchDeleteSelected = () => {
    if (selectedIndices.length === 0) return;
    const set = new Set(selectedIndices);
    const remaining = operations.filter((_, i) => !set.has(i));
    if (remaining.length === 0) return;
    setSelectedIndices([]);
    onChange(remaining);
  };

  return (
    <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-[var(--color-heading)]">
          Organize Pages ({operations.length} pages)
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={!canUndo}
            onClick={onUndo}
            aria-label="Undo page change"
          >
            <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Undo</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={!canRedo}
            onClick={onRedo}
            aria-label="Redo page change"
          >
            <Redo2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Redo</span>
          </Button>
          <button
            type="button"
            onClick={() => {
              setSelectedIndices([]);
              onReset();
            }}
            className="px-2 py-1 font-medium text-[var(--color-primary)] hover:underline cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>

      {selectedIndices.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-button)] border border-[var(--color-primary)]/30 bg-[var(--color-primary-light)] px-3 py-2 text-xs">
          <span className="font-medium text-[var(--color-heading)]">
            {selectedIndices.length} selected
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={batchRotateSelected}
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span>Rotate Selected</span>
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={operations.length - selectedIndices.length < 1}
              onClick={batchDeleteSelected}
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete Selected</span>
            </Button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
        {operations.map((op, idx) => {
          const isSelected = selectedIndices.includes(idx);
          return (
            <div
              key={`${op.sourcePage}-${idx}`}
              draggable
              tabIndex={0}
              onDragStart={() => setDraggedIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (draggedIdx !== null) moveItem(draggedIdx, idx);
                setDraggedIdx(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                  e.preventDefault();
                  moveItem(idx, idx - 1);
                } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                  e.preventDefault();
                  moveItem(idx, idx + 1);
                }
              }}
              className={`rounded border p-2.5 text-xs transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] ${
                isSelected
                  ? "border-[var(--color-primary)] bg-[var(--color-primary-light)]"
                  : "border-[var(--color-border)] bg-[var(--color-background)]"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <label className="flex items-center gap-1.5 font-semibold text-[var(--color-heading)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleIndex(idx)}
                    className="accent-[var(--color-primary)]"
                  />
                  <span>
                    #{idx + 1} · P{op.sourcePage} ({op.rotationDelta}°)
                  </span>
                </label>
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    aria-label={`Move page ${idx + 1} earlier`}
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, idx - 1)}
                    className="p-1 text-[var(--color-muted)] hover:text-[var(--color-heading)] disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move page ${idx + 1} later`}
                    disabled={idx === operations.length - 1}
                    onClick={() => moveItem(idx, idx + 1)}
                    className="p-1 text-[var(--color-muted)] hover:text-[var(--color-heading)] disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="mt-2 flex items-center justify-end gap-1 border-t border-[var(--color-border)] pt-1.5">
                <button
                  type="button"
                  aria-label="Rotate page 90 degrees"
                  onClick={() => rotateItem(idx)}
                  className="p-1.5 text-[var(--color-muted)] hover:text-[var(--color-heading)] cursor-pointer"
                  title="Rotate 90°"
                >
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Duplicate page"
                  onClick={() => duplicateItem(idx)}
                  className="p-1.5 text-[var(--color-muted)] hover:text-[var(--color-heading)] cursor-pointer"
                  title="Duplicate page"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Remove page"
                  disabled={operations.length <= 1}
                  onClick={() => deleteItem(idx)}
                  className="p-1.5 text-[var(--color-muted)] hover:text-[var(--color-error)] disabled:opacity-30 cursor-pointer"
                  title="Remove page"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
