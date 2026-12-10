import { Phase4ToolLandingPage, getPhase4ToolMetadata } from "@/components/tools/phase4-tool-page";
export const metadata = getPhase4ToolMetadata("add-page-numbers");
export default function AddPageNumbersPage() {
  return (
    <Phase4ToolLandingPage
      toolId="add-page-numbers"
      steps={["Open the isolated Add Page Numbers workspace.", "Select your PDF document.", "Choose position, numbering format, starting number, and font size.", "Download your numbered PDF."]}
      benefits={["Supports 6 positions (top/bottom, left/center/right).", "Standard PDF fonts with customizable size.", "Preserves original page count."]}
      faqs={[{ question: "Which numbering formats are supported?", answer: "Supports 1, 2, 3, Page 1, Page 1 of 10, and 1 / 10." }]}
    />
  );
}
