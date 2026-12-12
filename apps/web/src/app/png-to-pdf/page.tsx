import { Phase4ToolLandingPage, getPhase4ToolMetadata } from "@/components/tools/phase4-tool-page";
export const metadata = getPhase4ToolMetadata("png-to-pdf");
export default function PngToPdfPage() {
  return <Phase4ToolLandingPage toolId="png-to-pdf" />;
}
