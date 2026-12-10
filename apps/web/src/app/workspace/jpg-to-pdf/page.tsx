import type { Metadata } from "next";
import { PdfToolWorkspace } from "@/components/workspace/pdf-tool-workspace";
export const metadata: Metadata = { title: "JPG to PDF Workspace | PDFToolkit", robots: { index: false, follow: false } };
export default function Page() { return <PdfToolWorkspace toolId="jpg-to-pdf" />; }
