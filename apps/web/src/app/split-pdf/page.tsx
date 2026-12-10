import { Phase4ToolLandingPage, getPhase4ToolMetadata } from "@/components/tools/phase4-tool-page";
export const metadata = getPhase4ToolMetadata("split-pdf");
export default function SplitPdfPage() {
  return (
    <Phase4ToolLandingPage
      toolId="split-pdf"
      steps={["Open the isolated Split PDF workspace.", "Select a PDF document up to 20 MB.", "Choose custom page ranges, every N pages, or individual pages.", "Download separate PDFs or a ZIP archive."]}
      benefits={["Supports syntax like 1-5, 6-10, or 1,3,5.", "Lazy-rendered page thumbnails for visual selection.", "Validates every generated PDF output."]}
      faqs={[{ question: "Can I download all split PDFs at once?", answer: "Yes. When multiple PDFs are created, PDFToolkit generates a single ZIP archive for one-click download." }]}
    />
  );
}
