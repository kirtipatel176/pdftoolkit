import { COMPRESSION_LIMITS } from "@pdftoolkit/config";
import {
  PDFDict,
  PDFDocument,
  PDFName,
  PDFNumber,
  PDFRawStream,
} from "pdf-lib";
import { PDFEncryptionInspector } from "../encryption/encryption-inspector";
import { QpdfEngineAdapter } from "../wasm/engine-adapter";
import type {
  EmbeddedImageInfo,
  PdfCompressionSettings,
  PdfDocumentAnalysis,
  PdfDocumentClassification,
  ResolvedCompressionParams,
} from "./compression-types";

export class PDFCompressionStrategyManager {
  static async analyzeDocument(
    bytes: Uint8Array,
    password?: string,
    signal?: AbortSignal,
  ): Promise<PdfDocumentAnalysis> {
    const warnings: string[] = [];
    const enc = await PDFEncryptionInspector.inspectBytes(bytes);
    if (enc.isEncrypted && !enc.supported) {
      return {
        pdfVersion: "1.7",
        sizeBytes: bytes.length,
        pageCount: 0,
        minPageWidthPt: 0,
        maxPageWidthPt: 0,
        minPageHeightPt: 0,
        maxPageHeightPt: 0,
        hasMixedPageSizes: false,
        isEncrypted: true,
        hasDigitalSignatures: false,
        embeddedImages: [],
        totalEmbeddedImageBytes: 0,
        hasTextOrVectors: false,
        fontCount: 0,
        totalObjectsCount: 0,
        hasForms: false,
        hasBookmarks: false,
        hasAttachments: false,
        hasObjectStreams: false,
        classification: "unsupported",
        warnings: ["Document uses unsupported DRM or certificate encryption."],
      };
    }

    const qpdfInfo = await QpdfEngineAdapter.inspectJson(
      bytes,
      password,
      signal,
    );
    const doc = await PDFDocument.load(bytes, {
      ignoreEncryption: false,
      updateMetadata: false,
    });

    const pages = doc.getPages();
    let minW = Number.POSITIVE_INFINITY;
    let maxW = 0;
    let minH = Number.POSITIVE_INFINITY;
    let maxH = 0;

    for (const p of pages) {
      const { width, height } = p.getSize();
      if (width < minW) minW = width;
      if (width > maxW) maxW = width;
      if (height < minH) minH = height;
      if (height > maxH) maxH = height;
    }

    if (pages.length === 0) {
      minW = 0;
      minH = 0;
    }

    const hasMixedPageSizes =
      pages.length > 1 && (maxW - minW > 4 || maxH - minH > 4);

    const embeddedImages: EmbeddedImageInfo[] = [];
    let totalEmbeddedImageBytes = 0;
    let hasObjectStreams = false;
    let hasDigitalSignatures = false;

    for (const [ref, obj] of doc.context.enumerateIndirectObjects()) {
      if (obj instanceof PDFDict) {
        hasDigitalSignatures ||=
          obj.has(PDFName.of("ByteRange")) ||
          obj.lookup(PDFName.of("Type")) === PDFName.of("Sig") ||
          obj.lookup(PDFName.of("FT")) === PDFName.of("Sig");
      }
      if (!(obj instanceof PDFRawStream)) continue;
      const type = obj.dict.get(PDFName.of("Type"));
      if (type === PDFName.of("ObjStm")) {
        hasObjectStreams = true;
      }
      const subtype = obj.dict.get(PDFName.of("Subtype"));
      if (subtype !== PDFName.of("Image")) continue;

      const wVal = obj.dict.get(PDFName.of("Width"));
      const hVal = obj.dict.get(PDFName.of("Height"));
      const bpcVal = obj.dict.get(PDFName.of("BitsPerComponent"));
      const filter = obj.dict.get(PDFName.of("Filter"))?.toString() ?? "Raw";
      const cs =
        obj.dict.get(PDFName.of("ColorSpace"))?.toString() ?? "Unknown";

      const imgBytes = obj.contents.length;
      totalEmbeddedImageBytes += imgBytes;

      embeddedImages.push({
        objectNumber: ref.objectNumber,
        width: wVal instanceof PDFNumber ? wVal.asNumber() : 0,
        height: hVal instanceof PDFNumber ? hVal.asNumber() : 0,
        filter,
        colorSpace: cs,
        bitsPerComponent: bpcVal instanceof PDFNumber ? bpcVal.asNumber() : 8,
        encodedBytes: imgBytes,
        hasAlphaMask:
          obj.dict.has(PDFName.of("SMask")) || obj.dict.has(PDFName.of("Mask")),
      });
    }

    const hasTextOrVectors =
      qpdfInfo.fontObjectsCount > 0 || qpdfInfo.estimatedContentStreamBytes > 0;

    const imageRatio =
      bytes.length > 0 ? totalEmbeddedImageBytes / bytes.length : 0;

    let classification: PdfDocumentClassification;
    if (embeddedImages.length === 0) {
      classification =
        hasObjectStreams && bytes.length < 50_000
          ? "already-optimized"
          : "text-heavy";
    } else if (
      embeddedImages.length >= pages.length &&
      qpdfInfo.fontObjectsCount === 0 &&
      imageRatio > 0.55
    ) {
      classification = "scanned";
    } else if (imageRatio > 0.5) {
      classification = "image-heavy";
    } else {
      classification = "mixed";
    }

    if (hasDigitalSignatures) {
      warnings.push(
        "Digital signature detected; compressing this PDF may invalidate the signature.",
      );
    }
    if (qpdfInfo.hasAcroForm) {
      warnings.push(
        "Interactive forms detected; structure-preserving compression will keep form fields intact.",
      );
    }
    if (
      classification === "text-heavy" ||
      classification === "already-optimized"
    ) {
      warnings.push(
        "Document is predominantly text/vector or already compact; size reduction may be modest.",
      );
    }

    return {
      pdfVersion: qpdfInfo.pdfVersion,
      sizeBytes: bytes.length,
      pageCount: pages.length,
      minPageWidthPt: Math.round(minW),
      maxPageWidthPt: Math.round(maxW),
      minPageHeightPt: Math.round(minH),
      maxPageHeightPt: Math.round(maxH),
      hasMixedPageSizes,
      isEncrypted: qpdfInfo.encrypted,
      hasDigitalSignatures,
      embeddedImages,
      totalEmbeddedImageBytes,
      hasTextOrVectors,
      fontCount: qpdfInfo.fontObjectsCount,
      totalObjectsCount: qpdfInfo.totalObjectsCount,
      hasForms: qpdfInfo.hasAcroForm,
      hasBookmarks: qpdfInfo.hasOutlines,
      hasAttachments: qpdfInfo.attachmentNames.length > 0,
      hasObjectStreams,
      classification,
      warnings,
    };
  }

  static resolveSettingsForMode(
    settings: PdfCompressionSettings,
    analysis: PdfDocumentAnalysis,
  ): ResolvedCompressionParams {
    const mode = settings.mode;

    if (mode === "maximum-quality") {
      return {
        imageQuality: 90,
        imageDpi: 200,
        grayscale: false,
        removeMetadata: settings.removeMetadata ?? false,
        removeUnusedObjects: true,
        deduplicateResources: true,
        compressStreams: true,
        downsampleImages: false,
        recompressImages: analysis.embeddedImages.length > 0,
        allowRasterizeFallback: false,
        strategyLabel: "Maximum Quality (Structural + Conservative Image)",
      };
    }

    if (mode === "maximum-compression") {
      return {
        imageQuality: 55,
        imageDpi: 96,
        grayscale: settings.grayscale ?? false,
        removeMetadata: settings.removeMetadata ?? true,
        removeUnusedObjects: true,
        deduplicateResources: true,
        compressStreams: true,
        downsampleImages: true,
        recompressImages: true,
        allowRasterizeFallback: Boolean(settings.allowRasterizeFallback),
        strategyLabel:
          "Maximum Compression (Aggressive Downsample + Recompression)",
      };
    }

    if (mode === "advanced-manual") {
      return {
        imageQuality: Math.min(
          100,
          Math.max(
            10,
            settings.imageQuality ?? COMPRESSION_LIMITS.defaultImageQuality,
          ),
        ),
        imageDpi: settings.imageDpi ?? COMPRESSION_LIMITS.defaultImageDpi,
        grayscale: Boolean(settings.grayscale),
        removeMetadata: settings.removeMetadata ?? true,
        removeUnusedObjects: settings.removeUnusedObjects ?? true,
        deduplicateResources: settings.deduplicateResources ?? true,
        compressStreams: settings.compressStreams ?? true,
        downsampleImages: settings.downsampleImages ?? true,
        recompressImages: settings.recompressImages ?? true,
        allowRasterizeFallback: Boolean(settings.allowRasterizeFallback),
        strategyLabel: "Advanced Manual Configuration",
      };
    }

    // "recommended" or initial seed for "custom-target-size"
    const isImageHeavy =
      analysis.classification === "scanned" ||
      analysis.classification === "image-heavy";

    return {
      imageQuality: isImageHeavy ? 72 : 80,
      imageDpi: isImageHeavy ? 150 : 200,
      grayscale: false,
      removeMetadata: settings.removeMetadata ?? true,
      removeUnusedObjects: true,
      deduplicateResources: true,
      compressStreams: true,
      downsampleImages: isImageHeavy,
      recompressImages: analysis.embeddedImages.length > 0,
      allowRasterizeFallback: Boolean(settings.allowRasterizeFallback),
      strategyLabel: isImageHeavy
        ? "Recommended Balanced (Image-Aware Optimization)"
        : "Recommended Balanced (Structural + Lossless Stream Optimization)",
    };
  }
}
