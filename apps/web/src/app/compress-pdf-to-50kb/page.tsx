import {
  CompressTargetLandingPage,
  getCompressTargetMetadata,
} from "@/components/tools/compress-target-landing";

export const metadata = getCompressTargetMetadata("compress-pdf-to-50kb");

export default function CompressPdfTo50KbPage() {
  return <CompressTargetLandingPage slug="compress-pdf-to-50kb" />;
}
