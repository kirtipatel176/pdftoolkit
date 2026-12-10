import { isSafeAdsterraScriptUrl } from "./ad-security";

const loadedScripts = new Set<string>();
const pendingLoads = new Map<string, Promise<void>>();

export interface LoadAdScriptOptions {
  src: string;
  async?: boolean;
  fetchPriority?: "high" | "low" | "auto";
  dataCfAsync?: "false";
  targetElement?: HTMLElement | null;
  reexecuteIfTargetEmpty?: boolean;
}

/**
 * Loads an allowlisted external advertisement script at most once per URL
 * (or re-executes when a container-bound native slot remounts empty after navigation),
 * preventing duplicate injection across React Strict Mode remounts.
 */
export function loadAdScriptOnce(options: LoadAdScriptOptions): Promise<void> {
  if (typeof document === "undefined") {
    return Promise.reject(new Error("Ad scripts require a browser document."));
  }

  if (!isSafeAdsterraScriptUrl(options.src)) {
    return Promise.reject(new Error("Blocked non-allowlisted ad script URL."));
  }

  const existingPromise = pendingLoads.get(options.src);
  if (existingPromise) {
    return existingPromise;
  }

  const shouldReexecuteForEmptyTarget = Boolean(
    options.reexecuteIfTargetEmpty &&
      options.targetElement &&
      options.targetElement.childElementCount === 0
  );

  if (loadedScripts.has(options.src) && !shouldReexecuteForEmptyTarget) {
    return Promise.resolve();
  }

  const existingTag = document.querySelector<HTMLScriptElement>(
    `script[data-adsterra-src="${CSS.escape(options.src)}"]`
  );
  if (existingTag && !shouldReexecuteForEmptyTarget) {
    loadedScripts.add(options.src);
    return Promise.resolve();
  }

  if (existingTag && shouldReexecuteForEmptyTarget) {
    existingTag.remove();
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
