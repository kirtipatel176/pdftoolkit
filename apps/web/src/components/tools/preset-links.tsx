import { PRESET_CATALOG, presetHref, type PresetPage } from "@pdftoolkit/seo";
import { getEnabledToolById, notices } from "@pdftoolkit/tool-registry";
import Link from "next/link";

const chip =
  "inline-flex min-h-11 items-center rounded-lg border border-[var(--color-border)] bg-white px-3 py-2 text-sm font-medium hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] aria-[current=page]:bg-[var(--color-primary-light)] aria-[current=page]:text-[var(--color-primary-hover)]";

export function PresetLinks({
  toolId,
  current,
}: {
  toolId: string;
  current?: PresetPage;
}) {
  const list = PRESET_CATALOG.filter((p) => p.toolId === toolId);
  if (!list.length || !getEnabledToolById(toolId)) return null;
  const exams = toolId === "exam-photo-signature-resizer";
  const title = exams
    ? "Find your exam or application"
    : toolId === "signature-resizer"
      ? "Signature sizes and upload ranges"
      : toolId === "passport-size-photo-maker"
        ? "Photo sizes for printing and uploading"
        : toolId === "resize-image"
          ? "Exact image dimensions"
          : "Target file sizes";
  const shown = current ? list.filter((p) => p.standalone) : list;
  return (
    <section id="preset-links" className="pdf-tool-section space-y-3">
      <h2>{title}</h2>
      {exams && (
        <p>
          Choose the notice that matches your application. For other years,
          check your own instructions and use custom settings.
        </p>
      )}
      <nav aria-label={title} className="flex flex-wrap gap-2">
        {shown.map((p) => (
          <Link
            prefetch={false}
            key={p.slug}
            href={presetHref(p)}
            aria-current={current?.slug === p.slug ? "page" : undefined}
            className={chip}
            title={p.title}
          >
            {exams
              ? p.standalone
                ? p.h1
                : "GPSC · custom settings"
              : p.group === "pdf" || p.group === "image"
                ? "Compress to " + p.label
                : p.label}
          </Link>
        ))}
        <Link
          prefetch={false}
          href={"/workspace/" + toolId + "/"}
          className={chip}
        >
          Custom settings
        </Link>
      </nav>
      {exams && !current && (
        <>
          <p>
            For GPSC, check the{" "}
            <a className="underline" href="https://gpsc.gujarat.gov.in/">
              Gujarat Public Service Commission notices
            </a>{" "}
            before entering dimensions. The general OJAS preset may differ.
          </p>
          <details>
            <summary className="cursor-pointer py-2 font-semibold">
              More applications with manual settings
            </summary>
            <div className="flex flex-wrap gap-2">
              {notices
                .filter(
                  (n) =>
                    n.type === "exam" &&
                    n.status === "manual" &&
                    n.name !== "GPSC",
                )
                .map((n) => (
                  <a
                    key={n.name}
                    className={chip}
                    href={
                      "/workspace/exam-photo-signature-resizer/?application=" +
                      encodeURIComponent(n.name)
                    }
                  >
                    {n.name}
                  </a>
                ))}
            </div>
          </details>
        </>
      )}
      {!exams && getEnabledToolById("exam-photo-signature-resizer") && (
        <Link
          prefetch={false}
          href="/exam-photo-signature-resizer/#preset-links"
          className="inline-block py-2 font-semibold underline"
        >
          Find exam photo and signature requirements
        </Link>
      )}
    </section>
  );
}
