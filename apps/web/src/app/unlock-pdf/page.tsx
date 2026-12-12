import { Phase4ToolLandingPage, getPhase4ToolMetadata } from "@/components/tools/phase4-tool-page";

export const metadata = getPhase4ToolMetadata("unlock-pdf");

export default function UnlockPdfPage() {
  return <Phase4ToolLandingPage toolId="unlock-pdf" />;
}
