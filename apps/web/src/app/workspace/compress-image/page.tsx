import type { Metadata } from "next";
import { ImageToolWorkspace } from "@/components/workspace/image-tool-workspace";

export const metadata: Metadata = {
  title: "Compress Image Workspace | PDFToolkit",
  robots: { index: false, follow: false },
};

export default function CompressImageWorkspacePage() {
  return <ImageToolWorkspace toolId="compress-image" />;
}
