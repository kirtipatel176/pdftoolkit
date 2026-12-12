import { Phase4ToolLandingPage, getPhase4ToolMetadata } from "@/components/tools/phase4-tool-page";

export const metadata = getPhase4ToolMetadata("compress-pdf");

export default function CompressPdfPage() {
  return <Phase4ToolLandingPage toolId="compress-pdf" />;
}
