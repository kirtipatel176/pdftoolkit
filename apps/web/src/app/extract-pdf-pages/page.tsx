import { Phase4ToolLandingPage, getPhase4ToolMetadata } from "@/components/tools/phase4-tool-page";
export const metadata = getPhase4ToolMetadata("extract-pdf-pages");
export default function ExtractPdfPagesPage() {
  return <Phase4ToolLandingPage toolId="extract-pdf-pages" />;
}
