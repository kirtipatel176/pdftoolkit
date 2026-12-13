import {
  Phase4ToolLandingPage,
  getPhase4ToolMetadata,
} from "@/components/tools/phase4-tool-page";

export const metadata = getPhase4ToolMetadata("crop-image");

export default function CropImagePage() {
  return <Phase4ToolLandingPage toolId="crop-image" />;
}
