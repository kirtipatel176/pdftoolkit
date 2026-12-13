import {
  Phase4ToolLandingPage,
  getPhase4ToolMetadata,
} from "@/components/tools/phase4-tool-page";

export const metadata = getPhase4ToolMetadata("jpg-to-webp");

export default function JpgToWebpPage() {
  return <Phase4ToolLandingPage toolId="jpg-to-webp" />;
}
