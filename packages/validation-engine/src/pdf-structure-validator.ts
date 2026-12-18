import {
  DEVICE_RESOURCE_BUDGETS,
  SECURITY_LIMITS,
  mbToBytes,
} from "@pdftoolkit/config";
import type { DeviceClass, PDFStructureInspection } from "@pdftoolkit/types";
import { Unzlib } from "fflate";
import {
  PDFArray,
  PDFContext,
  PDFDict,
  PDFName,
  PDFNull,
  PDFNumber,
  PDFObject,
  PDFParser,
  PDFRawStream,
  PDFRef,
  PDFStream,
  decodePDFRawStream,
} from "pdf-lib";
import { pdfHeader } from "./signature-validator";

const name = PDFName.of;
export class PdfResourceError extends Error {}

export function hasPdfTrailer(bytes: Uint8Array): boolean {
  const decoder = new TextDecoder("latin1");
  const tail = decoder.decode(bytes.subarray(-1024));
  const end = tail.lastIndexOf("%%EOF");
  if (end < 0) return false;
  const pointer = /startxref\s+(\d+)\s*$/.exec(
    decoder.decode(
      bytes.subarray(0, bytes.length - tail.length + end).subarray(-128),
    ),
  );
  if (!pointer) return false;
  const at = Number(pointer[1]);
  const header = pdfHeader(bytes)?.index ?? 0;
  return [at, at + header].some((offset) =>
    /^\s*(?:xref\b|\d+\s+\d+\s+obj\b)/.test(
      decoder.decode(bytes.subarray(offset, offset + 64)),
    ),
  );
}

// QPDF cannot start recovery if startxref is zero or absent. Only supply
// a candidate when a conventional xref table and trailer still exist. QPDF
// must then rebuild the file, which goes through all checks again.
export function withRecoveredXrefPointer(bytes: Uint8Array): Uint8Array {
  const syntax = new TextDecoder("latin1").decode(bytes);
  const trailer = syntax.lastIndexOf("trailer");
  const at =
    Math.max(
      syntax.lastIndexOf("\nxref", trailer),
      syntax.lastIndexOf("\rxref", trailer),
    ) + 1;
  if (
    !at ||
    trailer < at ||
    !/^xref\s+\d+\s+\d+/.test(syntax.slice(at, at + 64))
  )
    return bytes;
  const suffix = new TextEncoder().encode(`\nstartxref\n${at}\n%%EOF\n`);
  const output = new Uint8Array(bytes.length + suffix.length);
  output.set(bytes);
  output.set(suffix, bytes.length);
  return output;
}

export interface PdfDictionary {
  dict: PDFDict;
  ref: PDFRef;
  offsets?: Map<PDFName, number>;
}

export interface ParsedPdf {
  context: PDFContext;
  dictionaries: PdfDictionary[];
  structure: PDFStructureInspection;
}

// Capture positions while pdf-lib consumes names. A name in a string or stream
// is never parsed as a dictionary key or action.
class CheckedParser extends PDFParser {
  readonly offsets = new WeakMap<PDFDict, Map<PDFName, number>>();
  private names?: Map<PDFName, number>;
  private depth = 0;
  private objects = 0;
  private readonly measured = new WeakSet<PDFRawStream>();
  exceeded = false;
  total = 0;
  largest = 0;

  constructor(
    bytes: Uint8Array,
    private readonly metadataOnly: boolean,
    private readonly budget: number,
  ) {
    super(bytes, Infinity, true);
  }

  protected override parseName() {
    const offset = this.bytes.offset();
    const key = super.parseName();
    if (!this.metadataOnly) this.names?.set(key, offset);
    return key;
  }

  protected override parseDict() {
    const outer = this.names;
    this.names = new Map();
    try {
      const dict = super.parseDict();
      this.offsets.set(dict, this.names);
      return dict;
    } finally {
      this.names = outer;
    }
  }

  private limit(): never {
    this.exceeded = true;
    throw new PdfResourceError("PDF resource limit exceeded.");
  }

  override parseObject(): PDFObject {
    if (++this.depth > SECURITY_LIMITS.maxNestingDepth + 1) this.limit();
    if (this.depth === 1 && ++this.objects > SECURITY_LIMITS.maxPdfObjects)
      this.limit();
    try {
      const value = super.parseObject();
      if (value instanceof PDFRawStream) {
        const type = value.dict.lookup(name("Type"));
        if (type === name("ObjStm")) {
          // Encryption dictionaries cannot be inside an object stream. Do not
          // try to inflate password-protected data before checking the trailer.
          if (this.metadataOnly) return PDFNull;
          const count = value.dict.lookup(name("N"), PDFNumber).asNumber();
          if (!Number.isSafeInteger(count) || count < 0) this.limit();
          this.objects += count;
          if (this.objects > SECURITY_LIMITS.maxPdfObjects) this.limit();
          this.measure(value);
        } else if (type === name("XRef")) {
          // pdf-lib only uses the trailer fields. Avoid expanding a sparse
          // cross-reference index into an array of ignored entries.
          for (const key of ["Root", "Info", "Encrypt", "ID"] as const) {
            const entry = value.dict.get(name(key));
            if (entry) this.context.trailerInfo[key] = entry;
          }
          if (!this.metadataOnly) {
            const index = value.dict.lookupMaybe(name("Index"), PDFArray);
            let entries = 0;
            if (index) {
              for (let i = 1; i < index.size(); i += 2)
                entries += index.lookup(i, PDFNumber).asNumber();
            } else
              entries = value.dict.lookup(name("Size"), PDFNumber).asNumber();
            if (entries > SECURITY_LIMITS.maxPdfObjects + 1) this.limit();
            this.measure(value);
          }
          return PDFNull;
        }
      }
      return value;
    } finally {
      this.depth--;
    }
  }

  measure(stream: PDFRawStream) {
    if (this.measured.has(stream)) return;
    this.measured.add(stream);
    const type = stream.dict.lookup(name("Type"));
    if (
      (!type || type === name("XObject")) &&
      stream.dict.lookup(name("Subtype")) === name("Image")
    )
      return;
    const encoded = stream.contents;
    let decoded = 0;
    const count = (n: number) => {
      decoded += n;
      this.total += n;
      if (
        decoded > SECURITY_LIMITS.maxDecodedStreamBytes ||
        this.total > this.budget ||
        (decoded > mbToBytes(16) && decoded > encoded.length * 500)
      )
        this.limit();
    };
    const filter = stream.dict.lookup(name("Filter"));
    if (!filter) count(encoded.length);
    else if (
      filter === name("FlateDecode") ||
      (filter instanceof PDFArray &&
        filter.size() === 1 &&
        filter.lookup(0) === name("FlateDecode"))
    ) {
      const inflater = new Unzlib((chunk) => count(chunk.length));
      for (let i = 0; i < encoded.length; i += 4096) {
        inflater.push(
          encoded.subarray(i, i + 4096),
          i + 4096 >= encoded.length,
        );
      }
    } else {
      const decoder = decodePDFRawStream(stream);
      for (;;) {
        const chunk = decoder.getBytes(65536);
        count(chunk.length);
        if (chunk.length < 65536) break;
      }
    }
    this.largest = Math.max(this.largest, decoded);
  }

  async read() {
    try {
      return await this.parseDocument();
    } catch (error) {
      // pdf-lib wraps parseObject exceptions in a generic parse error.
      if (this.exceeded) this.limit();
      throw error;
    }
  }
}

function countPages(context: PDFContext) {
  const seen = new Set<PDFDict>();
  function visit(node: PDFDict, inherited?: PDFArray, depth = 0): number {
    if (depth > SECURITY_LIMITS.maxNestingDepth) throw new PdfResourceError();
    if (seen.has(node)) throw new Error("Invalid page tree");
    seen.add(node);
    const box = node.lookupMaybe(name("MediaBox"), PDFArray) ?? inherited;
    if (node.lookup(name("Type")) === name("Page")) {
      if (!box) throw new Error("Missing page dimensions");
      const { width, height } = box.asRectangle();
      const scale =
        node.lookupMaybe(name("UserUnit"), PDFNumber)?.asNumber() ?? 1;
      if (
        !(scale > 0) ||
        Math.max(Math.abs(width), Math.abs(height)) * scale > 14400
      )
        throw new PdfResourceError();
      return 1;
    }
    const kids = node.lookup(name("Kids"), PDFArray);
    let count = 0;
    for (let i = 0; i < kids.size(); i++)
      count += visit(kids.lookup(i, PDFDict), box, depth + 1);
    return count;
  }
  const root = context.lookup(context.trailerInfo.Root, PDFDict);
  const count = visit(root.lookup(name("Pages"), PDFDict));
  if (!count) throw new Error("Empty page tree");
  return count;
}

export class PDFStructureValidator {
  static readMetadata(bytes: Uint8Array) {
    return new CheckedParser(bytes, true, 0).read();
  }

  static async inspect(
    bytes: Uint8Array,
    tier: DeviceClass = "desktop",
  ): Promise<ParsedPdf> {
    const version = pdfHeader(bytes)?.[1];
    if (!version || !hasPdfTrailer(bytes))
      throw new Error("Invalid header or trailer");
    const parser = new CheckedParser(
      bytes,
      false,
      mbToBytes(DEVICE_RESOURCE_BUDGETS[tier].workerMemoryBudgetMb),
    );
    const context = await parser.read();
    if (context.trailerInfo.Encrypt) throw new Error("Decryption required");
    const objects = context.enumerateIndirectObjects();
    const dictionaries: PdfDictionary[] = [];
    let maxNestingDepth = 0;
    function walk(value: PDFObject, ref: PDFRef, depth: number) {
      if (value instanceof PDFRawStream) parser.measure(value);
      const node = value instanceof PDFStream ? value.dict : value;
      if (!(node instanceof PDFDict || node instanceof PDFArray)) return;
      if (depth > SECURITY_LIMITS.maxNestingDepth) throw new PdfResourceError();
      maxNestingDepth = Math.max(maxNestingDepth, depth);
      if (node instanceof PDFDict) {
        dictionaries.push({
          dict: node,
          ref,
          offsets: parser.offsets.get(node),
        });
        for (const child of node.values()) walk(child, ref, depth + 1);
      } else {
        for (const child of node.asArray()) walk(child, ref, depth + 1);
      }
    }
    for (const [ref, object] of objects) walk(object, ref, 1);
    const pageCount = countPages(context);
    return {
      context,
      dictionaries,
      structure: {
        valid: true,
        version,
        hasXref: true,
        hasTrailer: true,
        hasCatalog: true,
        pageCount,
        objectCount: objects.length,
        maxNestingDepth,
        maxStreamLengthBytes: parser.largest,
        totalStreamLengthBytes: parser.total,
        isEncrypted: false,
        hasDigitalSignature: dictionaries.some(
          ({ dict }) =>
            dict.has(name("ByteRange")) ||
            dict.lookup(name("Type")) === name("Sig") ||
            dict.lookup(name("FT")) === name("Sig"),
        ),
        reasons: [],
      },
    };
  }
}
