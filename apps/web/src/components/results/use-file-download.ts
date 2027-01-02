"use client";

import { useEffect, useState } from "react";

type DownloadState = "ready" | "requested" | "failed" | "expired";

// Each result is keyed by job ID. Its workspace owns the URL until cleanup.
export function useFileDownload(expiresAt: number) {
  const [state, setState] = useState<DownloadState>("ready");
  useEffect(() => {
    const timer = window.setTimeout(
      () => setState("expired"),
      Math.max(0, expiresAt - Date.now()),
    );
    return () => window.clearTimeout(timer);
  }, [expiresAt]);

  function save(start: () => boolean): boolean {
    // A suspended tab may resume before the expiry timer has fired.
    if (Date.now() >= expiresAt) {
      setState("expired");
      return false;
    }
    // Keep the browser download synchronous with the user's click.
    try {
      const requested = start();
      setState(requested ? "requested" : "failed");
      return requested;
    } catch {
      // Preparing an optional archive can hit the output or memory limit.
      setState("failed");
      return false;
    }
  }

  return { state, save };
}
