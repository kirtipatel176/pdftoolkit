import type { Metadata } from "next";
import { ImageToolWorkspace } from "@/components/workspace/image-tool-workspace";

export const metadata: Metadata = {
  title: "WebP to PNG Workspace | PDFToolkit",
  robots: { index: false, follow: false },
};

export default function WebpToPngWorkspacePage() {
  return <ImageToolWorkspace toolId="webp-to-png" />;
}
