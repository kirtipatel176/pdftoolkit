import {
  Phase4ToolLandingPage,
  getPhase4ToolMetadata,
} from "@/components/tools/phase4-tool-page";

export const metadata = getPhase4ToolMetadata("png-to-jpg");

export default function PngToJpgPage() {
  return <Phase4ToolLandingPage toolId="png-to-jpg" />;
}
