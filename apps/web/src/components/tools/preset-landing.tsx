import {
  buildBreadcrumbJsonLd,
  buildWebPageJsonLd,
  type PresetPage,
} from "@pdftoolkit/seo";
import { getEnabledToolById, type Rule } from "@pdftoolkit/tool-registry";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Studio } from "../studio/studio";
import { ImageToolWorkspace } from "../workspace/image-tool-workspace";
import { PresetLinks } from "./preset-links";
import { ImageTargetLinks } from "./image-target-links";
import { ToolVisualWalkthrough } from "./tool-visual-walkthrough";

function describe(r: Rule) {
  const size = r.size.join(" × ") + " " + r.unit;
  return [
    r.kind === "general"
      ? size + " starting frame"
      : r.kind === "preferred"
        ? size + " preferred"
        : r.kind === "physical"
          ? size
          : null,
    r.min
      ? r.max
        ? r.min.join(" × ") + " to " + r.max.join(" × ") + " px"
        : "at least " + r.min.join(" × ") + " px"
      : null,
    r.ratio ? "width / height " + r.ratio.join("–") : null,
    r.kb ? "JPG " + r.kb.join("–") + " KB" : null,
  ]
    .filter(Boolean)
    .join(" · ");
}
function requirements(page: PresetPage) {
  const n = page.notice;
  const rows: [string, string][] = [];
  if (n) {
    if (n.photo) rows.push(["Photo", describe(n.photo)]);
    if (n.signature) rows.push(["Signature", describe(n.signature)]);
    if (n.live)
      rows.push([
        "Live photo",
        n.live === "only"
          ? "Capture on the official portal. No saved portrait."
          : "Required on the portal in addition to the upload.",
      ]);
  } else {
    if (page.width)
      rows.push([
        "Frame",
        page.width +
          " × " +
          page.height +
          " " +
          page.unit +
          (page.dpi ? " at " + page.dpi + " DPI" : ""),
      ]);
    if (page.maxKB)
      rows.push([
        "File size",
        page.minKB ? page.label : "Up to " + page.label + " per file",
      ]);
    rows.push(["Output", page.formats.join(", ")]);
  }
  return rows;
}
export function PresetLanding({ page }: { page: PresetPage }) {
  const { slug, toolId, notice: n, group, h1, path, description, title } = page;
  const tool = getEnabledToolById(toolId);
  if (!tool) notFound();
  const parent = "/" + tool.slug + "/";
  const schema = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: tool.name, path: parent },
      { name: h1, path },
    ]),
    buildWebPageJsonLd({ title, description, path }),
  ];
  const image = group === "image";
  const dimensions = group === "dimensions";
  const kind = image
    ? "graphic"
    : dimensions
      ? "avatar"
      : group === "signature" || n?.live === "only"
        ? "signature"
        : "photo";
  return (
    <div className="pdf-tool-page" data-processing-preset={slug}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <div className="container-pdftoolkit py-5">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap gap-2 text-sm text-[var(--color-muted)]"
        >
          <Link href="/">Home</Link> / <Link href={parent}>{tool.name}</Link> /{" "}
          <span aria-current="page">{h1}</span>
        </nav>
        <div className="mx-auto max-w-3xl space-y-2 pt-5 text-center">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {h1}
          </h1>
          <p>{description}</p>
          <p className="text-sm text-[var(--color-muted)]">
            Processed on your device. Your files stay in this tab until you save
            or clear them.
          </p>
        </div>
      </div>
      {image || dimensions ? (
        <ImageToolWorkspace
          key={slug}
          toolId={image ? "compress-image" : "resize-image"}
          preset={slug}
        />
      ) : (
        <Studio key={slug} tool={tool} preset={slug} />
      )}
      {slug === "compress-image-to-50kb" && (
        <form
          action="/workspace/compress-image/"
          method="get"
          className="text-center"
        >
          <input type="hidden" name="target" value="50" />
          <input type="hidden" name="unit" value="kb" />
          <button className="min-h-11 text-sm underline">
            Open a separate 50 KB workspace
          </button>
        </form>
      )}
      <section className="pdf-tool-section space-y-6">
        <div className="space-y-3">
          <h2>How to prepare your {kind}</h2>
          <ToolVisualWalkthrough
            toolId={
              image ? "compress-image" : dimensions ? "resize-image" : toolId
            }
            category={tool.category}
            steps={page.steps.slice(0, 3).map((text, idx) => ({
              title:
                idx === 0
                  ? `Select ${kind}`
                  : idx === 1
                    ? image
                      ? "Set target size"
                      : "Crop and resize"
                    : `Download ${kind}`,
              text,
            }))}
          />
        </div>
        <div className="space-y-3">
          <h2>{n ? n.name + " requirements" : "Preset settings"}</h2>
          <table className="w-full text-left text-sm">
            <tbody>
              {requirements(page).map(([k, v]) => (
                <tr key={k} className="border-b border-[var(--color-border)]">
                  <th scope="row" className="py-2 pr-3">
                    {k}
                  </th>
                  <td className="py-2">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {n && (
            <p className="text-sm">
              <a
                className="underline"
                href={n.url}
                target="_blank"
                rel="noreferrer"
              >
                {n.authority} · {n.version || "Official instructions"}
              </a>
              {n.supplement && (
                <>
                  {" "}
                  ·{" "}
                  <a
                    className="underline"
                    href={n.supplement}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Additional upload guidance
                  </a>
                </>
              )}{" "}
              · Checked {n.checked}
            </p>
          )}
        </div>
        {n?.photo && <p>{n.photo.guidance}</p>}
        {n?.signature && <p>{n.signature.guidance}</p>}
        <h2>Common questions and fixes</h2>
        {page.faqs.map((f) => (
          <div key={f.question}>
            <h3 className="font-semibold">{f.question}</h3>
            <p>{f.answer}</p>
          </div>
        ))}
        {dimensions ? (
          <p>
            If a side is shorter than expected, check that Fill is selected and
            upscaling is allowed.
          </p>
        ) : page.maxKB ? (
          <p>
            One KB here is 1,000 bytes. If the result is too large, trim unused
            margins or adjust JPG quality. If a minimum applies, try a more
            detailed original. Inspect the result before submitting.
          </p>
        ) : (
          <p>
            Print at 100% and turn off automatic scaling. Check both sides with
            a ruler.
          </p>
        )}
        <nav aria-label="Related tools" className="flex flex-wrap gap-4">
          {page.related
            .map((id) => getEnabledToolById(id))
            .map(
              (t) =>
                t && (
                  <Link
                    prefetch={false}
                    className="font-semibold underline"
                    key={t.id}
                    href={"/" + t.slug + "/"}
                  >
                    {t.name}
                  </Link>
                ),
            )}
        </nav>
        {image && <ImageTargetLinks current={slug} />}
      </section>
      <PresetLinks toolId={toolId} current={page} />
    </div>
  );
}
