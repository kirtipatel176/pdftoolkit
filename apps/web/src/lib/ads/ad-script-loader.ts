import { isSafeAdsterraScriptUrl } from "./ad-security";

const loadedScripts = new Set<string>();
const pendingLoads = new Map<string, Promise<void>>();
const targetLoads = new WeakMap<HTMLElement, Map<string, Promise<void>>>();

export interface LoadAdScriptOptions {
  src: string;
  async?: boolean;
  fetchPriority?: "high" | "low" | "auto";
  dataCfAsync?: "false";
  targetElement?: HTMLElement | null;
}

/**
 * Loads an allowlisted script once per target, or once per page for global units.
 */
export function loadAdScriptOnce(options: LoadAdScriptOptions): Promise<void> {
  if (typeof document === "undefined") {
    return Promise.reject(new Error("Ad scripts require a browser document."));
  }

  if (!isSafeAdsterraScriptUrl(options.src)) {
    return Promise.reject(new Error("Blocked non-allowlisted ad script URL."));
  }

  const target = options.targetElement;
  let loads = pendingLoads;
  if (target) {
    loads = targetLoads.get(target) ?? new Map();
    targetLoads.set(target, loads);
  } else if (loadedScripts.has(options.src)) {
    return Promise.resolve();
  }
  const existing = loads.get(options.src);
  if (existing) return existing;

  const promise = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = options.src;
    script.async = options.async ?? true;
    script.setAttribute("data-adsterra-src", options.src);
    if (options.dataCfAsync) {
      script.setAttribute("data-cfasync", options.dataCfAsync);
    }
    if (options.fetchPriority) {
      script.setAttribute("fetchpriority", options.fetchPriority);
    }

    script.onload = () => {
      if (!target) {
        loadedScripts.add(options.src);
        loads.delete(options.src);
      }
      resolve();
    };

    script.onerror = () => {
      loads.delete(options.src);
      script.remove();
      reject(new Error("Failed to load advertisement script."));
    };

    const host = options.targetElement ?? document.body ?? document.head;
    host.appendChild(script);
  });

  loads.set(options.src, promise);
  return promise;
}

export function resetAdScriptLoaderForTests(): void {
  loadedScripts.clear();
  pendingLoads.clear();
}
