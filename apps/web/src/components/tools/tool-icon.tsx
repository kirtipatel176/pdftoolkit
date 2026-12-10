import * as React from "react";
import {
  ArrowLeftRight,
  Crop,
  FileCheck2,
  FileImage,
  FileMinus2,
  FileOutput,
  FilePlus2,
  Files,
  FlipHorizontal,
  Gauge,
  Hash,
  IdCard,
  ImageDown,
  ImagePlus,
  LayoutGrid,
  Lock,
  Minimize2,
  PenTool,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Scaling,
  ScanLine,
  Scissors,
  SlidersHorizontal,
  Smartphone,
  Unlock,
  UserCheck,
  FileText,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Files,
  Scissors,
  Minimize2,
  FileImage,
  FilePlus2,
  ImagePlus,
  FileOutput,
  RotateCw,
  FileMinus2,
  FileCheck2,
  LayoutGrid,
  Hash,
  Unlock,
  Lock,
  ImageDown,
  Scaling,
  Crop,
  RefreshCw,
  ArrowLeftRight,
  RotateCcw,
  FlipHorizontal,
  Smartphone,
  Gauge,
  UserCheck,
  PenTool,
  IdCard,
  ScanLine,
  SlidersHorizontal,
};

interface ToolIconProps {
  name: string;
  className?: string;
}

export function ToolIcon({ name, className = "h-5 w-5" }: ToolIconProps) {
  const Icon = ICON_MAP[name] ?? FileText;
  return <Icon className={className} aria-hidden="true" />;
}
