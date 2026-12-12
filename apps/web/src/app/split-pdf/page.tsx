import { Phase4ToolLandingPage, getPhase4ToolMetadata } from "@/components/tools/phase4-tool-page";
export const metadata = getPhase4ToolMetadata("split-pdf");
export default function SplitPdfPage() {
  return <Phase4ToolLandingPage toolId="split-pdf" />;
}
