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
    const cleaned = (rawFilename.split(/[\\/]/).pop() ?? "")
      .replace(
        /[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\u200f\u061c]/g,
        "",
      )
      .replace(/[<>:"|?*]/g, "_")
      .replace(/[. ]+$/, "");
    const dot = cleaned.lastIndexOf(".");
    let stem =
      (dot > 0 ? cleaned.slice(0, dot) : cleaned).replace(/[. ]+$/, "") ||
      "document";
    if (WINDOWS_RESERVED_NAMES.has(stem.split(".")[0]!.trim().toUpperCase())) {
      stem = stem.replace(/^[^.]+/, "$&_file");
    }
    const ext =
      expectedExtension?.toLowerCase().replace(/[^a-z0-9]/g, "") ??
      (dot > 0 ? cleaned.slice(dot + 1) : "");
    const suffix = ext
      ? "." + [...ext].slice(0, MAX_FILENAME_LENGTH - 2).join("")
      : "";
    return (
      [...stem].slice(0, MAX_FILENAME_LENGTH - [...suffix].length).join("") +
      suffix
    );
  }
}
