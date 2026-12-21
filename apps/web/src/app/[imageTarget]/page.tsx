import { PresetLanding } from "@/components/tools/preset-landing";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { COMPRESSION_LIMITS, DECIMAL_KB } from "@pdftoolkit/config";
import {
  getPhase4ToolMetadata,
  Phase4ToolLandingPage,
} from "@/components/tools/phase4-tool-page";
import { STUDIO_TOOLS, getEnabledToolById } from "@pdftoolkit/tool-registry";
import {
  IMAGE_TARGET_PAGES,
  DYNAMIC_PRESETS,
  buildBreadcrumbJsonLd,
  buildInfoPageMetadata,
  buildWebPageJsonLd,
} from "@pdftoolkit/seo";
import { ImageTargetLinks } from "@/components/tools/image-target-links";
import { UploadLimits } from "@/components/tools/workspace-launch-button";

type Props = { params: Promise<{ imageTarget: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return [
    ...IMAGE_TARGET_PAGES.filter((p) => p.toolId === "resize-image"),
    ...DYNAMIC_PRESETS,
    ...STUDIO_TOOLS.map((t) => ({ slug: t.id, toolId: t.id })),
  ]
    .filter((p) => getEnabledToolById(p.toolId))
    .map((p) => ({ imageTarget: p.slug }));
}

async function getPage(params: Props["params"]) {
  const { imageTarget } = await params;
  const page = IMAGE_TARGET_PAGES.find((p) => p.slug === imageTarget);
  if (!page) notFound();
  const tool = getEnabledToolById(page.toolId);
  if (!tool) notFound();
  const meta = {
    title: page.title,
    description: page.description,
    path: `/${page.slug}/`,
  };
  return { page, tool, meta };
}

export async function generateMetadata({ params }: Props) {
  const { imageTarget } = await params;
  const preset = DYNAMIC_PRESETS.find((p) => p.slug === imageTarget);
  if (preset)
    return {
      ...buildInfoPageMetadata(preset),
      robots: { index: preset.indexable, follow: true },
    };
  if (STUDIO_TOOLS.some((t) => t.id === imageTarget))
    return getPhase4ToolMetadata(imageTarget);
  const { page, meta } = await getPage(params);
  return buildInfoPageMetadata({ ...meta, ogImage: `/og/${page.toolId}.png` });
}

export default async function ImageTargetPage({ params }: Props) {
  const { imageTarget } = await params;
  const preset = DYNAMIC_PRESETS.find((p) => p.slug === imageTarget);
  if (preset) return <PresetLanding page={preset} />;
  if (
    STUDIO_TOOLS.some((t) => t.id === imageTarget) &&
    getEnabledToolById(imageTarget)
  ) {
    return <Phase4ToolLandingPage toolId={imageTarget} />;
  }
  const { page, tool, meta } = await getPage(params);
  const toolPath = `/${tool.slug}/`;
  const schema = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: tool.name, path: toolPath },
      { name: page.h1, path: meta.path },
    ]),
    buildWebPageJsonLd(meta),
  ];
  return (
    <div className="pdf-tool-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <div className="container-pdftoolkit py-6">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap gap-2 text-sm text-[var(--color-muted)]"
        >
          <Link href="/">Home</Link> / <Link href={toolPath}>{tool.name}</Link>{" "}
          / {page.h1}
        </nav>
        <div className="mx-auto max-w-2xl space-y-4 py-8">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {page.h1}
          </h1>
          <p>{page.description}</p>
          <form
            action={`/workspace/${tool.slug}/`}
            method="get"
            className="space-y-3"
          >
            {page.targetKB ? (
              <input type="hidden" name="target" value={page.targetKB} />
            ) : (
              <label className="block space-y-1 text-sm font-semibold">
                <span>Target per image in KB (10–20,000)</span>
                <input
                  type="number"
                  name="target"
                  required
                  defaultValue={100}
                  min={COMPRESSION_LIMITS.minTargetSizeBytes / DECIMAL_KB}
                  max={COMPRESSION_LIMITS.maxTargetSizeBytes / DECIMAL_KB}
                  step="any"
                  className="block min-h-12 w-full rounded-lg border border-[var(--color-input-border)] px-3 text-base"
                />
              </label>
            )}
            <input type="hidden" name="unit" value="kb" />
            <button className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--color-action)] px-4 font-semibold text-white hover:bg-[var(--color-primary-hover)]">
              Open {tool.name}
              {page.targetKB ? ` at ${page.targetKB} KB` : ""}
              <ArrowRight aria-hidden="true" className="size-5" />
            </button>
          </form>
          <p className="text-sm text-[var(--color-muted)]">
            <UploadLimits toolId={tool.id} />
          </p>
          <p className="text-sm">
            Choose a file in the private workspace. The final size depends on
            your image.
          </p>
        </div>
      </div>
      <section className="pdf-tool-section space-y-4">
        <h2>How to prepare your image</h2>
        <p>{page.example}</p>
        <ol className="list-decimal space-y-2 pl-5">
          {page.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <h2>Check the result</h2>
        <p>{page.check}</p>
        <Link
          className="inline-block underline"
          href="/guides/how-to-resize-images-to-pixel-dimensions/"
        >
          Check pixel dimensions and application photo requirements
        </Link>
        <ImageTargetLinks current={page.slug} />
      </section>
    </div>
  );
}
