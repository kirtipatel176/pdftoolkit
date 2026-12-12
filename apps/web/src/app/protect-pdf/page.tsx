import { Phase4ToolLandingPage, getPhase4ToolMetadata } from "@/components/tools/phase4-tool-page";

export const metadata = getPhase4ToolMetadata("protect-pdf");

export default function ProtectPdfPage() {
  return <Phase4ToolLandingPage toolId="protect-pdf" />;
}
