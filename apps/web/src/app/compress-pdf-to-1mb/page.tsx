import {
  CompressTargetLandingPage,
  getCompressTargetMetadata,
} from "@/components/tools/compress-target-landing";

export const metadata = getCompressTargetMetadata("compress-pdf-to-1mb");

export default function CompressPdfTo1MbPage() {
  return <CompressTargetLandingPage slug="compress-pdf-to-1mb" />;
}
