import { PHASE3_SECURITY_LIMITS } from "@pdftoolkit/config";
import type { PDFStructureInspection } from "@pdftoolkit/types";

function decodeAsciiWindow(
  bytes: Uint8Array,
  start: number,
  end: number
): string {
  const clampedEnd = Math.min(bytes.length, end);
  let out = "";
  for (let i = start; i < clampedEnd; i++) {
    out += String.fromCharCode(bytes[i] ?? 0);
  }
  return out;
}

/**
 * Returns PDF syntax with binary stream payloads removed. PDF markers inside an
 * image or compressed stream are data, not document structure or active content.
 * Stream offsets are safe to calculate in this Latin-1 view (one char per byte).
 */
export function stripPdfStreamData(bytes: Uint8Array): string {
  const text = new TextDecoder("latin1").decode(bytes);
  const parts: string[] = [];
  let cursor = 0;
  let searchFrom = 0;

  while (searchFrom < text.length) {
    const streamAt = text.indexOf("stream", searchFrom);
    if (streamAt < 0) break;
    const before = text[streamAt - 1] ?? "";
    const after = text[streamAt + 6] ?? "";
    if ((before && !/[\s>]/.test(before)) || (after !== "\n" && after !== "\r")) {
      searchFrom = streamAt + 6;
      continue;
    }

    const dataStart = after === "\r" && text[streamAt + 7] === "\n"
      ? streamAt + 8
      : streamAt + 7;
    const dictStart = text.lastIndexOf("<<", streamAt);
    const dictText = text.slice(Math.max(dictStart, streamAt - 4096), streamAt);
    const lengthMatches = [...dictText.matchAll(/\/Length\s+(\d+)(?:\s+(\d+)\s+R)?/g)];
    const lengthMatch = lengthMatches.at(-1);
    let streamLength = lengthMatch?.[2]
      ? undefined
      : lengthMatch?.[1] ? Number(lengthMatch[1]) : undefined;

    if (lengthMatch?.[2]) {
      const objectNumber = lengthMatch[1];
      const generation = lengthMatch[2];
      const indirectLength = new RegExp(`\\b${objectNumber}\\s+${generation}\\s+obj\\s+(\\d+)\\s+endobj\\b`).exec(text);
      if (indirectLength) streamLength = Number(indirectLength[1]);
    }

    let endstreamAt = streamLength !== undefined && Number.isSafeInteger(streamLength) && streamLength >= 0
      ? dataStart + streamLength
      : -1;
    while (endstreamAt >= 0 && /[\r\n]/.test(text[endstreamAt] ?? "")) endstreamAt++;
    if (endstreamAt < 0 || !text.startsWith("endstream", endstreamAt)) {
      // Invalid or non-standard streams: fall back to the marker, leaving the
      // real parser as the authority for whether the PDF can be accepted.
      endstreamAt = text.indexOf("endstream", dataStart);
    }
    if (endstreamAt < 0) {
      searchFrom = streamAt + 6;
      continue;
    }

    parts.push(text.slice(cursor, dataStart));
    parts.push(" ".repeat(endstreamAt - dataStart));
    cursor = endstreamAt;
    searchFrom = endstreamAt + 9;
  }

  parts.push(text.slice(cursor));
  return parts.join("");
}

/**
 * Performs bounded structural inspection on PDF byte streams without
 * executing embedded scripts or decoding unbounded streams.
 */
export class PDFStructureValidator {
  static inspect(bytes: Uint8Array): PDFStructureInspection {
    const reasons: string[] = [];
    const header = decodeAsciiWindow(bytes, 0, 16);
    const versionMatch = header.match(/^%PDF-(\d\.\d)/);
    const version = versionMatch?.[1] ?? null;

    if (!version) {
      return {
        valid: false,
        version: null,
        hasXref: false,
        hasTrailer: false,
        hasCatalog: false,
        pageCount: 0,
        objectCount: 0,
        maxNestingDepth: 0,
        maxStreamLengthBytes: 0,
        totalStreamLengthBytes: 0,
        isEncrypted: false,
        hasDigitalSignature: false,
        reasons: ["Missing valid %PDF-1.x/2.0 header."],
      };
    }

    // Bounded text view for structural markers (capped to prevent huge allocations)
    const fullText = stripPdfStreamData(bytes);
    const tail = fullText.slice(Math.max(0, fullText.length - 4096));

    const hasEof = tail.includes("%%EOF");
    const hasXrefStream =
      fullText.includes("/Type /XRef") || fullText.includes("/Type/XRef");
    const hasObjectStream =
      fullText.includes("/Type /ObjStm") || fullText.includes("/Type/ObjStm");
    const hasXref =
      fullText.includes("\nxref") ||
      fullText.includes("\rxref") ||
      hasXrefStream;
    const hasTrailer = fullText.includes("trailer") || fullText.includes("/Root");
    const hasCatalog =
      fullText.includes("/Type /Catalog") ||
      fullText.includes("/Type/Catalog") ||
      (hasObjectStream && fullText.includes("/Root"));

    if (!hasEof) {
      reasons.push("Missing %%EOF marker (file may be truncated).");
    }
    if (!hasXref) {
      reasons.push("Missing cross-reference table or XRef stream.");
    }
    if (!hasTrailer || !hasCatalog) {
      reasons.push("Missing PDF trailer or document catalog.");
    }

    // Count object definitions and inspect nesting depth (bounded)
    const objMatches = fullText.match(/\b\d+\s+\d+\s+obj\b/g);
    const objectCount = objMatches?.length ?? 0;
    if (objectCount > PHASE3_SECURITY_LIMITS.maxPdfObjects) {
      reasons.push(
        `PDF object count (${objectCount}) exceeds limit (${PHASE3_SECURITY_LIMITS.maxPdfObjects}).`
      );
    }

    // Estimate dictionary/array nesting depth (skipping binary stream payloads & literal strings)
    let depth = 0;
    let maxNestingDepth = 0;
    for (let i = 0; i < fullText.length; i++) {
      const ch = fullText[i];
      const next = fullText[i + 1];

      // Skip binary stream bodies so embedded image/compressed bytes don't trigger false nesting
      if (
        ch === "s" &&
        fullText.startsWith("stream", i) &&
        (i === 0 || /[\s>]/.test(fullText[i - 1] ?? "")) &&
        (fullText[i + 6] === "\n" ||
          (fullText[i + 6] === "\r" && fullText[i + 7] === "\n"))
      ) {
        const endIdx = fullText.indexOf("endstream", i + 6);
        if (endIdx === -1) break;
        i = endIdx + 8; // loop increments by 1 -> after "endstream"
        continue;
      }

      // Skip PDF literal strings (...) respecting backslash escapes
      if (ch === "(") {
        let parenDepth = 1;
        i++;
        while (i < fullText.length && parenDepth > 0) {
          if (fullText[i] === "\\") {
            i += 2;
            continue;
          }
          if (fullText[i] === "(") parenDepth++;
          else if (fullText[i] === ")") parenDepth--;
          i++;
        }
        i--; // compensate for loop increment
        continue;
      }

      if (ch === "<" && next === "<") {
        depth++;
        if (depth > maxNestingDepth) maxNestingDepth = depth;
        i++;
      } else if (ch === ">" && next === ">") {
        depth = Math.max(0, depth - 1);
        i++;
      } else if (ch === "[") {
        depth++;
        if (depth > maxNestingDepth) maxNestingDepth = depth;
      } else if (ch === "]") {
        depth = Math.max(0, depth - 1);
      }

      if (maxNestingDepth > PHASE3_SECURITY_LIMITS.maxNestingDepth) {
        reasons.push(
          `PDF nesting depth exceeds limit (${PHASE3_SECURITY_LIMITS.maxNestingDepth}).`
        );
        break;
      }
    }

    // Inspect declared stream /Length values without decoding streams
    let maxStreamLengthBytes = 0;
    let totalStreamLengthBytes = 0;
    const lengthRegex = /\/Length\s+(\d+)/g;
    let lenMatch: RegExpExecArray | null;
    while ((lenMatch = lengthRegex.exec(fullText)) !== null) {
      const len = Number(lenMatch[1]);
      if (len > maxStreamLengthBytes) maxStreamLengthBytes = len;
      totalStreamLengthBytes += len;
      if (len > PHASE3_SECURITY_LIMITS.maxDecodedStreamBytes) {
        reasons.push("A PDF stream exceeds the 32 MB decoded stream limit.");
        break;
      }
      if (totalStreamLengthBytes > PHASE3_SECURITY_LIMITS.maxTotalDecodedDataBytes) {
        reasons.push("Total PDF stream data exceeds the 128 MB limit.");
        break;
      }
    }

    // Extract page count from /Type /Pages /Count N
    let pageCount = 0;
    const countMatches = [...fullText.matchAll(/\/Count\s+(\d+)/g)];
    for (const m of countMatches) {
      const c = Number(m[1]);
      if (c > pageCount) pageCount = c;
    }

    const isEncrypted = fullText.includes("/Encrypt");
    const hasDigitalSignature =
      fullText.includes("/Type /Sig") ||
      fullText.includes("/Type/Sig") ||
      fullText.includes("/ByteRange");

    return {
      valid: reasons.length === 0,
      version,
      hasXref,
      hasTrailer,
      hasCatalog,
      pageCount,
      objectCount,
      maxNestingDepth,
      maxStreamLengthBytes,
      totalStreamLengthBytes,
      isEncrypted,
      hasDigitalSignature,
      reasons,
    };
  }
}
