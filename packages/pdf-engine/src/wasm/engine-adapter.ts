import { PDFLoadError } from "../core/pdf-loader";
import { QPDF_WASM_CAPABILITIES, type PdfEngineCapabilities } from "./engine-capabilities";
import { runIsolatedQpdf } from "./wasm-loader";

export interface QpdfJsonInspection {
  pdfVersion: string;
  pageCount: number;
  hasAcroForm: boolean;
  hasOutlines: boolean;
  attachmentNames: string[];
  encrypted: boolean;
  encryptionParameters: {
    V: number;
    R: number;
    bits: number;
    method: string;
    streamMethod: string;
    stringMethod: string;
    fileMethod: string;
  };
  capabilities: {
    printHigh: boolean;
    printLow: boolean;
    extract: boolean;
    modify: boolean;
    modifyAnnotations: boolean;
    modifyAssembly: boolean;
    modifyForms: boolean;
    modifyOther: boolean;
  };
  imageObjectsCount: number;
  fontObjectsCount: number;
  totalObjectsCount: number;
  estimatedImageStreamBytes: number;
  estimatedContentStreamBytes: number;
}

export interface QpdfStructuralOptimizeOptions {
  objectStreams?: boolean;
  compressStreams?: boolean;
  recompressFlate?: boolean;
  compressionLevel?: number;
  removeUnreferencedResources?: boolean;
  removeAttachments?: boolean;
  linearize?: boolean;
  password?: string;
  signal?: AbortSignal;
}

export interface QpdfEncryptPermissions {
  print?: "full" | "low" | "none";
  extract?: boolean;
  modify?: "none" | "assembly" | "form" | "annotate" | "all";
  annotate?: boolean;
  form?: boolean;
  assemble?: boolean;
}

export interface QpdfEncryptOptions {
  userPassword: string;
  ownerPassword: string;
  bits?: 256;
  permissions?: QpdfEncryptPermissions;
  cleartextMetadata?: boolean;
  signal?: AbortSignal;
}

export class QpdfEngineAdapter {
  static getCapabilities(): PdfEngineCapabilities {
    return QPDF_WASM_CAPABILITIES;
  }

  static async checkIntegrity(
    bytes: Uint8Array,
    password?: string,
    signal?: AbortSignal
  ): Promise<{ valid: boolean; exitCode: number; summary: string }> {
    const args: string[] = [];
    if (password !== undefined) {
      args.push(`--password=${password}`);
    }
    args.push("--check", "/input.pdf");

    const res = await runIsolatedQpdf({
      inputFiles: [{ path: "/input.pdf", bytes }],
      args,
      signal,
    });

    // Exit code 0 = clean, 3 = warnings only (still valid PDF)
    const valid = res.exitCode === 0 || res.exitCode === 3;
    return {
      valid,
      exitCode: res.exitCode,
      summary: (res.stderr || res.stdout).trim(),
    };
  }

  static async inspectJson(
    bytes: Uint8Array,
    password?: string,
    signal?: AbortSignal
  ): Promise<QpdfJsonInspection> {
    const args: string[] = [];
    if (password !== undefined) {
      args.push(`--password=${password}`);
    }
    args.push("--json", "/input.pdf");

    const res = await runIsolatedQpdf({
      inputFiles: [{ path: "/input.pdf", bytes }],
      args,
      signal,
    });

    if (res.exitCode !== 0 && res.exitCode !== 3) {
      const lowerErr = res.stderr.toLowerCase();
      if (lowerErr.includes("invalid password")) {
        throw new PDFLoadError("INVALID_PDF_PASSWORD", "Incorrect PDF password.");
      }
      throw new PDFLoadError(
        "PDF_LOAD_FAILED",
        "Could not inspect PDF document structure."
      );
    }

    const parsed = JSON.parse(res.stdout) as {
      pages?: unknown[];
      acroform?: { hasacroform?: boolean };
      outlines?: unknown[];
      attachments?: Record<string, unknown>;
      encrypt?: {
        encrypted?: boolean;
        capabilities?: Record<string, boolean>;
        parameters?: Record<string, unknown>;
      };
      qpdf?: Array<Record<string, unknown>>;
    };

    const metaEntry = parsed.qpdf?.[0] as { pdfversion?: string } | undefined;
    const objectsMap = parsed.qpdf?.[1] ?? {};
    let imageObjectsCount = 0;
    let fontObjectsCount = 0;
    let totalObjectsCount = 0;
    let estimatedImageStreamBytes = 0;
    let estimatedContentStreamBytes = 0;

    for (const [key, entry] of Object.entries(objectsMap)) {
      if (!key.startsWith("obj:")) continue;
      totalObjectsCount++;
      const obj = entry as {
        value?: Record<string, unknown>;
        stream?: { dict?: Record<string, unknown> };
      };
      const dict = obj.stream?.dict ?? obj.value;
      if (!dict) continue;

      if (dict["/Subtype"] === "/Image") {
        imageObjectsCount++;
        const len = Number(dict["/Length"] ?? 0);
        if (Number.isFinite(len) && len > 0) estimatedImageStreamBytes += len;
      } else if (dict["/Type"] === "/Font") {
        fontObjectsCount++;
      } else if (obj.stream?.dict && typeof obj.stream.dict["/Length"] === "number") {
        estimatedContentStreamBytes += obj.stream.dict["/Length"];
      }
    }

    const encParams = parsed.encrypt?.parameters ?? {};
    const caps = parsed.encrypt?.capabilities ?? {};

    return {
      pdfVersion: String(metaEntry?.pdfversion ?? "1.7"),
      pageCount: Array.isArray(parsed.pages) ? parsed.pages.length : 0,
      hasAcroForm: Boolean(parsed.acroform?.hasacroform),
      hasOutlines: Array.isArray(parsed.outlines) && parsed.outlines.length > 0,
      attachmentNames: parsed.attachments ? Object.keys(parsed.attachments) : [],
      encrypted: Boolean(parsed.encrypt?.encrypted),
      encryptionParameters: {
        V: Number(encParams.V ?? 0),
        R: Number(encParams.R ?? 0),
        bits: Number(encParams.bits ?? 0),
        method: String(encParams.method ?? "none"),
        streamMethod: String(encParams.streammethod ?? "none"),
        stringMethod: String(encParams.stringmethod ?? "none"),
        fileMethod: String(encParams.filemethod ?? "none"),
      },
      capabilities: {
        printHigh: Boolean(caps.printhigh ?? true),
        printLow: Boolean(caps.printlow ?? true),
        extract: Boolean(caps.extract ?? true),
        modify: Boolean(caps.modify ?? true),
        modifyAnnotations: Boolean(caps.modifyannotations ?? true),
        modifyAssembly: Boolean(caps.modifyassembly ?? true),
        modifyForms: Boolean(caps.modifyforms ?? true),
        modifyOther: Boolean(caps.modifyother ?? true),
      },
      imageObjectsCount,
      fontObjectsCount,
      totalObjectsCount,
      estimatedImageStreamBytes,
      estimatedContentStreamBytes,
    };
  }

  static async optimizeStructure(
    bytes: Uint8Array,
    options: QpdfStructuralOptimizeOptions = {}
  ): Promise<{ bytes: Uint8Array; warnings: string[] }> {
    const args: string[] = [];
    if (options.password !== undefined) {
      args.push(`--password=${options.password}`);
    }
    args.push("/input.pdf");

    args.push(
      options.objectStreams === false
        ? "--object-streams=disable"
        : "--object-streams=generate"
    );
    args.push(
      options.compressStreams === false
        ? "--compress-streams=n"
        : "--compress-streams=y"
    );
    if (options.recompressFlate !== false) {
      args.push("--recompress-flate");
    }
    const level = Math.min(9, Math.max(1, Math.round(options.compressionLevel ?? 9)));
    args.push(`--compression-level=${level}`);

    if (options.removeUnreferencedResources !== false) {
      args.push("--remove-unreferenced-resources=yes");
    }
    if (options.linearize) {
      args.push("--linearize");
    }
    args.push("--", "/output.pdf");

    const res = await runIsolatedQpdf({
      inputFiles: [{ path: "/input.pdf", bytes }],
      args,
      outputPath: "/output.pdf",
      signal: options.signal,
    });

    if ((res.exitCode !== 0 && res.exitCode !== 3) || !res.outputBytes) {
      throw new PDFLoadError(
        "PDF_COMPRESSION_FAILED",
        "Structural PDF optimization failed."
      );
    }

    const warnings: string[] = [];
    if (res.exitCode === 3 && res.stderr.trim()) {
      warnings.push("Document contained minor structural warnings that were normalized.");
    }

    return { bytes: res.outputBytes, warnings };
  }

  static async encrypt(
    bytes: Uint8Array,
    options: QpdfEncryptOptions
  ): Promise<Uint8Array> {
    const perms = options.permissions ?? {};
    const printMode = perms.print ?? "none";
    const extractFlag = perms.extract ? "y" : "n";
    const modifyMode = perms.modify ?? "none";

    const args: string[] = [
      "/input.pdf",
      "--encrypt",
      `--user-password=${options.userPassword}`,
      `--owner-password=${options.ownerPassword}`,
      `--bits=${options.bits ?? 256}`,
      `--print=${printMode}`,
      `--extract=${extractFlag}`,
      `--modify=${modifyMode}`,
    ];

    if (perms.annotate !== undefined) {
      args.push(`--annotate=${perms.annotate ? "y" : "n"}`);
    }
    if (perms.form !== undefined) {
      args.push(`--form=${perms.form ? "y" : "n"}`);
    }
    if (perms.assemble !== undefined) {
      args.push(`--assemble=${perms.assemble ? "y" : "n"}`);
    }
    if (options.cleartextMetadata) {
      args.push("--cleartext-metadata");
    }

    args.push("--", "/output.pdf");

    const res = await runIsolatedQpdf({
      inputFiles: [{ path: "/input.pdf", bytes }],
      args,
      outputPath: "/output.pdf",
      signal: options.signal,
    });

    if ((res.exitCode !== 0 && res.exitCode !== 3) || !res.outputBytes) {
      throw new PDFLoadError(
        "PDF_ENCRYPTION_FAILED",
        "Could not encrypt PDF with AES-256 protection."
      );
    }

    return res.outputBytes;
  }

  static async decrypt(
    bytes: Uint8Array,
    password: string,
    signal?: AbortSignal
  ): Promise<Uint8Array> {
    const res = await runIsolatedQpdf({
      inputFiles: [{ path: "/input.pdf", bytes }],
      args: [`--password=${password}`, "--decrypt", "/input.pdf", "/output.pdf"],
      outputPath: "/output.pdf",
      signal,
    });

    if (res.exitCode !== 0 && res.exitCode !== 3) {
      const errLower = res.stderr.toLowerCase();
      if (errLower.includes("invalid password")) {
        throw new PDFLoadError(
          "INVALID_PDF_PASSWORD",
          "The entered password could not unlock this PDF."
        );
      }
      if (
        errLower.includes("security handler") ||
        errLower.includes("unsupported") ||
        errLower.includes("pkcs")
      ) {
        throw new PDFLoadError(
          "UNSUPPORTED_ENCRYPTION",
          "This PDF uses an unsupported or DRM encryption handler."
        );
      }
      throw new PDFLoadError(
        "PDF_DECRYPTION_FAILED",
        "Could not decrypt this PDF document."
      );
    }

    if (!res.outputBytes) {
      throw new PDFLoadError(
        "PDF_DECRYPTION_FAILED",
        "Decryption did not produce an output PDF."
      );
    }

    return res.outputBytes;
  }
}
