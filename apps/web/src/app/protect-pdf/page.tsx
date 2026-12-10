import { Phase4ToolLandingPage, getPhase4ToolMetadata } from "@/components/tools/phase4-tool-page";

export const metadata = getPhase4ToolMetadata("protect-pdf");

export default function ProtectPdfPage() {
  return (
    <Phase4ToolLandingPage
      toolId="protect-pdf"
      steps={[
        "Open the isolated Protect PDF workspace.",
        "Select a PDF document up to 20 MB.",
        "Enter and confirm a strong password (12–64 characters) and optional permissions.",
        "Encrypt locally with AES-256 and download your protected PDF.",
      ]}
      benefits={[
        "Modern AES-256 (PDF 2.0 / R6) encryption executed locally in your browser.",
        "Built-in cryptographically random password generator.",
        "Optional printing, copying, annotation, form-filling, and modification controls.",
      ]}
      faqs={[
        {
          question: "What encryption standard does Protect PDF use?",
          answer:
            "Protect PDF encrypts documents using AES-256 (PDF 2.0 Revision 6) inside your browser and independently verifies that the password is required to open the file.",
        },
        {
          question: "Are my passwords stored or transmitted anywhere?",
          answer:
            "Never. Passwords exist only in short-lived browser memory during encryption and are cleared immediately after processing.",
        },
      ]}
    />
  );
}
