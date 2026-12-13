import {
  CompressTargetLandingPage,
  getCompressTargetMetadata,
} from "@/components/tools/compress-target-landing";

export const metadata = getCompressTargetMetadata("compress-pdf-to-500kb");

export default function CompressPdfTo500KbPage() {
  return <CompressTargetLandingPage slug="compress-pdf-to-500kb" />;
}
