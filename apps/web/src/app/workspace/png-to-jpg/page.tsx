import type { Metadata } from "next";
import { ImageToolWorkspace } from "@/components/workspace/image-tool-workspace";

export const metadata: Metadata = {
  title: "PNG to JPG Workspace | PDFToolkit",
  robots: { index: false, follow: false },
};

export default function PngToJpgWorkspacePage() {
  return <ImageToolWorkspace toolId="png-to-jpg" />;
}
