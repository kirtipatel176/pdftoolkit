import { Phase4ToolLandingPage, getPhase4ToolMetadata } from "@/components/tools/phase4-tool-page";
export const metadata = getPhase4ToolMetadata("pdf-to-jpg");
export default function PdfToJpgPage() {
  return <Phase4ToolLandingPage toolId="pdf-to-jpg" />;
}
