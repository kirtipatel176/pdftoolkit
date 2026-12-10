import { Phase4ToolLandingPage, getPhase4ToolMetadata } from "@/components/tools/phase4-tool-page";

export const metadata = getPhase4ToolMetadata("unlock-pdf");

export default function UnlockPdfPage() {
  return (
    <Phase4ToolLandingPage
      toolId="unlock-pdf"
      steps={[
        "Open the isolated Unlock PDF workspace.",
        "Select an encrypted PDF document up to 20 MB.",
        "Enter the authorized document password and confirm authorization.",
        "Decrypt locally in your browser and download the unlocked PDF.",
      ]}
      benefits={[
        "Supports standard PDF RC4, AES-128, and AES-256 password decryption locally.",
        "Verifies that the unlocked PDF opens cleanly without a password.",
        "Inspects unlocked contents for safety before enabling download.",
      ]}
      faqs={[
        {
          question: "Can Unlock PDF remove a password if I forgot it?",
          answer:
            "No. Unlock PDF is for authorized decryption when you know the valid document password. It does not perform password cracking or bypass DRM.",
        },
        {
          question: "Which encryption types are supported?",
          answer:
            "Standard password-based PDF encryption (RC4-40/128, AES-128, and AES-256 R5/R6) is supported. Certificate-based and enterprise DRM files are rejected.",
        },
      ]}
    />
  );
}
