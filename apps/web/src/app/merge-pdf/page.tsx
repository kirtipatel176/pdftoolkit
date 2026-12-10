import {
  Phase4ToolLandingPage,
  getPhase4ToolMetadata,
} from "@/components/tools/phase4-tool-page";

export const metadata = getPhase4ToolMetadata("merge-pdf");

export default function MergePdfPage() {
  return <Phase4ToolLandingPage toolId="merge-pdf" />;
}
