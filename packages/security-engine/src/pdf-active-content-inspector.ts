import {
  PDFArray,
  PDFDict,
  PDFHexString,
  PDFName,
  PDFObject,
  PDFRef,
  PDFStream,
  PDFString,
  PDFStreamWriter,
} from "pdf-lib";
import type {
  ActiveContentFinding,
  PDFActiveContentReport,
} from "@pdftoolkit/types";
import type { ParsedPdf, PdfDictionary } from "@pdftoolkit/validation-engine";

export type ActiveContentMode = "sanitize" | "strict";
const key = PDFName.of;
const executable =
  /\.(exe|dll|bat|cmd|com|scr|msi|ps1|vbs|vbe|js|jar|sh|app|apk|pif|lnk|hta|wsf)$/i;
const actions = new Set([
  "SubmitForm",
  "ImportData",
  "GoToE",
  "Rendition",
  "Movie",
  "Sound",
  "RichMedia",
]);
const media = new Set(["RichMedia", "Movie", "Sound", "Rendition"]);
const danger =
  "This PDF can launch programs or contains an embedded executable, so it was rejected.";
const strict =
  "This PDF contains interactive content or attachments that strict mode does not allow.";

function executableName(value: PDFObject | undefined) {
  if (!(
    value instanceof PDFString ||
    value instanceof PDFHexString ||
    value instanceof PDFName
  ))
    return false;
  return executable.test(
    value
      .decodeText()
      .normalize("NFKC")
      .replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g, "")
      .replace(/[. ]+$/, ""),
  );
}

function nameOf(value: PDFObject | undefined) {
  return value instanceof PDFName ? value.decodeText() : "";
}

// Remove incoming references as well as the objects themselves. In particular,
// deleting a name-tree key alone leaves attachment bytes in the saved PDF.
function clean(pdf: ParsedPdf, remove: Set<PDFObject>, edits: (() => void)[]) {
  for (const edit of edits) edit();
  const { context } = pdf;
  const removed = (obj: PDFObject) =>
    remove.has(obj) ||
    (obj instanceof PDFRef && remove.has(context.lookup(obj)!));
  function prune(obj: PDFObject) {
    if (obj instanceof PDFStream) prune(obj.dict);
    if (obj instanceof PDFDict) {
      for (const [k, v] of obj.entries()) {
        if (removed(v)) obj.delete(k);
        else prune(v);
      }
    } else if (obj instanceof PDFArray) {
      for (let i = obj.size() - 1; i >= 0; i--) {
        const child = obj.get(i);
        if (removed(child)) obj.remove(i);
        else prune(child);
      }
    }
  }
  const objects = context.enumerateIndirectObjects();
  for (const [, obj] of objects) prune(obj);
  // Incremental revisions may leave two generations of the same catalog.
  // Writing both corrupts the new xref. Retain only the live trailer graph.
  const reachable = new Set<PDFRef>();
  const pending: PDFObject[] = Object.values(context.trailerInfo).filter(
    Boolean,
  );
  while (pending.length) {
    const node = pending.pop()!;
    if (node instanceof PDFRef && !reachable.has(node)) {
      reachable.add(node);
      const target = context.lookup(node);
      if (target) pending.push(target);
    } else if (node instanceof PDFDict) {
      for (const child of node.values()) pending.push(child);
    } else if (node instanceof PDFArray) {
      for (const child of node.asArray()) pending.push(child);
    } else if (node instanceof PDFStream) pending.push(node.dict);
  }
  for (const [ref] of objects) if (!reachable.has(ref)) context.delete(ref);
}

// Inspect every indirect object and direct child before editing anything.
// This keeps an attachment or action hidden in another removal visible to BLOCK.
export class PDFActiveContentInspector {
  static async inspect(
    pdf: ParsedPdf,
    mode: ActiveContentMode = "sanitize",
  ): Promise<PDFActiveContentReport & { workingBytes?: Uint8Array }> {
    const findings: ActiveContentFinding[] = [];
    const warnings: string[] = [];
    const edits: (() => void)[] = [];
    const remove = new Set<PDFObject>();
    const catalog = pdf.context.lookup(pdf.context.trailerInfo.Root, PDFDict);
    const names = catalog.lookup(key("Names"));
    let provenance = false;
    let scripts = 0,
      attachments = 0,
      other = 0;
    let hasForms = false,
      hasExternalUris = false,
      hasAutomaticActions = false,
      hasXfa = false;

    function mark(
      entry: PdfDictionary,
      token: string,
      ruleCode: string,
      block = false,
    ) {
      const reject = block || mode === "strict";
      findings.push({
        token: "/" + token,
        ruleCode,
        objectNumber: entry.ref.objectNumber,
        byteOffset: entry.offsets?.get(key(token)),
        severity: reject ? "reject" : "sanitize",
        description: block
          ? danger
          : reject
            ? strict
            : "Removed from the working copy.",
      });
    }
    function drop(dict: PDFDict, k: string) {
      edits.push(() => dict.delete(key(k)));
    }
    function discard(value?: PDFObject) {
      if (value) remove.add(value);
    }

    for (const entry of pdf.dictionaries) {
      const { dict, ref } = entry;
      const parent = pdf.context.lookup(ref);
      const item =
        parent instanceof PDFStream && parent.dict === dict ? parent : dict;
      const get = (k: string) => dict.lookup(key(k));
      const has = (k: string) => dict.has(key(k));
      const type = nameOf(get("Type")),
        sub = nameOf(get("Subtype")),
        action = nameOf(get("S"));
      hasXfa ||= has("XFA");
      hasForms ||= has("AcroForm") || hasXfa;
      hasExternalUris ||= action === "URI";
      hasAutomaticActions ||=
        has("OpenAction") || has("AA") || action === "Launch";

      if (action === "Launch") mark(entry, "Launch", "LAUNCH_ACTION", true);
      const files = get("EF");
      const fileKeys = ["F", "UF", "DOS", "Mac", "Unix"];
      if (
        files instanceof PDFDict &&
        (type === "Filespec" ||
          fileKeys.some((k) => has(k) || files.has(key(k))))
      ) {
        const blocked = fileKeys.some((k) => executableName(get(k)));
        mark(
          entry,
          "EF",
          blocked ? "EXECUTABLE_ATTACHMENT" : "ATTACHMENT_SPEC",
          blocked,
        );
        attachments++;
        for (const value of files.values()) {
          const attachment = pdf.context.lookup(value);
          if (attachment instanceof PDFStream) discard(attachment);
        }
        discard(files);
        discard(item);
      }
      if (type === "EmbeddedFile") {
        provenance ||= sub.toLowerCase() === "application/c2pa";
        mark(entry, "EmbeddedFile", "EMBEDDED_FILE");
        discard(item);
      }
      if (dict === names && has("EmbeddedFiles")) {
        mark(entry, "EmbeddedFiles", "ATTACHMENT_TREE");
        drop(dict, "EmbeddedFiles");
      }
      if (
        sub === "FileAttachment" &&
        get("FS") instanceof PDFDict &&
        (get("FS") as PDFDict).has(key("EF"))
      )
        discard(item);
      if (dict === names && has("JavaScript")) {
        mark(entry, "JavaScript", "SCRIPT_TREE");
        drop(dict, "JavaScript");
      }
      const script = get("JS");
      if (
        action === "JavaScript" ||
        script instanceof PDFString ||
        script instanceof PDFHexString ||
        script instanceof PDFStream
      ) {
        mark(entry, action === "JavaScript" ? "JavaScript" : "JS", "SCRIPT");
        scripts++;
        if (
          script instanceof PDFStream ||
          script instanceof PDFString ||
          script instanceof PDFHexString
        )
          discard(script);
        if (action === "JavaScript" || type === "Action") discard(item);
        else drop(dict, "JS");
      }
      if (actions.has(action) || media.has(sub) || media.has(type)) {
        mark(
          entry,
          actions.has(action) ? action : media.has(sub) ? sub : type,
          "ACTIVE_MEDIA_OR_FORM",
        );
        other++;
        discard(item);
      }
      for (const k of [
        "RichMedia",
        "RichMediaContent",
        "RichMediaSettings",
        "Rendition",
        "Movie",
        "Sound",
      ]) {
        if (has(k)) {
          mark(entry, k, "MEDIA_ENTRY");
          drop(dict, k);
          other++;
        }
      }
    }
    const blocked = findings.some(
      (f) =>
        f.ruleCode === "LAUNCH_ACTION" ||
        f.ruleCode === "EXECUTABLE_ATTACHMENT",
    );
    const rejectedReasons = blocked
      ? [danger]
      : findings.length && mode === "strict"
        ? [strict]
        : [];
    let workingBytes: Uint8Array | undefined;
    const embedded = findings.some(
      (f) => f.ruleCode === "EMBEDDED_FILE" || f.ruleCode === "ATTACHMENT_TREE",
    );
    const javascript =
      scripts > 0 || findings.some((f) => f.ruleCode === "SCRIPT_TREE");
    if (!rejectedReasons.length && findings.length) {
      clean(pdf, remove, edits);
      workingBytes = await PDFStreamWriter.forContext(
        pdf.context,
        100,
      ).serializeToBuffer();
      const notice = (n: number, what: string) =>
        warnings.push(
          `We removed ${n} ${what}${n === 1 ? "" : "s"} from this PDF to keep it safe. Your text and pages are unchanged.`,
        );
      if (javascript) notice(scripts || 1, "script");
      if (attachments || embedded) notice(attachments || 1, "attachment");
      if (provenance)
        warnings.push(
          "Keep the original PDF to verify its Content Credentials (C2PA). They are removed from the working copy.",
        );
      if (other) notice(other, "interactive item");
    }
    if (hasXfa)
      warnings.push(
        "This PDF contains an XFA form. Its fields may change when edited.",
      );
    if (pdf.structure.hasDigitalSignature)
      warnings.push("Editing this PDF can invalidate its digital signature.");
    return {
      safeToProcess: !rejectedReasons.length,
      findings,
      workingBytes,
      hasJavaScript: javascript,
      hasAutomaticActions,
      hasEmbeddedFiles: attachments > 0 || embedded,
      hasForms,
      hasDigitalSignatures: pdf.structure.hasDigitalSignature,
      hasExternalUris,
      rejectedReasons,
      warnings,
    };
  }
}
