import {
  CompressTargetLandingPage,
  getCompressTargetMetadata,
} from "@/components/tools/compress-target-landing";

export const metadata = getCompressTargetMetadata("compress-pdf-to-2mb");

export default function CompressPdfTo2MbPage() {
  return <CompressTargetLandingPage slug="compress-pdf-to-2mb" />;
}
