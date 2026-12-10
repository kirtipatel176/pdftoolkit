import type { Metadata } from "next";
import { PdfToolWorkspace } from "@/components/workspace/pdf-tool-workspace";

export const metadata: Metadata = {
  title: "Unlock PDF Workspace | PDFToolkit",
  robots: { index: false, follow: false },
};

export default function UnlockPdfWorkspacePage() {
  return <PdfToolWorkspace toolId="unlock-pdf" />;
}
