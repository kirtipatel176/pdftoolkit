import { Phase4ToolLandingPage, getPhase4ToolMetadata } from "@/components/tools/phase4-tool-page";
export const metadata = getPhase4ToolMetadata("add-page-numbers");
export default function AddPageNumbersPage() {
  return <Phase4ToolLandingPage toolId="add-page-numbers" />;
}
