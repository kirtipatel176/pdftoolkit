import type { Metadata } from "next";
import { PdfToolWorkspace } from "@/components/workspace/pdf-tool-workspace";

export const metadata: Metadata = {
  title: "Protect PDF Workspace | PDFToolkit",
  robots: { index: false, follow: false },
};

export default function ProtectPdfWorkspacePage() {
  return <PdfToolWorkspace toolId="protect-pdf" />;
}
