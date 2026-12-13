"use client";

import * as React from "react";

export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type CropAspectPreset =
  | "original"
  | "freeform"
  | "1:1"
  | "4:3"
  | "3:2"
  | "16:9"
  | "9:16"
  | "4:5";

export function aspectRatioFromPreset(
  preset: CropAspectPreset,
  naturalWidth: number,
  naturalHeight: number
): number | null {
  switch (preset) {
    case "freeform":
      return null;
    case "original":
      return naturalHeight > 0 ? naturalWidth / naturalHeight : 1;
    case "1:1":
      return 1;
    case "4:3":
      return 4 / 3;
    case "3:2":
      return 3 / 2;
    case "16:9":
      return 16 / 9;
    case "9:16":
      return 9 / 16;
    case "4:5":
      return 4 / 5;
  }
}

type DragHandle =
  | "move"
  | "nw"
  | "n"
  | "ne"
  | "e"
  | "se"
  | "s"
  | "sw"
  | "w";

interface ImageCropperProps {
  file?: File;
  imageUrl?: string;
  naturalWidth: number;
  naturalHeight: number;
  crop: CropRect;
  aspectRatio: number | null;
  zoom: number;
  onChange: (next: CropRect) => void;
}

const MIN_CROP_SIZE = 16;

function clampCrop(
  rect: CropRect,
  maxW: number,
  maxH: number,
  aspectRatio: number | null
): CropRect {
  let w = Math.max(MIN_CROP_SIZE, Math.min(maxW, Math.round(rect.width)));
  let h = Math.max(MIN_CROP_SIZE, Math.min(maxH, Math.round(rect.height)));

  if (aspectRatio && aspectRatio > 0) {
    h = Math.max(MIN_CROP_SIZE, Math.round(w / aspectRatio));
    if (h > maxH) {
      h = maxH;
      w = Math.max(MIN_CROP_SIZE, Math.round(h * aspectRatio));
    }
    if (w > maxW) {
      w = maxW;
      h = Math.max(MIN_CROP_SIZE, Math.round(w / aspectRatio));
    }
  }

  const x = Math.max(0, Math.min(maxW - w, Math.round(rect.x)));
  const y = Math.max(0, Math.min(maxH - h, Math.round(rect.y)));

  return { x, y, width: w, height: h };
}

export function ImageCropper({
  file,
  imageUrl,
  naturalWidth,
  naturalHeight,
  crop,
  aspectRatio,
  zoom,
  onChange,
}: ImageCropperProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const imgRef = React.useRef<HTMLImageElement>(null);

  React.useEffect(() => {
    const img = imgRef.current;
    if (!img) return;
    if (!file) {
      if (imageUrl) img.src = imageUrl;
      return;
    }
    const url = URL.createObjectURL(file);
    img.src = url;
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file, imageUrl]);
  const dragState = React.useRef<{
    handle: DragHandle;
    startClientX: number;
    startClientY: number;
    startCrop: CropRect;
    stageWidth: number;
    stageHeight: number;
  } | null>(null);

  const safeW = Math.max(1, naturalWidth);
  const safeH = Math.max(1, naturalHeight);

  function startDrag(handle: DragHandle, e: React.PointerEvent) {
    e.preventDefault();
    e.stopPropagation();
    const box = containerRef.current?.getBoundingClientRect();
    if (!box || box.width <= 0 || box.height <= 0) return;

    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragState.current = {
      handle,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startCrop: crop,
      stageWidth: box.width,
      stageHeight: box.height,
    };
  }

  function handlePointerMove(e: React.PointerEvent) {
    const state = dragState.current;
    if (!state) return;

    const dxPx =
      ((e.clientX - state.startClientX) / state.stageWidth) * safeW;
    const dyPx =
      ((e.clientY - state.startClientY) / state.stageHeight) * safeH;
    const s = state.startCrop;

    if (state.handle === "move") {
      onChange(
        clampCrop(
          {
            x: s.x + dxPx,
            y: s.y + dyPx,
            width: s.width,
            height: s.height,
          },
          safeW,
          safeH,
          aspectRatio
        )
      );
      return;
    }

    let left = s.x;
    let top = s.y;
    let right = s.x + s.width;
    let bottom = s.y + s.height;

    if (state.handle.includes("w")) {
      left = Math.min(right - MIN_CROP_SIZE, Math.max(0, s.x + dxPx));
    }
    if (state.handle.includes("e")) {
      right = Math.max(left + MIN_CROP_SIZE, Math.min(safeW, s.x + s.width + dxPx));
    }
    if (state.handle.includes("n")) {
      top = Math.min(bottom - MIN_CROP_SIZE, Math.max(0, s.y + dyPx));
    }
    if (state.handle.includes("s")) {
      bottom = Math.max(top + MIN_CROP_SIZE, Math.min(safeH, s.y + s.height + dyPx));
    }

    let nextW = right - left;
    let nextH = bottom - top;

    if (aspectRatio && aspectRatio > 0) {
      if (state.handle === "n" || state.handle === "s") {
        nextW = nextH * aspectRatio;
      } else {
        nextH = nextW / aspectRatio;
      }
      if (state.handle.includes("w")) {
        left = right - nextW;
      }
      if (state.handle.includes("n")) {
        top = bottom - nextH;
      }
    }

    onChange(
      clampCrop(
        { x: left, y: top, width: nextW, height: nextH },
        safeW,
        safeH,
        aspectRatio
      )
    );
  }

  function stopDrag() {
    dragState.current = null;
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    const step = e.shiftKey ? 20 : 4;
    let dx = 0;
    let dy = 0;
    if (e.key === "ArrowLeft") dx = -step;
    else if (e.key === "ArrowRight") dx = step;
    else if (e.key === "ArrowUp") dy = -step;
    else if (e.key === "ArrowDown") dy = step;
    else return;

    e.preventDefault();
    onChange(
      clampCrop(
        { ...crop, x: crop.x + dx, y: crop.y + dy },
        safeW,
        safeH,
        aspectRatio
      )
    );
  }

  const leftPct = (crop.x / safeW) * 100;
  const topPct = (crop.y / safeH) * 100;
  const widthPct = (crop.width / safeW) * 100;
  const heightPct = (crop.height / safeH) * 100;

  return (
    <div className="w-full overflow-auto rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[#111827] p-2 sm:p-4">
      <div className="mx-auto flex items-center justify-center">
        <div
          ref={containerRef}
          onPointerMove={handlePointerMove}
          onPointerUp={stopDrag}
          onPointerCancel={stopDrag}
          style={{
            width: `${Math.round(zoom * 100)}%`,
            maxWidth: zoom === 1 ? "100%" : undefined,
            aspectRatio: `${safeW} / ${safeH}`,
          }}
          className="relative select-none overflow-hidden rounded-[4px] bg-black/40"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={imgRef}
            src={imageUrl}
            alt="Crop preview"
            draggable={false}
            className="pointer-events-none block h-full w-full object-contain"
          />

          {/* Dimmed outer mask using four overlays around the selection */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 bg-black/55"
            style={{ height: `${topPct}%` }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 bg-black/55"
            style={{ height: `${Math.max(0, 100 - topPct - heightPct)}%` }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 bg-black/55"
            style={{
              top: `${topPct}%`,
              height: `${heightPct}%`,
              width: `${leftPct}%`,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bg-black/55"
            style={{
              top: `${topPct}%`,
              height: `${heightPct}%`,
              width: `${Math.max(0, 100 - leftPct - widthPct)}%`,
            }}
          />

          {/* Interactive crop selection box */}
          <div
            role="region"
            aria-label={`Crop selection: ${crop.width} by ${crop.height} pixels at X ${crop.x}, Y ${crop.y}. Use arrow keys to move.`}
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onPointerDown={(e) => startDrag("move", e)}
            style={{
              left: `${leftPct}%`,
              top: `${topPct}%`,
              width: `${widthPct}%`,
              height: `${heightPct}%`,
            }}
            className="absolute cursor-move touch-none border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.4)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
          >
            {/* Rule-of-thirds guides */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3"
            >
              <span className="border-r border-b border-white/30" />
              <span className="border-r border-b border-white/30" />
              <span className="border-b border-white/30" />
              <span className="border-r border-b border-white/30" />
              <span className="border-r border-b border-white/30" />
              <span className="border-b border-white/30" />
              <span className="border-r border-white/30" />
              <span className="border-r border-white/30" />
              <span />
            </div>

            {/* Dimension pill */}
            <span className="pointer-events-none absolute left-1.5 top-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-white">
              {crop.width} × {crop.height}
            </span>

            {/* 8 Resize handles */}
            {(
              [
                { h: "nw", cls: "-left-2 -top-2 cursor-nwse-resize" },
                { h: "n", cls: "left-1/2 -top-2 -translate-x-1/2 cursor-ns-resize" },
                { h: "ne", cls: "-right-2 -top-2 cursor-nesw-resize" },
                { h: "e", cls: "-right-2 top-1/2 -translate-y-1/2 cursor-ew-resize" },
                { h: "se", cls: "-right-2 -bottom-2 cursor-nwse-resize" },
                { h: "s", cls: "left-1/2 -bottom-2 -translate-x-1/2 cursor-ns-resize" },
                { h: "sw", cls: "-left-2 -bottom-2 cursor-nesw-resize" },
                { h: "w", cls: "-left-2 top-1/2 -translate-y-1/2 cursor-ew-resize" },
              ] as const
            ).map(({ h, cls }) => (
              <button
                key={h}
                type="button"
                aria-label={`Resize crop ${h}`}
                onPointerDown={(e) => startDrag(h, e)}
                className={`absolute h-4 w-4 touch-none rounded-full border-2 border-white bg-[var(--color-primary)] shadow-sm ${cls}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
