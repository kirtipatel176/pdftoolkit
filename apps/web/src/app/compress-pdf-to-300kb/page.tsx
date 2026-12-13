import {
  CompressTargetLandingPage,
  getCompressTargetMetadata,
} from "@/components/tools/compress-target-landing";

export const metadata = getCompressTargetMetadata("compress-pdf-to-300kb");

export default function CompressPdfTo300KbPage() {
  return <CompressTargetLandingPage slug="compress-pdf-to-300kb" />;
}
