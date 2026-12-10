"use client";

import * as React from "react";
import type { AdPlacementId, AdSize } from "@pdftoolkit/types";
import { selectResponsiveAdSizeForContainer } from "@/lib/ads/ad-lifecycle-manager";

export function useResponsiveAd(
  placement: AdPlacementId,
  containerRef: React.RefObject<HTMLElement | null>,
  options?: {
    enabled?: boolean;
    isSizeAvailable?: (size: AdSize) => boolean;
  }
): { containerWidth: number | null; selectedSize: AdSize | null } {
  const enabled = options?.enabled ?? true;
  const isSizeAvailable = options?.isSizeAvailable;
  const [containerWidth, setContainerWidth] = React.useState<number | null>(
    null
  );

  React.useEffect(() => {
    if (!enabled || typeof window === "undefined") return;

    const el = containerRef.current;
    const updateWidth = () => {
      if (el) {
        const rect = el.getBoundingClientRect();
        const isHidden =
          rect.width === 0 || window.getComputedStyle(el).display === "none";
        const width = isHidden ? 0 : Math.floor(rect.width);
        setContainerWidth((prev) => (prev === width ? prev : width));
        return;
      }
      const viewportWidth = Math.floor(window.innerWidth);
      if (viewportWidth > 0) {
        setContainerWidth((prev) =>
          prev === viewportWidth ? prev : viewportWidth
        );
      }
    };

    updateWidth();

    if (el && typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(() => updateWidth());
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, [containerRef, enabled]);

  const selectedSize = React.useMemo(() => {
    if (containerWidth === null) return null;
    return selectResponsiveAdSizeForContainer(
      placement,
      containerWidth,
      isSizeAvailable
    );
  }, [placement, containerWidth, isSizeAvailable]);

  return { containerWidth, selectedSize };
}
