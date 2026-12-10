import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFName,
  PDFNumber,
  PDFRawStream,
  PDFString,
  StandardFonts,
  degrees,
  rgb,
} from "pdf-lib";

/**
 * Generates a text-heavy PDF with customizable page count and rotation.
 */
export async function makeTextHeavyPdf(
  pageCount: number,
  options?: { initialRotation?: number; mixedSizes?: boolean; withMetadata?: boolean }
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  if (options?.withMetadata) {
    doc.setTitle("Controlled Sample Text Document");
    doc.setAuthor("PDFToolkit QA");
    doc.setSubject("Functional Verification");
    doc.setKeywords(["pdf", "compression", "qa", "test"]);
  }
  const font = await doc.embedFont(StandardFonts.Helvetica);

  for (let i = 0; i < pageCount; i++) {
    const size: [number, number] =
      options?.mixedSizes && i % 2 === 1 ? [842, 595] : [595, 842];
    const page = doc.addPage(size);
    page.drawText(`PDFToolkit Page ${i + 1} of ${pageCount}`, {
      x: 50,
      y: size[1] - 60,
      size: 16,
      font,
      color: rgb(0.1, 0.1, 0.1),
    });
    for (let line = 0; line < 18; line++) {
      page.drawText(
        `Line ${line + 1}: Selectable vector text block for functional and compression testing on page ${i + 1}.`,
        {
          x: 50,
          y: size[1] - 100 - line * 22,
          size: 10,
          font,
        }
      );
    }
    if (options?.initialRotation) {
      page.setRotation(degrees(options.initialRotation));
    }
  }
  return doc.save({ useObjectStreams: false });
}

/**
 * Generates a PDF containing an uncompressed/weakly-compressed raw RGB image
 * stream so image downsampling and Flate level-9 recompression can be verified
 * deterministically in both Node and Browser environments.
 */
export async function makeImageHeavyPdf(
  pageCount = 1,
  imgWidth = 600,
  imgHeight = 600,
  options?: { includeSelectableText?: boolean; uncompressed?: boolean }
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);

  // Smooth gradient RGB pixel buffer (non-trivial data that compresses well and scales cleanly)
  const rawRgb = new Uint8Array(imgWidth * imgHeight * 3);
  for (let y = 0; y < imgHeight; y++) {
    for (let x = 0; x < imgWidth; x++) {
      const idx = (y * imgWidth + x) * 3;
      rawRgb[idx] = (x * 255) / imgWidth;
      rawRgb[idx + 1] = (y * 255) / imgHeight;
      rawRgb[idx + 2] = ((x + y) * 127) / (imgWidth + imgHeight);
    }
  }

  for (let p = 0; p < pageCount; p++) {
    const page = doc.addPage([595, 842]);
    const imgDict = doc.context.obj({
      Type: PDFName.of("XObject"),
      Subtype: PDFName.of("Image"),
      Width: PDFNumber.of(imgWidth),
      Height: PDFNumber.of(imgHeight),
      BitsPerComponent: PDFNumber.of(8),
      ColorSpace: PDFName.of("DeviceRGB"),
      Length: PDFNumber.of(rawRgb.length),
    });
    const imgStream = PDFRawStream.of(imgDict, rawRgb);
    const imgRef = doc.context.register(imgStream);
    page.node.setXObject(PDFName.of(`Im${p}`), imgRef);

    // Reference the XObject in page content stream
    const contentStream = doc.context.flateStream(
      `q 500 0 0 500 47 200 cm /Im${p} Do Q`
    );
    const contentRef = doc.context.register(contentStream);
    page.node.addContentStream(contentRef);

    if (options?.includeSelectableText) {
      page.drawText(`Mixed content page ${p + 1}`, {
        x: 50,
        y: 780,
        size: 14,
        font,
      });
    }
  }

  return doc.save({ useObjectStreams: false });
}

/**
 * Generates a PDF with duplicate identical image XObjects across pages to test
 * resource deduplication.
 */
export async function makeDuplicateImagePdf(pages = 3): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const rawRgb = new Uint8Array(200 * 200 * 3);
  for (let i = 0; i < rawRgb.length; i++) {
    rawRgb[i] = (i * 7) % 256;
  }

  for (let p = 0; p < pages; p++) {
    const page = doc.addPage([595, 842]);
    const imgDict = doc.context.obj({
      Type: PDFName.of("XObject"),
      Subtype: PDFName.of("Image"),
      Width: PDFNumber.of(200),
      Height: PDFNumber.of(200),
      BitsPerComponent: PDFNumber.of(8),
      ColorSpace: PDFName.of("DeviceRGB"),
      Length: PDFNumber.of(rawRgb.length),
    });
    const imgRef = doc.context.register(PDFRawStream.of(imgDict, rawRgb.slice()));
    page.node.setXObject(PDFName.of(`Dup${p}`), imgRef);
    const contentRef = doc.context.register(
      doc.context.flateStream(`q 200 0 0 200 50 500 cm /Dup${p} Do Q`)
    );
    page.node.addContentStream(contentRef);
  }
  return doc.save({ useObjectStreams: false });
}

/**
 * Generates a PDF with an outline bookmark tree and interactive AcroForm field.
 */
export async function makePdfWithBookmarksAndForm(): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]);
  page.drawText("Form & Bookmark Fixture", { x: 50, y: 780, size: 14 });
  const form = doc.getForm();
  const field = form.createTextField("applicant_name");
  field.setText("Sample Applicant");
  field.addToPage(page, { x: 50, y: 700, width: 200, height: 24 });

  // Add simple Outlines dictionary
  const itemDict = doc.context.obj({
    Title: PDFString.of("Chapter 1"),
    Dest: PDFArray.withContext(doc.context),
  });
  const itemRef = doc.context.register(itemDict);
  const outlinesDict = doc.context.obj({
    Type: PDFName.of("Outlines"),
    First: itemRef,
    Last: itemRef,
    Count: PDFNumber.of(1),
  });
  const outlinesRef = doc.context.register(outlinesDict);
  (itemDict as PDFDict).set(PDFName.of("Parent"), outlinesRef);
  doc.catalog.set(PDFName.of("Outlines"), outlinesRef);

  return doc.save({ useObjectStreams: false });
}

/**
 * Generates a valid minimal 1x1 JPEG with an embedded EXIF Orientation tag (1-8).
 */
export function makeJpgWithExifOrientation(orientation: number): Uint8Array {
  // Minimal 1x1 baseline JPEG bytes
  const baseJpg = Uint8Array.from(
    atob(
      "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA="
    ),
    (c) => c.charCodeAt(0)
  );

  // Build APP1 Exif segment (little-endian TIFF with 1 IFD entry: tag 0x0112 Orientation)
  const app1Payload = new Uint8Array([
    0x45, 0x78, 0x69, 0x66, 0x00, 0x00, // "Exif\0\0"
    0x49, 0x49, 0x2a, 0x00,             // Little-endian TIFF header
    0x08, 0x00, 0x00, 0x00,             // Offset to IFD0 = 8
    0x01, 0x00,                         // 1 IFD entry
    0x12, 0x01,                         // Tag 0x0112 (Orientation)
    0x03, 0x00,                         // Type SHORT (3)
    0x01, 0x00, 0x00, 0x00,             // Count = 1
    orientation & 0xff, 0x00, 0x00, 0x00, // Value
    0x00, 0x00, 0x00, 0x00,             // Next IFD = 0
  ]);
  const segLen = app1Payload.length + 2;
  const out = new Uint8Array(baseJpg.length + 2 + segLen);
  out.set(baseJpg.slice(0, 2), 0); // SOI (FF D8)
  out[2] = 0xff;
  out[3] = 0xe1; // APP1
  out[4] = (segLen >> 8) & 0xff;
  out[5] = segLen & 0xff;
  out.set(app1Payload, 6);
  out.set(baseJpg.slice(2), 6 + app1Payload.length);
  return out;
}

export const TINY_PNG_RGBA = Uint8Array.from(
  atob(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
  ),
  (c) => c.charCodeAt(0)
);
