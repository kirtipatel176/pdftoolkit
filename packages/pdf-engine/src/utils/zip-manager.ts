import { zipSync } from "fflate";
import { GLOBAL_PROCESSING_LIMITS } from "@pdftoolkit/config";
import { FilenameSanitizer } from "@pdftoolkit/validation-engine";
import type { PDFGeneratedFile } from "../core/pdf-types";
import { PDFLoadError } from "../core/pdf-loader";

export class ZipBundleManager {
  static createArchive(
    files: readonly PDFGeneratedFile[],
    archiveFilename: string,
  ): PDFGeneratedFile {
    if (files.length === 0) {
      throw new PDFLoadError(
        "ZIP_GENERATION_FAILED",
        "No files provided for ZIP archive.",
      );
    }

    const entries: Record<string, Uint8Array> = {};
    const usedNames = new Set<string>();
    let totalRawBytes = 0;

    for (const file of files) {
      totalRawBytes += file.bytes.length;
      if (totalRawBytes > GLOBAL_PROCESSING_LIMITS.maxOutputSizeBytes) {
        throw new PDFLoadError(
          "OUTPUT_SIZE_EXCEEDED",
          "Combined ZIP contents exceed the maximum archive limit.",
        );
      }

      let safeName = FilenameSanitizer.sanitize(file.filename, file.format);
      if (usedNames.has(safeName)) {
        const dotIdx = safeName.lastIndexOf(".");
        const stem = dotIdx > 0 ? safeName.slice(0, dotIdx) : safeName;
        const ext = dotIdx > 0 ? safeName.slice(dotIdx) : "";
        let counter = 2;
        while (usedNames.has(`${stem}-${counter}${ext}`)) {
          counter++;
        }
        safeName = `${stem}-${counter}${ext}`;
      }
      usedNames.add(safeName);

      // Level 0 (store) avoids re-compressing already-compressed PDF/JPG/PNG files
      entries[safeName] = file.bytes;
    }

    const zipBytes = zipSync(entries, { level: 0 });
    if (zipBytes.length > GLOBAL_PROCESSING_LIMITS.maxOutputSizeBytes) {
      throw new PDFLoadError(
        "OUTPUT_SIZE_EXCEEDED",
        "Generated ZIP archive exceeds the maximum limit.",
      );
    }

    return {
      filename: FilenameSanitizer.sanitize(archiveFilename, "zip"),
      bytes: zipBytes,
      mimeType: "application/zip",
      format: "zip",
    };
  }
}
