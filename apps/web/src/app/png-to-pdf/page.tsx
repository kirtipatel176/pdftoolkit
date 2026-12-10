import { Phase4ToolLandingPage, getPhase4ToolMetadata } from "@/components/tools/phase4-tool-page";
export const metadata = getPhase4ToolMetadata("png-to-pdf");
export default function PngToPdfPage() {
  return (
    <Phase4ToolLandingPage
      toolId="png-to-pdf"
      steps={["Open the isolated PNG to PDF workspace.", "Select and reorder your PNG images.", "Choose page size, orientation, and margins.", "Convert and download your PDF."]}
      benefits={["Preserves PNG quality and transparency without JPEG conversion.", "Supports multiple page sizes and margins.", "100% browser-based processing."]}
      faqs={[{ question: "Are transparent PNGs supported?", answer: "Yes. PNG alpha channels are preserved when embedded into PDF pages." }]}
    />
  );
}
