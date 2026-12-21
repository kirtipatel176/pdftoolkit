import type { ProcessingErrorCode } from "@pdftoolkit/types";

export class PDFLoadError extends Error {
  constructor(
    public readonly code: ProcessingErrorCode,
    message: string,
  ) {
    super(message);
  }
}

export interface QpdfFileSystem {
  writeFile: (path: string, data: Uint8Array | string) => void;
  readFile: (path: string) => Uint8Array;
  unlink: (path: string) => void;
  streams?: Array<{
    tty?: {
      Ea?: {
        eb?: (tty: unknown, ch: number | null) => void;
        fsync?: (tty: unknown) => void;
      };
    };
  }>;
}

export interface QpdfRuntimeInstance {
  callMain: (args: string[]) => number;
  FS: QpdfFileSystem;
}

type QpdfModuleFactory = (
  options: Record<string, unknown>,
) => Promise<QpdfRuntimeInstance>;

let cachedFactoryPromise: Promise<QpdfModuleFactory> | null = null;
let cachedWasmUrl: string | null = null;
let configuredBrowserOrigin: string | null = null;

export function setQpdfBrowserOrigin(origin: string): void {
  if (origin && origin !== "null") {
    configuredBrowserOrigin = origin;
  }
}

interface NodeProcessLike {
  versions?: { node?: string };
  cwd?: () => string;
}

function getNodeProcess(): NodeProcessLike | undefined {
  return (globalThis as { process?: NodeProcessLike }).process;
}

function getBrowserBaseOrigin(): string {
  if (configuredBrowserOrigin) return configuredBrowserOrigin;
  if (
    typeof window !== "undefined" &&
    window.location?.origin &&
    window.location.origin !== "null"
  ) {
    return window.location.origin;
  }
  if (
    typeof self !== "undefined" &&
    self.location?.origin &&
    self.location.origin !== "null"
  ) {
    return self.location.origin;
  }
  return "";
}

function isNodeEnvironment(): boolean {
  const proc = getNodeProcess();
  return (
    typeof proc === "object" &&
    typeof proc.versions === "object" &&
    typeof proc.versions.node === "string" &&
    typeof window === "undefined"
  );
}

async function resolveNodeFactoryAndWasmPath(): Promise<{
  factory: QpdfModuleFactory;
  wasmPath: string;
}> {
  // Dynamic string prevents static bundlers (Turbopack/Webpack) from bundling Node builtins into client chunks.
  const nodeModuleId = "node:" + "module";
  const nodeFsId = "node:" + "fs";
  const nodePathId = "node:" + "path";

  const mod = (await import(/* webpackIgnore: true */ nodeModuleId)) as {
    createRequire: (
      url: string,
    ) => ((id: string) => unknown) & { resolve: (id: string) => string };
  };
  const fs = (await import(/* webpackIgnore: true */ nodeFsId)) as {
    existsSync: (p: string) => boolean;
  };
  const path = (await import(/* webpackIgnore: true */ nodePathId)) as {
    resolve: (...segments: string[]) => string;
    dirname: (p: string) => string;
  };

  const cwd = getNodeProcess()?.cwd?.() ?? ".";
  const req = mod.createRequire(path.resolve(cwd, "package.json"));
  let qpdfJsPath: string;
  let qpdfWasmPath: string;

  try {
    qpdfJsPath = req.resolve("@neslinesli93/qpdf-wasm");
    qpdfWasmPath = path.resolve(path.dirname(qpdfJsPath), "qpdf.wasm");
  } catch {
    const candidateJs = path.resolve(
      cwd,
      "packages/pdf-engine/node_modules/@neslinesli93/qpdf-wasm/dist/qpdf.js",
    );
    const candidateWasm = path.resolve(
      cwd,
      "packages/pdf-engine/node_modules/@neslinesli93/qpdf-wasm/dist/qpdf.wasm",
    );
    if (!fs.existsSync(candidateJs) || !fs.existsSync(candidateWasm)) {
      throw new PDFLoadError(
        "WASM_INITIALIZATION_FAILED",
        "Could not locate QPDF WASM assets in the current environment.",
      );
    }
    qpdfJsPath = candidateJs;
    qpdfWasmPath = candidateWasm;
  }

  const loaded = req(qpdfJsPath) as
    QpdfModuleFactory | { default: QpdfModuleFactory };
  const factory = typeof loaded === "function" ? loaded : loaded.default;
  return { factory, wasmPath: qpdfWasmPath };
}

async function loadQpdfResources(): Promise<{
  factory: QpdfModuleFactory;
  wasmUrl: string;
}> {
  if (!cachedFactoryPromise || !cachedWasmUrl) {
    if (isNodeEnvironment()) {
      const nodeRes = await resolveNodeFactoryAndWasmPath();
      cachedFactoryPromise = Promise.resolve(nodeRes.factory);
      cachedWasmUrl = nodeRes.wasmPath;
    } else {
      const origin = getBrowserBaseOrigin();
      const jsUrl = `${origin}/wasm/qpdf.mjs`;
      const wasmUrl = `${origin}/wasm/qpdf.wasm`;

      cachedFactoryPromise = (
        import(/* webpackIgnore: true */ jsUrl) as Promise<{
          default?: QpdfModuleFactory;
        }>
      ).then((m) => {
        if (typeof m.default !== "function") {
          throw new PDFLoadError(
            "WASM_INITIALIZATION_FAILED",
            "Browser QPDF WASM loader did not export a factory function.",
          );
        }
        return m.default;
      });
      cachedWasmUrl = wasmUrl;
    }
  }

  const factory = await cachedFactoryPromise;
  return { factory, wasmUrl: cachedWasmUrl };
}

export interface QpdfCommandResult {
  exitCode: number;
  stdout: string;
  stderr: string;
  outputBytes?: Uint8Array;
}

/**
 * Runs an isolated QPDF WASM invocation using a cached compiled WebAssembly.Module
 * so each command starts with a clean virtual filesystem and logger state.
 */
export async function runIsolatedQpdf(params: {
  inputFiles?: readonly { path: string; bytes: Uint8Array }[];
  args: string[];
  outputPath?: string;
  signal?: AbortSignal;
}): Promise<QpdfCommandResult> {
  if (params.signal?.aborted) {
    throw new PDFLoadError("PROCESSING_CANCELLED", "Operation cancelled.");
  }

  let factory: QpdfModuleFactory;
  let wasmUrl: string;

  try {
    ({ factory, wasmUrl } = await loadQpdfResources());
  } catch (err) {
    // Allow retry if transient load failed
    cachedFactoryPromise = null;
    cachedWasmUrl = null;
    if (err instanceof PDFLoadError) throw err;
    throw new PDFLoadError(
      "WASM_INITIALIZATION_FAILED",
      "Could not initialize the browser PDF WebAssembly engine.",
    );
  }

  if (params.signal?.aborted) {
    throw new PDFLoadError("PROCESSING_CANCELLED", "Operation cancelled.");
  }

  const instance = await factory({
    noInitialRun: true,
    locateFile: () => wasmUrl,
  });

  const stdoutBytes: number[] = [];
  const stderrBytes: number[] = [];

  if (instance.FS.streams?.[1]?.tty?.Ea) {
    instance.FS.streams[1].tty.Ea.eb = (_tty, ch) => {
      if (ch !== null && ch !== undefined) stdoutBytes.push(ch);
    };
    instance.FS.streams[1].tty.Ea.fsync = () => {};
  }
  if (instance.FS.streams?.[2]?.tty?.Ea) {
    instance.FS.streams[2].tty.Ea.eb = (_tty, ch) => {
      if (ch !== null && ch !== undefined) stderrBytes.push(ch);
    };
    instance.FS.streams[2].tty.Ea.fsync = () => {};
  }

  const writtenPaths: string[] = [];
  try {
    for (const file of params.inputFiles ?? []) {
      instance.FS.writeFile(file.path, file.bytes);
      writtenPaths.push(file.path);
    }

    const exitCode = instance.callMain([...params.args]);

    let outputBytes: Uint8Array | undefined;
    if (params.outputPath) {
      try {
        const rawOut = instance.FS.readFile(params.outputPath);
        outputBytes = new Uint8Array(rawOut);
        writtenPaths.push(params.outputPath);
      } catch {
        outputBytes = undefined;
      }
    }

    const decoder = new TextDecoder();
    return {
      exitCode,
      stdout: decoder.decode(new Uint8Array(stdoutBytes)),
      stderr: decoder.decode(new Uint8Array(stderrBytes)),
      outputBytes,
    };
  } finally {
    for (const p of writtenPaths) {
      try {
        instance.FS.unlink(p);
      } catch {
        // Ignore cleanup errors for nonexistent temp paths
      }
    }
  }
}

export function resetWasmLoaderCacheForTests(): void {
  cachedFactoryPromise = null;
  cachedWasmUrl = null;
}
