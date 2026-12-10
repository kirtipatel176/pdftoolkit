import { Phase4ToolLandingPage, getPhase4ToolMetadata } from "@/components/tools/phase4-tool-page";
export const metadata = getPhase4ToolMetadata("organize-pdf");
export default function OrganizePdfPage() {
  return (
    <Phase4ToolLandingPage
      toolId="organize-pdf"
      steps={["Open the isolated Organize PDF workspace.", "Select your PDF document.", "Rotate or remove pages using the non-destructive page model.", "Save and download your organized PDF."]}
      benefits={["Non-destructive edits applied in a single clean pass.", "Enforces safe page count limits.", "No permanent server storage."]}
      faqs={[{ question: "Can I reset my changes before saving?", answer: "Yes. Click Reset at any time to restore the original page order." }]}
    />
  );
}
