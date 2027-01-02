import { zipSync } from "fflate";
import { GLOBAL_PROCESSING_LIMITS } from "@pdftoolkit/config";
import { FilenameSanitizer } from "@pdftoolkit/validation-engine";
import type { ImageGeneratedFile } from "../core/image-types";
import { ImageLoadError } from "../validation/image-loader";

export class ImageZipBundleManager {
  static createArchive(
    files: readonly ImageGeneratedFile[],
    archiveFilename: string,
  ): ImageGeneratedFile {
    return this.createBatch(files, archiveFilename).zipBundle;
  }

  static createBatch(
    files: readonly ImageGeneratedFile[],
    archiveFilename: string,
  ): { outputs: ImageGeneratedFile[]; zipBundle: ImageGeneratedFile } {
    if (files.length === 0) {
      throw new ImageLoadError(
        "ZIP_GENERATION_FAILED",
        "No files provided for ZIP archive.",
      );
    }

    const entries: Record<string, Uint8Array> = {};
    const outputs: ImageGeneratedFile[] = [];
    const usedNames = new Set<string>();
    let totalRawBytes = 0;

    for (const file of files) {
      totalRawBytes += file.bytes.length;
      if (totalRawBytes > GLOBAL_PROCESSING_LIMITS.maxOutputSizeBytes) {
        throw new ImageLoadError(
          "OUTPUT_SIZE_EXCEEDED",
          "Combined ZIP contents exceed the maximum archive limit.",
        );
      }

      let safeName = FilenameSanitizer.sanitize(file.filename, file.format);
      if (usedNames.has(safeName.toLowerCase())) {
        const dotIdx = safeName.lastIndexOf(".");
        const stem = dotIdx > 0 ? safeName.slice(0, dotIdx) : safeName;
        const ext = dotIdx > 0 ? safeName.slice(dotIdx) : "";
        let counter = 2;
        while (usedNames.has(`${stem}-${counter}${ext}`.toLowerCase())) {
          counter++;
        }
        safeName = `${stem}-${counter}${ext}`;
      }
      usedNames.add(safeName.toLowerCase());
      // Keep individual saves and their ZIP entries in sync without copying bytes.
      outputs.push({ ...file, filename: safeName });
      entries[safeName] = file.bytes;
    }

    const zipBytes = zipSync(entries, { level: 0 });
    if (zipBytes.length > GLOBAL_PROCESSING_LIMITS.maxOutputSizeBytes) {
      throw new ImageLoadError(
        "OUTPUT_SIZE_EXCEEDED",
        "Generated ZIP archive exceeds the maximum limit.",
      );
    }

    return {
      outputs,
      zipBundle: {
        filename: FilenameSanitizer.sanitize(archiveFilename, "zip"),
        bytes: zipBytes,
        mimeType: "application/zip",
        format: "zip",
      },
    };
  }
}
