"use client";

import * as React from "react";
import { Archive, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

export function getDownloadButtonLabel(params: {
  outputFormat: string;
  isZipBundle: boolean;
  isUnlockedNow: boolean;
  fileCount?: number;
}): string {
  const suffix = params.isUnlockedNow ? " Now" : "";
  if (params.isZipBundle) {
    return params.fileCount && params.fileCount > 1
      ? `Download All${suffix}`
      : `Download ZIP${suffix}`;
  }
  const fmt = params.outputFormat.toLowerCase();
  if (fmt === "pdf") return `Download PDF${suffix}`;
  if (fmt === "jpg" || fmt === "jpeg") return `Download JPG${suffix}`;
  if (fmt === "png") return `Download PNG${suffix}`;
  if (fmt === "webp") return `Download WebP${suffix}`;
  return `Download Image${suffix}`;
}

interface ManualDownloadButtonProps {
  label: string;
  isZipBundle?: boolean;
  disabled?: boolean;
  onClick: () => void;
  className?: string;
}

export function ManualDownloadButton({
  label,
  isZipBundle = false,
  disabled = false,
  onClick,
  className = "",
}: ManualDownloadButtonProps) {
  return (
    <Button
      variant="primary"
      disabled={disabled}
      onClick={onClick}
      className={`min-h-[48px] w-full sm:w-auto rounded-[8px] bg-[#D92D20] hover:bg-[#B42318] text-white text-[15px] font-semibold ${className}`}
    >
      {isZipBundle ? (
        <Archive className="h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      <span>{label}</span>
    </Button>
  );
}
