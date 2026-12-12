import { Phase4ToolLandingPage, getPhase4ToolMetadata } from "@/components/tools/phase4-tool-page";
export const metadata = getPhase4ToolMetadata("organize-pdf");
export default function OrganizePdfPage() {
  return <Phase4ToolLandingPage toolId="organize-pdf" />;
}
