import type { Metadata } from "next";
import { ImageToolWorkspace } from "@/components/workspace/image-tool-workspace";

export const metadata: Metadata = {
  title: "JPG to PNG Workspace | PDFToolkit",
  robots: { index: false, follow: false },
};

export default function JpgToPngWorkspacePage() {
  return <ImageToolWorkspace toolId="jpg-to-png" />;
}
