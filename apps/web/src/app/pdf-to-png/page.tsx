import { Phase4ToolLandingPage, getPhase4ToolMetadata } from "@/components/tools/phase4-tool-page";
export const metadata = getPhase4ToolMetadata("pdf-to-png");
export default function PdfToPngPage() {
  return (
    <Phase4ToolLandingPage
      toolId="pdf-to-png"
      steps={["Open the isolated PDF to PNG workspace.", "Select your PDF document.", "Choose DPI (72-300) and optional page range.", "Download lossless PNGs or a ZIP archive."]}
      benefits={["Lossless PNG encoding for crisp text and diagrams.", "Supports page range selection and batch ZIP download.", "Enforces safe pixel and memory limits."]}
      faqs={[{ question: "Why is there no quality slider for PNG?", answer: "PNG is a lossless image format, so quality compression does not apply." }]}
    />
  );
}
