"use client";

import * as React from "react";
import type { AdPlacementId } from "@pdftoolkit/types";
import { AdvertisementErrorBoundary } from "./advertisement-error-boundary";
import { ResponsiveAdvertisement } from "./responsive-advertisement";

export { AdvertisementErrorBoundary };

interface AdvertisementSlotProps {
  placement: AdPlacementId;
  className?: string;
}

export function AdvertisementSlot({
  placement,
  className = "",
}: AdvertisementSlotProps) {
  return (
    <AdvertisementErrorBoundary>
      <ResponsiveAdvertisement placement={placement} className={className} />
    </AdvertisementErrorBoundary>
  );
}
