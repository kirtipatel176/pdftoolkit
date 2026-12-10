import type { Metadata } from "next";
import { PdfToolWorkspace } from "@/components/workspace/pdf-tool-workspace";

export const metadata: Metadata = {
  title: "Merge PDF Workspace | PDFToolkit",
  robots: { index: false, follow: false },
};

export default function MergePdfWorkspacePage() {
  return <PdfToolWorkspace toolId="merge-pdf" />;
}
