import type { Metadata } from "next";
import { PdfToolWorkspace } from "@/components/workspace/pdf-tool-workspace";
export const metadata: Metadata = { title: "Remove PDF Pages Workspace | PDFToolkit", robots: { index: false, follow: false } };
export default function Page() { return <PdfToolWorkspace toolId="remove-pdf-pages" />; }
