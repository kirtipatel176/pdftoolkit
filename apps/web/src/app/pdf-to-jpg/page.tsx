import { Phase4ToolLandingPage, getPhase4ToolMetadata } from "@/components/tools/phase4-tool-page";
export const metadata = getPhase4ToolMetadata("pdf-to-jpg");
export default function PdfToJpgPage() {
  return (
    <Phase4ToolLandingPage
      toolId="pdf-to-jpg"
      steps={["Open the isolated PDF to JPG workspace.", "Select your PDF document.", "Choose DPI (72-300), JPG quality (10-100%), and optional page range.", "Download individual JPGs or a ZIP archive."]}
      benefits={["Sequential rendering prevents browser memory exhaustion.", "Enforces pixel limits before canvas allocation.", "Predictable sanitized filenames."]}
      faqs={[{ question: "What is the default DPI and quality?", answer: "150 DPI and 85% JPG quality by default." }]}
    />
  );
}
