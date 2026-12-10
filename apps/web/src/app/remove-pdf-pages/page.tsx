import { Phase4ToolLandingPage, getPhase4ToolMetadata } from "@/components/tools/phase4-tool-page";
export const metadata = getPhase4ToolMetadata("remove-pdf-pages");
export default function RemovePdfPagesPage() {
  return (
    <Phase4ToolLandingPage
      toolId="remove-pdf-pages"
      steps={["Open the isolated Remove PDF Pages workspace.", "Select your PDF document.", "Click page thumbnails to mark pages for removal.", "Download the trimmed PDF."]}
      benefits={["Preserves original order of remaining pages.", "Prevents accidentally removing every page.", "Runs locally in your browser."]}
      faqs={[{ question: "Can I undo my page selection before saving?", answer: "Yes, you can toggle or clear your selection anytime before clicking Remove PDF Pages." }]}
    />
  );
}
