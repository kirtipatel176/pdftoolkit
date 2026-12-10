import { Phase4ToolLandingPage, getPhase4ToolMetadata } from "@/components/tools/phase4-tool-page";

export const metadata = getPhase4ToolMetadata("compress-pdf");

export default function CompressPdfPage() {
  return (
    <Phase4ToolLandingPage
      toolId="compress-pdf"
      steps={[
        "Open the isolated Compress PDF workspace.",
        "Select up to 5 PDF documents (up to 20 MB each, 200 combined pages).",
        "Choose Recommended, Maximum Quality, Maximum Compression, Custom Target Size, or Advanced Manual settings.",
        "Click Compress PDF Now and download your optimized PDF or ZIP archive.",
      ]}
      benefits={[
        "Structural stream compression and embedded image optimization directly in your browser.",
        "Custom KB/MB target-size optimization with presets from 50 KB to 5 MB.",
        "Preserves selectable text, page dimensions, and orientation by default.",
      ]}
      faqs={[
        {
          question: "Can I compress a PDF to a specific KB target like 100 KB or 200 KB?",
          answer:
            "Yes. Choose Custom Target Size and pick a preset or enter a target between 10 KB and 20 MB. PDFToolkit tests multiple optimization passes and honestly reports if a target cannot be reached without unacceptable quality loss.",
        },
        {
          question: "Will compressing a PDF remove selectable text?",
          answer:
            "No. Default compression optimizes PDF object streams and embedded images while keeping selectable text and vector elements intact.",
        },
      ]}
    />
  );
}
