import {
  CompressTargetLandingPage,
  getCompressTargetMetadata,
} from "@/components/tools/compress-target-landing";

export const metadata = getCompressTargetMetadata("compress-pdf-to-200kb");

export default function CompressPdfTo200KbPage() {
  return <CompressTargetLandingPage slug="compress-pdf-to-200kb" />;
}
