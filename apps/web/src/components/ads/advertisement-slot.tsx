"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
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
  const pathname = usePathname();
  return (
    <AdvertisementErrorBoundary key={`${placement}:${pathname ?? ""}`}>
      <ResponsiveAdvertisement placement={placement} className={className} />
    </AdvertisementErrorBoundary>
  );
}
