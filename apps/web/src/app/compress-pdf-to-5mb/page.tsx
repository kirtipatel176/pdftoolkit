import {
  CompressTargetLandingPage,
  getCompressTargetMetadata,
} from "@/components/tools/compress-target-landing";

export const metadata = getCompressTargetMetadata("compress-pdf-to-5mb");

export default function CompressPdfTo5MbPage() {
  return <CompressTargetLandingPage slug="compress-pdf-to-5mb" />;
}
