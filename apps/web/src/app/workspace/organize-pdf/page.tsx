import type { Metadata } from "next";
import { PdfToolWorkspace } from "@/components/workspace/pdf-tool-workspace";
export const metadata: Metadata = { title: "Organize PDF Workspace | PDFToolkit", robots: { index: false, follow: false } };
export default function Page() { return <PdfToolWorkspace toolId="organize-pdf" />; }
