const WINDOWS_RESERVED_NAMES = new Set([
  "CON",
  "PRN",
  "AUX",
  "NUL",
  "COM1",
  "COM2",
  "COM3",
  "COM4",
  "COM5",
  "COM6",
  "COM7",
  "COM8",
  "COM9",
  "LPT1",
  "LPT2",
  "LPT3",
  "LPT4",
  "LPT5",
  "LPT6",
  "LPT7",
  "LPT8",
  "LPT9",
]);

const MAX_FILENAME_LENGTH = 150;

export class FilenameSanitizer {
  static sanitize(rawFilename: string, expectedExtension?: string): string {
    const normalized = rawFilename.normalize("NFKC");
    // Strip directory components & path traversal
    const baseOnly = normalized
      .replace(/\\/g, "/")
      .split("/")
      .pop() ?? "file";

    // Remove control characters and unsafe filesystem characters
    const cleaned = baseOnly
      .replace(/[\u0000-\u001f\u007f]/g, "")
      .replace(/[<>:"/\\|?*]/g, "_")
      .replace(/\.\.+/g, ".")
      .trim();

    const lastDot = cleaned.lastIndexOf(".");
    let stem = lastDot > 0 ? cleaned.slice(0, lastDot) : cleaned;
    let ext = lastDot > 0 ? cleaned.slice(lastDot + 1).toLowerCase() : "";

    // Prevent deceptive double extensions like report.exe.pdf -> report_exe.pdf
    stem = stem.replace(/\./g, "_").replace(/^\.+/, "").trim();
    if (!stem) {
      stem = "document";
    }

    if (WINDOWS_RESERVED_NAMES.has(stem.toUpperCase())) {
      stem = `${stem}_file`;
    }

    if (expectedExtension) {
      ext = expectedExtension.toLowerCase().replace(/[^a-z0-9]/g, "");
    } else {
      ext = ext.replace(/[^a-z0-9]/g, "");
    }

    const suffix = ext ? `.${ext}` : "";
    const maxStemLen = Math.max(1, MAX_FILENAME_LENGTH - suffix.length);
    return `${stem.slice(0, maxStemLen)}${suffix}`;
  }
}
