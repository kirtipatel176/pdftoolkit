import type { Metadata } from "next";
import { ImageToolWorkspace } from "@/components/workspace/image-tool-workspace";

export const metadata: Metadata = {
  title: "WebP to JPG Workspace | PDFToolkit",
  robots: { index: false, follow: false },
};

export default function WebpToJpgWorkspacePage() {
  return <ImageToolWorkspace toolId="webp-to-jpg" />;
}
