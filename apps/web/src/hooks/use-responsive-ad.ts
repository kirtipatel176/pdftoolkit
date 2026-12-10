"use client";

import * as React from "react";
import type { AdPlacementId, AdSize } from "@pdftoolkit/types";
import { selectResponsiveAdSizeForContainer } from "@/lib/ads/ad-lifecycle-manager";

export function useResponsiveAd(
  placement: AdPlacementId,
  containerRef: React.RefObject<HTMLElement | null>
): { containerWidth: number | null; selectedSize: AdSize | null } {
  const [containerWidth, setContainerWidth] = React.useState<number | null>(
    null
  );

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof window === "undefined") return;

    const updateWidth = () => {
      const width = Math.floor(el.getBoundingClientRect().width);
      if (width > 0) {
        setContainerWidth((prev) => (prev === width ? prev : width));
      }
    };

    updateWidth();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(() => updateWidth());
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, [containerRef]);

  const selectedSize = React.useMemo(() => {
    if (containerWidth === null) return null;
    return selectResponsiveAdSizeForContainer(placement, containerWidth);
  }, [placement, containerWidth]);

  return { containerWidth, selectedSize };
}
