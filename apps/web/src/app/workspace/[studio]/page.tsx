import { notFound } from "next/navigation";
import { STUDIO_TOOLS, getEnabledToolById } from "@pdftoolkit/tool-registry";
import { Studio } from "@/components/studio/studio";
export const dynamicParams = false;
export const metadata = {
  title: "Private workspace | PDFToolkit",
  robots: { index: false, follow: false },
};
export function generateStaticParams() {
  return STUDIO_TOOLS.filter((t) => getEnabledToolById(t.id)).map((t) => ({
    studio: t.id,
  }));
}
export default async function Workspace({
  params,
}: {
  params: Promise<{ studio: string }>;
}) {
  const { studio } = await params;
  const tool = getEnabledToolById(studio);
  if (!tool || !STUDIO_TOOLS.some((t) => t.id === studio)) notFound();
  return <Studio key={studio} tool={tool} />;
}
