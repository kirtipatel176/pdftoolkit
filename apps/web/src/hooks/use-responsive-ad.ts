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
  const [containerWidth, setContainerWidth] = React.useState(0);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!enabled || !el) return;
    const updateWidth = () => {
      setContainerWidth(Math.floor(el.getBoundingClientRect().width));
    };

    updateWidth();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(() => updateWidth());
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, [containerRef, enabled]);

  const selectedSize = React.useMemo(() => {
    if (!enabled) return null;
    return selectResponsiveAdSizeForContainer(
      placement,
      containerWidth,
      isSizeAvailable
    );
  }, [placement, containerWidth, enabled, isSizeAvailable]);

  return { containerWidth, selectedSize };
}
