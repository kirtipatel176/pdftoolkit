import type { Metadata } from "next";
import { ImageToolWorkspace } from "@/components/workspace/image-tool-workspace";

export const metadata: Metadata = {
  title: "Resize Image Workspace | PDFToolkit",
  robots: { index: false, follow: false },
};

export default function ResizeImageWorkspacePage() {
  return <ImageToolWorkspace toolId="resize-image" />;
}
