import { isSafeAdsterraScriptUrl } from "./ad-security";

const loadedScripts = new Set<string>();
const pendingLoads = new Map<string, Promise<void>>();

export interface LoadAdScriptOptions {
  src: string;
  async?: boolean;
  fetchPriority?: "high" | "low" | "auto";
  dataCfAsync?: "false";
  targetElement?: HTMLElement | null;
}

/**
 * Loads an allowlisted external advertisement script at most once per URL,
 * preventing duplicate injection across React Strict Mode remounts and route changes.
 */
export function loadAdScriptOnce(options: LoadAdScriptOptions): Promise<void> {
  if (typeof document === "undefined") {
    return Promise.reject(new Error("Ad scripts require a browser document."));
  }

  if (!isSafeAdsterraScriptUrl(options.src)) {
    return Promise.reject(new Error("Blocked non-allowlisted ad script URL."));
  }

  if (loadedScripts.has(options.src)) {
    return Promise.resolve();
  }

  const existingPromise = pendingLoads.get(options.src);
  if (existingPromise) {
    return existingPromise;
  }

  const existingTag = document.querySelector<HTMLScriptElement>(
    `script[data-adsterra-src="${CSS.escape(options.src)}"]`
  );
  if (existingTag) {
    loadedScripts.add(options.src);
    return Promise.resolve();
  }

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
      loadedScripts.add(options.src);
      pendingLoads.delete(options.src);
      resolve();
    };

    script.onerror = () => {
      pendingLoads.delete(options.src);
      script.remove();
      reject(new Error("Failed to load advertisement script."));
    };

    const host = options.targetElement ?? document.body ?? document.head;
    host.appendChild(script);
  });

  pendingLoads.set(options.src, promise);
  return promise;
}

export function resetAdScriptLoaderForTests(): void {
  loadedScripts.clear();
  pendingLoads.clear();
}
