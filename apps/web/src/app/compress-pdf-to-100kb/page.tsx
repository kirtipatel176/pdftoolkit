import {
  CompressTargetLandingPage,
  getCompressTargetMetadata,
} from "@/components/tools/compress-target-landing";

export const metadata = getCompressTargetMetadata("compress-pdf-to-100kb");

export default function CompressPdfTo100KbPage() {
  return <CompressTargetLandingPage slug="compress-pdf-to-100kb" />;
}
