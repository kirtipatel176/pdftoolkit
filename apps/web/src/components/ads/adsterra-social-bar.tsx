"use client";

import * as React from "react";
import { ADSTERRA_SOCIAL_BAR } from "@pdftoolkit/config";
import { loadAdScriptOnce } from "@/lib/ads/ad-script-loader";
import { canActivateSocialBar } from "@/lib/ads/adsterra-provider";

export function AdsterraSocialBar({ active }: { active: boolean }) {
  React.useEffect(() => {
    if (!active || !canActivateSocialBar()) return;
    loadAdScriptOnce({
      src: ADSTERRA_SOCIAL_BAR.scriptUrl,
      async: true,
      dataCfAsync: ADSTERRA_SOCIAL_BAR.dataCfAsync,
    }).catch(() => {
      // Fail silently without disrupting navigation or PDF tools
    });
  }, [active]);

  return null;
}
