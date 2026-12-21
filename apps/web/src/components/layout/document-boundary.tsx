"use client";

import { useState, useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AppChrome } from "./app-chrome";
import { AdvertisementProvider } from "../ads/advertisement-provider";
import {
  GoogleAnalytics,
  GoogleTagManagerNoScript,
} from "../analytics/google-analytics";

// A Next client transition cannot replace the document's CSP or unload an
// already running third-party script. Never mount a picker across that boundary.
export function DocumentBoundary({
  presets,
  children,
}: {
  presets: string[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  const privatePage = presets.includes(
    pathname.endsWith("/") ? pathname : pathname + "/",
  );
  const [initial] = useState(privatePage);
  useEffect(() => {
    if (initial !== privatePage) window.location.reload();
  }, [initial, privatePage]);
  if (initial !== privatePage) return null;
  if (privatePage) return <AppChrome>{children}</AppChrome>;
  return (
    <>
      <GoogleTagManagerNoScript />
      <GoogleAnalytics />
      <AdvertisementProvider>
        <AppChrome>{children}</AppChrome>
      </AdvertisementProvider>
    </>
  );
}
