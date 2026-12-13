import type { Metadata } from "next";
import { ImageToolWorkspace } from "@/components/workspace/image-tool-workspace";

export const metadata: Metadata = {
  title: "JPG to WebP Workspace | PDFToolkit",
  robots: { index: false, follow: false },
};

export default function JpgToWebpWorkspacePage() {
  return <ImageToolWorkspace toolId="jpg-to-webp" />;
}
