import { DIRECT_SPONSOR } from "@pdftoolkit/config";
import type { AdPlacementId } from "@pdftoolkit/types";

export function DirectSponsor({ placement }: { placement: AdPlacementId }) {
  if (!DIRECT_SPONSOR.name || !DIRECT_SPONSOR.url) return null;

  let url: URL;
  try {
    url = new URL(DIRECT_SPONSOR.url);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password) return null;

  return (
    <aside
      aria-label="Sponsored"
      data-ad-placement={placement}
      className="mx-auto flex w-full max-w-[720px] flex-wrap items-center gap-x-4 gap-y-2 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3"
    >
      <span className="text-xs font-medium text-[var(--color-muted)]">Sponsored</span>
      <a
        href={url.href}
        target="_blank"
        rel="noopener noreferrer nofollow sponsored"
        className="text-sm font-semibold text-[var(--color-heading)] underline underline-offset-4"
      >
        {DIRECT_SPONSOR.name} (opens in a new tab)
      </a>
    </aside>
  );
}
