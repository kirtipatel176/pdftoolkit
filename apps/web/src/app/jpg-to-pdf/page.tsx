import { Phase4ToolLandingPage, getPhase4ToolMetadata } from "@/components/tools/phase4-tool-page";
export const metadata = getPhase4ToolMetadata("jpg-to-pdf");
export default function JpgToPdfPage() {
  return (
    <Phase4ToolLandingPage
      toolId="jpg-to-pdf"
      steps={["Open the isolated JPG to PDF workspace.", "Select and reorder your JPG/JPEG images.", "Choose page size, orientation, and margins.", "Convert and download your PDF."]}
      benefits={["Embeds JPEG bytes directly without unnecessary recompression.", "Supports A3, A4, A5, Letter, Legal, and Fit-to-image.", "Preserves aspect ratio cleanly."]}
      faqs={[{ question: "How many JPG images can I combine?", answer: "Up to 10 images per batch (50 MB total on desktop)." }]}
    />
  );
}
