import { Phase4ToolLandingPage, getPhase4ToolMetadata } from "@/components/tools/phase4-tool-page";
export const metadata = getPhase4ToolMetadata("rotate-pdf");
export default function RotatePdfPage() {
  return (
    <Phase4ToolLandingPage
      toolId="rotate-pdf"
      steps={["Open the isolated Rotate PDF workspace.", "Select one or more PDF files.", "Choose 90° clockwise, 90° counterclockwise, or 180°.", "Save and download your rotated PDF."]}
      benefits={["Preserves vector text and page quality without rasterization.", "Normalizes existing PDF page rotation.", "Supports rotating specific pages or entire documents."]}
      faqs={[{ question: "Does rotating a PDF reduce text sharpness?", answer: "No. Page rotation metadata is updated directly without rasterizing pages." }]}
    />
  );
}
