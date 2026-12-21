import Link from "next/link";
import { IMAGE_TARGET_PAGES } from "@pdftoolkit/seo";
import { getEnabledToolById } from "@pdftoolkit/tool-registry";

export function ImageTargetLinks({ current }: { current?: string }) {
  return (
    <nav
      aria-label="Image file size guides"
      className="mt-5 flex flex-wrap gap-2"
    >
      {IMAGE_TARGET_PAGES.filter(
        (p) => p.slug !== current && getEnabledToolById(p.toolId),
      ).map((p) => (
        <Link
          key={p.slug}
          href={`/${p.slug}/`}
          className="inline-flex min-h-11 items-center rounded-lg border border-[var(--color-border)] px-3 text-sm font-medium hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
        >
          {p.h1}
        </Link>
      ))}
    </nav>
  );
}
