import { Phase4ToolLandingPage, getPhase4ToolMetadata } from "@/components/tools/phase4-tool-page";
export const metadata = getPhase4ToolMetadata("remove-pdf-pages");
export default function RemovePdfPagesPage() {
  return <Phase4ToolLandingPage toolId="remove-pdf-pages" />;
}
