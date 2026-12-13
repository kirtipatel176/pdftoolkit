import {
  Phase4ToolLandingPage,
  getPhase4ToolMetadata,
} from "@/components/tools/phase4-tool-page";

export const metadata = getPhase4ToolMetadata("resize-image");

export default function ResizeImagePage() {
  return <Phase4ToolLandingPage toolId="resize-image" />;
}
