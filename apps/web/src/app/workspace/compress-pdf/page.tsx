import type { Metadata } from "next";
import { PdfToolWorkspace } from "@/components/workspace/pdf-tool-workspace";

export const metadata: Metadata = {
  title: "Compress PDF Workspace | PDFToolkit",
  robots: { index: false, follow: false },
};

export default function CompressPdfWorkspacePage() {
  return <PdfToolWorkspace toolId="compress-pdf" />;
}
