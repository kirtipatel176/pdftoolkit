import { Phase4ToolLandingPage, getPhase4ToolMetadata } from "@/components/tools/phase4-tool-page";
export const metadata = getPhase4ToolMetadata("rotate-pdf");
export default function RotatePdfPage() {
  return <Phase4ToolLandingPage toolId="rotate-pdf" />;
}
