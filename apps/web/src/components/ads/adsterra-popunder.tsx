"use client";

import * as React from "react";
import { ADSTERRA_POPUNDER } from "@pdftoolkit/config";
import { loadAdScriptOnce } from "@/lib/ads/ad-script-loader";
import { canActivatePopunder } from "@/lib/ads/adsterra-provider";

export function AdsterraPopunder({ active }: { active: boolean }) {
  React.useEffect(() => {
    if (!active || !canActivatePopunder()) return;
    loadAdScriptOnce({
      src: ADSTERRA_POPUNDER.scriptUrl,
      async: true,
      dataCfAsync: ADSTERRA_POPUNDER.dataCfAsync,
    }).catch(() => {
      // Fail silently without disrupting navigation or PDF tools
    });
  }, [active]);

  return null;
}
