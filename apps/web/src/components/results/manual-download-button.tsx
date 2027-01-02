"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

export function getDownloadButtonLabel(format: string): string {
  if (format === "DOC" || format === "DOCX") return "Download Word";
  if (format === "WEBP") return "Download WebP";
  return `Download ${format === "JPEG" ? "JPG" : format}`;
}

interface ManualDownloadButtonProps {
  label: string;
  describedBy: string;
  disabled?: boolean;
  onClick: () => void;
}

export function ManualDownloadButton({
  label,
  describedBy,
  disabled = false,
  onClick,
}: ManualDownloadButtonProps) {
  return (
    <Button
      type="button"
      variant="primary"
      disabled={disabled}
      aria-describedby={describedBy}
      onClick={onClick}
      className="h-14 w-full rounded-[10px] bg-[#E52520] px-4 text-base font-semibold text-white hover:bg-[#CC201B]"
    >
      <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </Button>
  );
}
