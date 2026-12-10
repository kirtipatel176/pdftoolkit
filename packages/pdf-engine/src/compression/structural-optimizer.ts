import { PDFDict, PDFDocument, PDFName, PDFRawStream, PDFRef } from "pdf-lib";
import { PDFLoadError } from "../core/pdf-loader";
import { QpdfEngineAdapter } from "../wasm/engine-adapter";

export interface StructuralOptimizeParams {
  removeMetadata: boolean;
  removeUnusedObjects: boolean;
  deduplicateResources: boolean;
  compressStreams: boolean;
  password?: string;
  signal?: AbortSignal;
}

function hashBytesFnv1a(bytes: Uint8Array): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i]!;
    h1 ^= b;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= b + (i & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${bytes.length}:${h1 >>> 0}:${h2 >>> 0}`;
}

function bytesEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

export class PDFOptimizationEngine {
  /**
   * Strips document Info dictionary fields and Catalog XMP /Metadata stream
   * when metadata removal is enabled.
   */
  static stripMetadata(doc: PDFDocument): void {
    doc.setTitle("");
    doc.setAuthor("");
    doc.setSubject("");
    doc.setKeywords([]);
    doc.setProducer("");
    doc.setCreator("");

    const catalog = doc.catalog;
    const metaKey = PDFName.of("Metadata");
    if (catalog.has(metaKey)) {
      const ref = catalog.get(metaKey);
      catalog.delete(metaKey);
      if (ref instanceof PDFRef) {
        doc.context.delete(ref);
      }
    }

    const infoKey = PDFName.of("Info");
    if (doc.context.trailerInfo.Info) {
      const infoObj = doc.context.lookup(doc.context.trailerInfo.Info);
      if (infoObj instanceof PDFDict) {
        for (const k of [...infoObj.keys()]) {
          infoObj.delete(k);
        }
      }
      if (doc.context.trailerInfo.Info instanceof PDFRef) {
        doc.context.delete(doc.context.trailerInfo.Info);
      }
      delete doc.context.trailerInfo.Info;
      void infoKey;
    }
  }

  /**
   * Deduplicates identical XObject streams referenced across pages so repeated
   * logos, scans, or backgrounds are stored once.
   */
  static deduplicateImageXObjects(doc: PDFDocument): number {
    const canonicalByHash = new Map<
      string,
      Array<{ ref: PDFRef; bytes: Uint8Array }>
    >();
    const remap = new Map<string, PDFRef>();
    let deduplicatedCount = 0;

    for (const [ref, obj] of doc.context.enumerateIndirectObjects()) {
      if (!(obj instanceof PDFRawStream)) continue;
      const subtype = obj.dict.get(PDFName.of("Subtype"));
      if (subtype !== PDFName.of("Image")) continue;
      // Only deduplicate images without SMask/soft-mask dependencies or identical dicts
      const dictKey = obj.dict.toString();
      const hash = `${hashBytesFnv1a(obj.contents)}:${dictKey.length}`;
      const bucket = canonicalByHash.get(hash);
      if (!bucket) {
        canonicalByHash.set(hash, [{ ref, bytes: obj.contents }]);
        continue;
      }

      const match = bucket.find((entry) => {
        if (!bytesEqual(entry.bytes, obj.contents)) return false;
        const entryObj = doc.context.lookup(entry.ref);
        return (
          entryObj instanceof PDFRawStream &&
          entryObj.dict.toString() === dictKey
        );
      });

      if (match && match.ref.toString() !== ref.toString()) {
        remap.set(ref.toString(), match.ref);
      } else {
        bucket.push({ ref, bytes: obj.contents });
      }
    }

    if (remap.size === 0) return 0;

    for (const page of doc.getPages()) {
      const resources = page.node.Resources();
      if (!resources) continue;
      const xObject = resources.get(PDFName.of("XObject"));
      const xObjDict = xObject instanceof PDFRef ? doc.context.lookup(xObject) : xObject;
      if (!(xObjDict instanceof PDFDict)) continue;

      for (const name of xObjDict.keys()) {
        const val = xObjDict.get(name);
        if (val instanceof PDFRef) {
          const target = remap.get(val.toString());
          if (target) {
            xObjDict.set(name, target);
            deduplicatedCount++;
          }
        }
      }
    }

    for (const oldKey of remap.keys()) {
      const match = oldKey.match(/^(\d+)\s+(\d+)\s+R$/);
      if (match) {
        const ref = PDFRef.of(Number(match[1]), Number(match[2]));
        doc.context.delete(ref);
      }
    }

    return deduplicatedCount;
  }

  static async optimizeStructure(
    bytes: Uint8Array,
    params: StructuralOptimizeParams
  ): Promise<{ bytes: Uint8Array; warnings: string[] }> {
    if (params.signal?.aborted) {
      throw new PDFLoadError("PROCESSING_CANCELLED", "Optimization cancelled.");
    }

    let workingBytes = bytes;
    const warnings: string[] = [];

    if (params.removeMetadata || params.deduplicateResources) {
      const doc = await PDFDocument.load(workingBytes, {
        ignoreEncryption: false,
        updateMetadata: false,
      });
      if (params.removeMetadata) {
        this.stripMetadata(doc);
      }
      if (params.deduplicateResources) {
        this.deduplicateImageXObjects(doc);
      }
      workingBytes = await doc.save({
        useObjectStreams: true,
        addDefaultPage: false,
      });
    }

    const qpdfRes = await QpdfEngineAdapter.optimizeStructure(workingBytes, {
      objectStreams: true,
      compressStreams: params.compressStreams,
      recompressFlate: params.compressStreams,
      compressionLevel: 9,
      removeUnreferencedResources: params.removeUnusedObjects,
      password: params.password,
      signal: params.signal,
    });
    warnings.push(...qpdfRes.warnings);

    // Return the smaller valid representation if QPDF object-stream reserialization
    // happened to add marginal overhead on tiny 1-page fixtures
    const finalBytes =
      qpdfRes.bytes.length <= workingBytes.length ? qpdfRes.bytes : workingBytes;

    return { bytes: finalBytes, warnings: [...new Set(warnings)] };
  }
}
