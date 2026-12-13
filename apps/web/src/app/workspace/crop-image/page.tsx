import type { Metadata } from "next";
import { ImageToolWorkspace } from "@/components/workspace/image-tool-workspace";

export const metadata: Metadata = {
  title: "Crop Image Workspace | PDFToolkit",
  robots: { index: false, follow: false },
};

export default function CropImageWorkspacePage() {
  return <ImageToolWorkspace toolId="crop-image" />;
}
