import type {
  ProcessingLifecycleState,
  ProcessingStageId,
  ProcessingStageItem,
  ProcessingStageStatus,
} from "@pdftoolkit/types";

export interface StateUiMetadata {
  heading: string;
  description: string;
  progressMode: "none" | "indeterminate" | "determinate" | "complete" | "error" | "cancelled";
  canCancel: boolean;
  canRetry: boolean;
}

export const PROCESSING_STATE_METADATA: Record<
  ProcessingLifecycleState,
  StateUiMetadata
> = {
  IDLE: {
    heading: "Select files to begin",
    description: "Files are processed locally in your browser.",
    progressMode: "none",
    canCancel: false,
    canRetry: false,
  },
  FILES_SELECTED: {
    heading: "Files selected",
    description: "Preparing file checks.",
    progressMode: "indeterminate",
    canCancel: false,
    canRetry: false,
  },
  VALIDATING: {
    heading: "Validating files",
    description: "Checking file format, size, and structure.",
    progressMode: "indeterminate",
    canCancel: false,
    canRetry: false,
  },
  SECURITY_INSPECTION: {
    heading: "Inspecting document security",
    description: "Checking encryption and active content locally.",
    progressMode: "indeterminate",
    canCancel: false,
    canRetry: false,
  },
  PASSWORD_REQUIRED: {
    heading: "Password required",
    description: "Enter the document password to continue.",
    progressMode: "none",
    canCancel: true,
    canRetry: false,
  },
  READY: {
    heading: "Ready to process",
    description: "Review your settings and start processing.",
    progressMode: "none",
    canCancel: false,
    canRetry: false,
  },
  INITIALIZING_ENGINE: {
    heading: "Initializing processing engine",
    description: "Loading browser document engine...",
    progressMode: "indeterminate",
    canCancel: true,
    canRetry: false,
  },
  PROCESSING: {
    heading: "Processing your document",
    description: "Please keep this tab open while your files are being processed.",
    progressMode: "determinate",
    canCancel: true,
    canRetry: false,
  },
  OPTIMIZING: {
    heading: "Optimizing document resources",
    description: "Applying requested compression and layout settings.",
    progressMode: "determinate",
    canCancel: true,
    canRetry: false,
  },
  VERIFYING_OUTPUT: {
    heading: "Verifying generated output",
    description: "Checking output integrity before unlocking download.",
    progressMode: "indeterminate",
    canCancel: true,
    canRetry: false,
  },
  PREPARING_RESULT: {
    heading: "Preparing result",
    description: "Packaging generated output for download.",
    progressMode: "indeterminate",
    canCancel: false,
    canRetry: false,
  },
  COMPLETED: {
    heading: "Your document is ready!",
    description: "Your document has been successfully processed.",
    progressMode: "complete",
    canCancel: false,
    canRetry: false,
  },
  PARTIALLY_COMPLETED: {
    heading: "Processing partially completed",
    description: "Some files succeeded while others could not be processed.",
    progressMode: "complete",
    canCancel: false,
    canRetry: true,
  },
  FAILED: {
    heading: "Processing failed",
    description: "We could not complete this operation.",
    progressMode: "error",
    canCancel: false,
    canRetry: true,
  },
  CANCELLING: {
    heading: "Cancelling processing",
    description: "Stopping active operations and cleaning up resources...",
    progressMode: "indeterminate",
    canCancel: false,
    canRetry: false,
  },
  CANCELLED: {
    heading: "Processing cancelled",
    description: "Your operation was stopped. You can select files and try again.",
    progressMode: "cancelled",
    canCancel: false,
    canRetry: true,
  },
  DOWNLOADED: {
    heading: "Download initiated",
    description: "Check your browser downloads folder.",
    progressMode: "complete",
    canCancel: false,
    canRetry: false,
  },
  CLEANED_UP: {
    heading: "Temporary files cleared",
    description: "Temporary output references have been released.",
    progressMode: "none",
    canCancel: false,
    canRetry: false,
  },
};

export const TOOL_PROCESSING_HEADINGS: Record<string, string> = {
  "merge-pdf": "Merging your PDFs",
  "split-pdf": "Splitting your PDF",
  "compress-pdf": "Compressing your PDF",
  "pdf-to-jpg": "Converting PDF to JPG",
  "pdf-to-png": "Converting PDF to PNG",
  "jpg-to-pdf": "Creating PDF from JPGs",
  "png-to-pdf": "Creating PDF from PNGs",
  "rotate-pdf": "Rotating PDF pages",
  "remove-pdf-pages": "Removing PDF pages",
  "extract-pdf-pages": "Extracting PDF pages",
  "organize-pdf": "Organizing PDF pages",
  "add-page-numbers": "Adding page numbers",
  "protect-pdf": "Protecting your PDF",
  "unlock-pdf": "Unlocking your PDF",
  "compress-image": "Compressing your image",
  "resize-image": "Resizing your image",
  "crop-image": "Cropping your image",
  "jpg-to-png": "Converting JPG to PNG",
  "png-to-jpg": "Converting PNG to JPG",
  "webp-to-jpg": "Converting WebP to JPG",
  "webp-to-png": "Converting WebP to PNG",
  "jpg-to-webp": "Converting JPG to WebP",
  "png-to-webp": "Converting PNG to WebP",
};

export const TOOL_SUCCESS_HEADINGS: Record<string, string> = {
  "merge-pdf": "Your merged PDF is ready!",
  "split-pdf": "Your split PDF files are ready!",
  "compress-pdf": "Your compressed PDF is ready!",
  "pdf-to-jpg": "Your JPG images are ready!",
  "pdf-to-png": "Your PNG images are ready!",
  "jpg-to-pdf": "Your PDF is ready!",
  "png-to-pdf": "Your PDF is ready!",
  "rotate-pdf": "Your rotated PDF is ready!",
  "remove-pdf-pages": "Your updated PDF is ready!",
  "extract-pdf-pages": "Your extracted PDF is ready!",
  "organize-pdf": "Your organized PDF is ready!",
  "add-page-numbers": "Your numbered PDF is ready!",
  "protect-pdf": "Your protected PDF is ready!",
  "unlock-pdf": "Your unlocked PDF is ready!",
  "compress-image": "Your compressed image is ready!",
  "resize-image": "Your resized image is ready!",
  "crop-image": "Your cropped image is ready!",
  "jpg-to-png": "Your PNG image is ready!",
  "png-to-jpg": "Your JPG image is ready!",
  "webp-to-jpg": "Your JPG image is ready!",
  "webp-to-png": "Your PNG image is ready!",
  "jpg-to-webp": "Your WebP image is ready!",
  "png-to-webp": "Your WebP image is ready!",
};

const ALL_STAGES: { id: ProcessingStageId; label: string }[] = [
  { id: "validation", label: "File validation" },
  { id: "security", label: "Security inspection" },
  { id: "engine", label: "Engine initialization" },
  { id: "processing", label: "File processing" },
  { id: "verification", label: "Output verification" },
  { id: "preparing", label: "Preparing result" },
  { id: "ready", label: "Ready to download" },
];

export function buildProcessingStages(params: {
  activeStage: ProcessingStageId;
  outcome?: "running" | "completed" | "failed" | "cancelled";
  includePreparing?: boolean;
}): ProcessingStageItem[] {
  const stages = params.includePreparing
    ? ALL_STAGES
    : ALL_STAGES.filter((s) => s.id !== "preparing");

  const activeIdx = stages.findIndex((s) => s.id === params.activeStage);
  const outcome = params.outcome ?? "running";

  return stages.map((stage, idx) => {
    let status: ProcessingStageStatus = "pending";
    if (outcome === "completed") {
      status = "completed";
    } else if (outcome === "failed") {
      if (idx < activeIdx) status = "completed";
      else if (idx === activeIdx) status = "failed";
      else status = "pending";
    } else if (outcome === "cancelled") {
      if (idx < activeIdx) status = "completed";
      else if (idx === activeIdx) status = "cancelled";
      else status = "pending";
    } else {
      if (idx < activeIdx) status = "completed";
      else if (idx === activeIdx) status = "active";
      else status = "pending";
    }
    return {
      id: stage.id,
      label: stage.label,
      status,
    };
  });
}
