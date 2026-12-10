import type { Metadata } from "next";
import { ReferenceToolWorkspace } from "@/components/workspace/reference-workspaces";

export const metadata: Metadata = {
  title: "Compress Image Workspace | PDFToolkit",
  robots: { index: false, follow: false },
};

export default function CompressImageWorkspacePage() {
  return <ReferenceToolWorkspace toolId="compress-image" />;
}
