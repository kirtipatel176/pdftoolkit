import { Phase4ToolLandingPage, getPhase4ToolMetadata } from "@/components/tools/phase4-tool-page";
export const metadata = getPhase4ToolMetadata("extract-pdf-pages");
export default function ExtractPdfPagesPage() {
  return (
    <Phase4ToolLandingPage
      toolId="extract-pdf-pages"
      steps={["Open the isolated Extract PDF Pages workspace.", "Select your PDF document.", "Select pages to extract into one PDF or separate PDFs.", "Download the extracted output or ZIP."]}
      benefits={["Extract into a single combined PDF or individual page files.", "Visual thumbnail grid for accurate selection.", "Validates page boundaries and generated outputs."]}
      faqs={[{ question: "Can I extract non-consecutive pages?", answer: "Yes. Select any combination of pages from the thumbnail grid." }]}
    />
  );
}
