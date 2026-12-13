import {
  Phase4ToolLandingPage,
  getPhase4ToolMetadata,
} from "@/components/tools/phase4-tool-page";

export const metadata = getPhase4ToolMetadata("webp-to-jpg");

export default function WebpToJpgPage() {
  return <Phase4ToolLandingPage toolId="webp-to-jpg" />;
}
