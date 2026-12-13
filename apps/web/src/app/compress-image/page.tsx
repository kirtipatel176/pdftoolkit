import {
  Phase4ToolLandingPage,
  getPhase4ToolMetadata,
} from "@/components/tools/phase4-tool-page";

export const metadata = getPhase4ToolMetadata("compress-image");

export default function CompressImagePage() {
  return <Phase4ToolLandingPage toolId="compress-image" />;
}
