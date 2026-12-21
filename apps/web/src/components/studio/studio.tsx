"use client";
import { useState, useEffect, useRef, useMemo } from "react";
import {
  ArrowLeft,
  LockKeyhole,
  Upload,
  Camera,
  LoaderCircle,
} from "lucide-react";
import { useHydrated } from "@/hooks/use-hydrated";
import { targets, type Target } from "@pdftoolkit/tool-registry";
import type { ToolDefinition } from "@pdftoolkit/types";
import { detectClientDeviceLimits } from "@/lib/device-limits";
import { getPdfToolInputLimits } from "../tools/pdf-tool-limits";
import { UploadLimits } from "../tools/workspace-launch-button";
import {
  activeRule,
  notices,
  dimensionError,
  fileRange,
  mm,
  papers,
  pixels,
  sheetPlan,
  type Notice,
} from "./presets";
import {
  defaults,
  frameInk,
  loadImage,
  initialFrame,
  mark,
  render,
  canvas,
  encode,
  toBlob,
  readPicture,
  type Frame,
  type Settings,
} from "./image";
import {
  Choices,
  Numeric,
  Dimensions,
  Framing,
  Paper,
  NoticePicker,
} from "./controls";
import { MarkControls } from "./mark-controls";
import { Save } from "./save";
import "./studio.css";
type DocumentData = Awaited<
  ReturnType<typeof import("@pdftoolkit/pdf-engine").readDocument>
>;
type Item = { file: File; image: HTMLImageElement; frame: Frame };
type Output = {
  blob: Blob;
  image?: HTMLImageElement;
  sheet?: Blob;
  warning?: string;
};
const types = "image/jpeg,image/png,image/webp";
function info(img: HTMLImageElement) {
  const w = img.naturalWidth,
    h = img.naturalHeight;
  function gcd(a: number, b: number): number {
    return b ? gcd(b, a % b) : a;
  }
  const d = gcd(w, h);
  return w + " × " + h + " px · " + w / d + ":" + h / d;
}
function paint(
  container: HTMLDivElement | null,
  source: HTMLImageElement | HTMLCanvasElement,
) {
  if (!container) return;
  if (source instanceof HTMLImageElement) {
    const ratio = Math.min(
      1,
      1400 / Math.max(source.naturalWidth, source.naturalHeight),
    );
    const c = canvas(
      Math.max(1, Math.round(source.naturalWidth * ratio)),
      Math.max(1, Math.round(source.naturalHeight * ratio)),
    );
    c.getContext("2d")!.drawImage(source, 0, 0, c.width, c.height);
    container.replaceChildren(c);
  } else container.replaceChildren(source);
}
function message(e: unknown) {
  return e instanceof Error &&
    e.message &&
    !/canvas|undefined|object|failed to execute|is not|memory access/i.test(
      e.message,
    )
    ? e.message
    : "We couldn't open this file. Try downloading it again.";
}

export function Studio({
  tool,
  preset,
}: {
  tool: ToolDefinition;
  preset?: string;
}) {
  const [slug] = useState(
    () =>
      preset ??
      (typeof window === "undefined"
        ? null
        : new URLSearchParams(window.location.search).get("preset")),
  );
  const initial = targets.find((t) => t.slug === slug && t.toolId === tool.id);
  const [manual] = useState(() =>
    typeof window === "undefined" ||
    preset ||
    tool.id !== "exam-photo-signature-resizer"
      ? null
      : new URLSearchParams(window.location.search).get("application"),
  );
  const manualNotice = notices.find(
    (n) => n.status === "manual" && n.name === manual,
  );
  return (
    <Editor
      key={initial?.slug ?? tool.id}
      tool={tool}
      initial={initial}
      manual={manualNotice}
      embedded={Boolean(preset)}
    />
  );
}
function Editor({
  tool,
  initial,
  manual,
  embedded,
}: {
  tool: ToolDefinition;
  initial?: Target;
  manual?: Notice;
  embedded: boolean;
}) {
  const Root = embedded ? "section" : "main";
  const interactive = useHydrated();
  const id = tool.id;
  const prepare = [
    "passport-size-photo-maker",
    "signature-resizer",
    "exam-photo-signature-resizer",
  ].includes(id);
  const multi = tool.limits.maxFiles > 1,
    pdf = tool.inputFormats.includes("pdf");
  const toPdf = id === "image-to-pdf",
    blank = id === "add-blank-pages-to-pdf",
    report = !tool.outputFormats.length;
  const collage = id === "photo-collage-maker";
  const marks = [
    "watermark-pdf",
    "sign-pdf",
    "watermark-image",
    "add-text-to-image",
  ].includes(id);
  const initialNotice = initial?.notice ?? manual ?? notices[0]!;
  const initialSignature =
    id === "signature-resizer" || initialNotice.live === "only";
  const [notice, setNotice] = useState(initialNotice);
  const [sig, setSig] = useState(initialSignature);
  const rule = activeRule(notice, sig);
  const [generation, setGeneration] = useState(0);
  const blocked =
    notice.info ||
    (!sig && notice.live === "only") ||
    (sig && notice.name.startsWith("PAN Form"));
  function start(signature: boolean): Settings {
    return {
      ...defaults,
      ...(prepare
        ? signature
          ? { width: 150, height: 50, padding: 5 }
          : { width: 35, height: 45, unit: "mm" as const }
        : {}),
      ...(!prepare && id !== "image-background-color"
        ? { transparent: !multi, format: "png" }
        : {}),
      ...(id.includes("watermark")
        ? { opacity: 45, rotation: -25, text: "DRAFT" }
        : {}),
      ...(id === "sign-pdf" ? { method: "Draw", font: "cursive" } : {}),
    };
  }
  function settingsFor(n: Notice, signature: boolean): Settings {
    const r = activeRule(n, signature);
    const base = start(signature);
    if (r)
      return {
        ...base,
        width: r.size[0],
        height: r.size[1],
        unit: r.unit,
        min: r.kb?.[0] ?? 0,
        max: r.kb?.[1] ?? 0,
      };
    if (
      initial &&
      initial.group !== "exam" &&
      n === initialNotice &&
      signature === initialSignature
    )
      return {
        ...base,
        width: initial.width!,
        height: initial.height!,
        unit: initial.unit!,
        dpi: initial.dpi ?? 300,
        min: initial.minKB ?? 0,
        max: initial.maxKB ?? 0,
      };
    return base;
  }
  const [s, set] = useState(() => settingsFor(notice, sig));
  const [items, setItems] = useState<Item[]>([]),
    [documentData, setDocument] = useState<DocumentData>();
  const [asset, setAsset] = useState<HTMLImageElement>(),
    [drawing, setDrawing] = useState<HTMLCanvasElement>();
  const [active, setActive] = useState(0),
    [result, setResult] = useState<Output>();
  const [status, setStatus] = useState(""),
    [error, setError] = useState(""),
    [previewError, setPreviewError] = useState("");
  const job = useRef<AbortController | null>(null),
    view = useRef<HTMLDivElement>(null),
    original = useRef<HTMLDivElement>(null),
    final = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    x: number;
    y: number;
    left: number;
    top: number;
  } | null>(null);
  const resultPanel = useRef<HTMLElement>(null);
  const failure = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (error) failure.current?.scrollIntoView({ block: "nearest" });
    if (result) resultPanel.current?.scrollIntoView({ block: "nearest" });
  }, [error, result]);
  const [revision, setRevision] = useState(0);
  const limits = detectClientDeviceLimits();
  const caps = getPdfToolInputLimits(tool, limits);
  const current = items[active],
    first = items[0];
  const frame = current?.frame ?? initialFrame;
  const swap = id === "rotate-image" && frame.angle % 180 !== 0;
  const width = prepare
    ? pixels(s.width, s.unit, s.dpi)
    : (first?.image[swap ? "naturalHeight" : "naturalWidth"] ?? 0);
  const height = prepare
    ? pixels(s.height, s.unit, s.dpi)
    : (first?.image[swap ? "naturalWidth" : "naturalHeight"] ?? 0);
  const sheet = sheetPlan(
    s.paper,
    s.width * mm(s.unit, s.dpi),
    s.height * mm(s.unit, s.dpi),
    s.margin,
    s.spacing,
  );
  const [print, setPrint] = useState(false);
  const [paperError, setPaperError] = useState("");
  const issue = dimensionError(width, height, rule);
  const photos = useMemo(() => items.map((t) => t.image), [items]);
  const frames = useMemo(() => items.map((t) => t.frame), [items]);
  const [thumb, setThumb] = useState<{
    source: DocumentData;
    page: number;
    img: HTMLImageElement;
  }>();
  const pageImage =
    thumb?.source === documentData && thumb?.page === s.page
      ? thumb?.img
      : undefined;
  function cancel() {
    job.current?.abort();
    job.current = null;
    setStatus("");
  }
  function invalidate() {
    setResult(undefined);
    setError("");
    setPaperError("");
    setPreviewError("");
  }
  function update(p: Partial<Settings>) {
    cancel();
    invalidate();
    set((old) => ({ ...old, ...p }));
  }
  function changeFrame(f: Frame) {
    cancel();
    invalidate();
    setItems((list) =>
      list.map((v, i) => (i === active ? { ...v, frame: f } : v)),
    );
  }
  function resetSettings() {
    cancel();
    invalidate();
    setAsset(undefined);
    setDrawing(undefined);
    setPrint(false);
    setActive(0);
    setNotice(initialNotice);
    setSig(initialSignature);
    setItems((list) => list.map((item) => ({ ...item, frame: initialFrame })));
    set(settingsFor(initialNotice, initialSignature));
    setGeneration((n) => n + 1);
  }
  function resetFiles() {
    cancel();
    invalidate();
    if (initial) resetSettings();
    setItems([]);
    setDocument(undefined);
    setAsset(undefined);
    setDrawing(undefined);
    setActive(0);
    setThumb(undefined);
    set((old) => ({ ...old, page: 1, range: "", text: start(sig).text }));
  }
  function choose(n: Notice, signature: boolean) {
    if (n === notice && sig === signature) return;
    if (
      signature !== sig ||
      n.info ||
      (!signature && n.live === "only") ||
      (signature && n.name.startsWith("PAN Form"))
    )
      resetFiles();
    else {
      cancel();
      invalidate();
      setItems((list) =>
        list.map((item) => ({ ...item, frame: initialFrame })),
      );
    }
    setNotice(n);
    setSig(signature);
    setPrint(false);
    set(settingsFor(n, signature));
  }
  useEffect(
    () => () => {
      job.current?.abort();
    },
    [],
  );
  useEffect(() => {
    if (!documentData || !marks || !documentData.pages[s.page - 1]) return;
    let active = true;
    import("@pdftoolkit/pdf-engine")
      .then((lib) => lib.thumbnail(documentData, s.page))
      .then(async (url) => {
        if (!active) return;
        const img = await loadImage(url);
        if (active) setThumb({ source: documentData, page: s.page, img });
      })
      .catch(() => {
        if (active)
          setError(
            "We couldn't preview this PDF page. Try another page or file.",
          );
      });
    return () => {
      active = false;
    };
  }, [documentData, s.page, marks]);
  useEffect(() => {
    if (result?.image) paint(final.current, result.image);
  }, [result]);
  useEffect(() => {
    if (!pdf && current?.image) paint(original.current, current.image);
  }, [pdf, current?.image]);
  useEffect(() => {
    if (!first) return;

    const handle = requestAnimationFrame(() => {
      try {
        setPreviewError("");
        if (report || blank || toPdf) return;
        if (pdf) {
          if (!pageImage) {
            view.current?.replaceChildren();
            return;
          }
          const c = canvas(pageImage.width, pageImage.height);
          c.getContext("2d")!.drawImage(pageImage, 0, 0);
          mark(c, s, s.method === "Draw" ? drawing : asset);
          paint(view.current, c);
        } else {
          const scale = Math.min(1, 1200 / Math.max(width, height));
          const preview = multi
            ? {
                ...s,
                cell: Math.min(380, s.cell),
                gap: Math.round(s.gap * Math.min(1, 380 / s.cell)),
              }
            : s;
          paint(
            view.current,
            render(
              id,
              photos,
              frames,
              preview,
              Math.max(1, Math.round(width * scale)),
              Math.max(1, Math.round(height * scale)),
              limits.maxImageMegapixels,
              asset,
              sig,
            ),
          );
        }
      } catch (e) {
        view.current?.replaceChildren();
        setPreviewError(message(e));
      }
    });
    return () => cancelAnimationFrame(handle);
  }, [
    photos,
    frames,
    multi,
    first,
    report,
    blank,
    toPdf,
    pageImage,
    pdf,
    s,
    id,
    asset,
    drawing,
    revision,
    width,
    height,
    limits.maxImageMegapixels,
    sig,
  ]);
  async function run(
    label: string,
    task: (signal: AbortSignal) => Promise<void>,
  ) {
    if (job.current) return;
    const control = new AbortController();
    job.current = control;
    setStatus(label);
    invalidate();
    try {
      await new Promise(requestAnimationFrame);
      control.signal.throwIfAborted();
      await task(control.signal);
    } catch (e) {
      if (!control.signal.aborted) setError(message(e));
    } finally {
      if (job.current === control) {
        job.current = null;
        setStatus("");
      }
    }
  }
  function select(files: File[]) {
    if (!files.length || blocked) return;
    void run("Checking files", async (signal) => {
      const next = multi ? [...items] : [],
        errors: string[] = [];
      let pixelsLeft =
        limits.maxImageMegapixels * 1e6 * (multi ? 1.5 : 1) -
        next.reduce(
          (a, b) => a + b.image.naturalWidth * b.image.naturalHeight,
          0,
        );
      for (const file of files) {
        signal.throwIfAborted();
        try {
          if (next.length >= caps.maxFiles) {
            errors.push("This tool accepts up to " + caps.maxFiles + " files.");
            break;
          }
          if (!file.size)
            throw Error("This file is empty. Please select another file.");
          if (
            file.size > caps.maxFileSizeBytes ||
            file.size + next.reduce((a, b) => a + b.file.size, 0) >
              caps.maxBatchSizeBytes
          )
            throw Error("Your file exceeds the permitted upload size.");
          if (pdf) {
            if (!/\.pdf$/i.test(file.name))
              throw Error("Please select a PDF file.");
            const lib = await import("@pdftoolkit/pdf-engine");
            const doc = await lib.readDocument(file, limits, signal);
            signal.throwIfAborted();
            setDocument(doc);
            setThumb(undefined);
            set((old) => ({ ...old, page: 1, range: "" }));
            next.push({ file, image: new Image(), frame: initialFrame });
          } else {
            const image = await readPicture(file, limits, pixelsLeft);
            pixelsLeft -= image.naturalWidth * image.naturalHeight;
            next.push({ file, image, frame: initialFrame });
          }
        } catch (e) {
          errors.push(file.name + " — " + message(e));
        }
      }
      signal.throwIfAborted();
      if (next.length) {
        setItems(next);
        setActive(0);
      }
      setError(errors.join(" "));
    });
  }
  function process() {
    if (!first || result) return;
    void run("Creating and checking your file", async (signal) => {
      let output: Output;
      if (multi && !toPdf && items.length < 2)
        throw Error("Choose at least two images.");
      if (issue) throw Error(issue);
      if (
        s.unit === "px" &&
        prepare &&
        (!Number.isInteger(s.width) || !Number.isInteger(s.height))
      )
        throw Error("Enter whole pixel dimensions.");
      if (s.max && s.min > s.max)
        throw Error("The minimum size must be below the maximum.");
      if (
        marks &&
        (s.method === "Draw"
          ? !drawing
          : s.method === "Upload"
            ? !asset
            : !s.text.trim())
      )
        throw Error("Add your text, drawing or image before continuing.");
      if (pdf && documentData) {
        const lib = await import("@pdftoolkit/pdf-engine");
        let overlay: Blob | undefined;
        if (marks) {
          if (!pageImage) throw Error("Wait for the page preview.");
          const c = canvas(pageImage.width, pageImage.height);
          mark(c, s, s.method === "Draw" ? drawing : asset);
          if (
            !c
              .getContext("2d")!
              .getImageData(0, 0, c.width, c.height)
              .data.some((v, i) => i % 4 === 3 && v > 0)
          )
            throw Error("Move the mark inside the page.");
          overlay = await toBlob(c);
        }
        output = {
          blob: await lib.editDocument(
            documentData.bytes,
            {
              page: s.page,
              range:
                id === "sign-pdf"
                  ? String(s.page)
                  : s.range.trim() || "1-" + documentData.pages.length,
              overlay,
              before: s.before,
              count: s.count,
              paper: s.match ? undefined : papers[s.paper],
              limit: limits.maxPdfPagesPerFile,
            },
            signal,
          ),
        };
      } else if (toPdf) {
        const lib = await import("@pdftoolkit/pdf-engine");
        output = {
          blob: await lib.picturesToPdf(
            photos,
            papers[s.paper],
            s.margin,
            signal,
          ),
        };
      } else {
        const c = render(
          id,
          photos,
          frames,
          s,
          width,
          height,
          limits.maxImageMegapixels,
          asset,
          sig,
        );
        try {
          output = await encode(c, s, signal, prepare);
        } finally {
          c.width = c.height = 0;
        }
        output.warning = fileRange(output.blob.size, s.min, s.max);
        if (prepare && print && !sig) {
          try {
            const lib = await import("@pdftoolkit/pdf-engine");
            output.sheet = await lib.photoSheet(
              output.blob,
              sheet,
              s.guides,
              signal,
            );
          } catch (e) {
            if (!signal.aborted) setPaperError(message(e));
          }
        }
      }
      signal.throwIfAborted();
      setResult(output);
    });
  }
  const props = { s, update };
  const movable = prepare || collage || marks;
  const filename =
    (notice.slug === "upsc-photo-signature-resizer"
      ? sig
        ? "signature"
        : "photo"
      : id) +
    "." +
    (result?.blob.type === "application/pdf" ? "pdf" : s.format);
  const outputPdf = pdf || toPdf;
  const canProcess =
    !previewError && !status && (!marks || !pdf || !!pageImage) && !issue;
  return (
    <Root
      id={embedded ? undefined : "main-content"}
      className="studio"
      style={embedded ? { minHeight: 0, paddingBlock: 1 } : undefined}
    >
      {!embedded && (
        <header>
          <a href={"/" + id + "/"} aria-label="Back to tool">
            <ArrowLeft size={22} />
          </a>
          <h1>{tool.name}</h1>
          <span>
            <LockKeyhole size={17} /> Private processing
          </span>
        </header>
      )}
      {!interactive ? (
        <div className="box animate-pulse mx-auto mt-6 min-h-64" role="status">
          Preparing the private workspace…
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (canProcess && !report) process();
          }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (!status) select(Array.from(e.dataTransfer.files));
          }}
        >
          {prepare && (
            <NoticePicker
              key={generation}
              selected={notice}
              signature={sig}
              rule={rule}
              choose={choose}
            />
          )}
          {!blocked && (
            <>
              <section className={"box upload " + (first ? "compact" : "")}>
                {!first && (
                  <>
                    <Upload size={30} />
                    <h2>
                      {pdf
                        ? "Choose a PDF"
                        : multi
                          ? "Choose your images"
                          : sig
                            ? "Choose a signature"
                            : "Choose an image"}
                    </h2>
                    <p>
                      Drop {pdf ? "a PDF" : "JPG, PNG or WebP"} here or select
                      from your device.
                    </p>
                  </>
                )}
                <div className="chips">
                  <label className="primary file">
                    {first
                      ? multi
                        ? "Add images"
                        : "Replace file"
                      : "Choose " + (multi ? "files" : "file")}
                    <input
                      type="file"
                      disabled={!!status}
                      multiple={multi}
                      accept={pdf ? "application/pdf" : types}
                      onChange={(e) => {
                        select(Array.from(e.target.files ?? []));
                        e.target.value = "";
                      }}
                    />
                  </label>
                  {prepare && !sig && (
                    <label className="file">
                      <Camera size={18} /> Camera
                      <input
                        disabled={!!status}
                        type="file"
                        accept={types}
                        capture="user"
                        onChange={(e) => {
                          select(Array.from(e.target.files ?? []));
                          e.target.value = "";
                        }}
                      />
                    </label>
                  )}
                  {first && (
                    <button type="button" onClick={resetFiles}>
                      Clear All Files
                    </button>
                  )}
                </div>
                <small>
                  <UploadLimits toolId={id} />
                </small>
              </section>
              {status && (
                <div className="box status" role="status">
                  <LoaderCircle className="animate-spin" />
                  {status}
                  <button type="button" onClick={cancel}>
                    Cancel
                  </button>
                </div>
              )}
              {error && (
                <p className="problem" role="alert" ref={failure}>
                  {error}
                </p>
              )}
              {(first || prepare) && (
                <div className="columns">
                  <div className="stack">
                    {!first && (
                      <div className="box">
                        <h2>Preview</h2>
                        <p>
                          Choose a file to compare it with your selected size.
                          Nothing is uploaded.
                        </p>
                      </div>
                    )}
                    {first && (
                      <>
                        {multi && (
                          <section className="box stack">
                            <h2>Order · {items.length}</h2>
                            {items.map((item, i) => (
                              <div className="row" key={i}>
                                <button
                                  type="button"
                                  aria-pressed={i === active}
                                  disabled={!!status}
                                  onClick={() => setActive(i)}
                                >
                                  {item.file.name}
                                </button>
                                {[-1, 1].map((d) => (
                                  <button
                                    key={d}
                                    type="button"
                                    aria-label={d < 0 ? "Move up" : "Move down"}
                                    disabled={!!status || !items[i + d]}
                                    onClick={() => {
                                      const copy = [...items];
                                      copy.splice(i, 1);
                                      copy.splice(i + d, 0, item);
                                      invalidate();
                                      setItems(copy);
                                      setActive(i + d);
                                    }}
                                  >
                                    {d < 0 ? "↑" : "↓"}
                                  </button>
                                ))}
                                <button
                                  type="button"
                                  disabled={!!status}
                                  aria-label="Remove"
                                  onClick={() => {
                                    invalidate();
                                    setItems(items.filter((t) => t !== item));
                                    setActive(0);
                                  }}
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                          </section>
                        )}
                        <section className="box stack">
                          <h2>{pdf ? "Document" : "Original"}</h2>
                          <p className="fileInfo">
                            {current?.file.name} ·{" "}
                            {current?.file.size.toLocaleString()} bytes
                          </p>
                          {documentData ? (
                            <>
                              <strong>{documentData.pages.length} pages</strong>
                              {(report || blank) && (
                                <ol className="pages">
                                  {documentData.pages.map((p, i) => (
                                    <li key={i}>
                                      Page {i + 1} ·{" "}
                                      {((p.width * 25.4) / 72).toFixed(2)} ×{" "}
                                      {((p.height * 25.4) / 72).toFixed(2)} mm
                                    </li>
                                  ))}
                                </ol>
                              )}
                            </>
                          ) : (
                            current && (
                              <>
                                <p>
                                  {info(current.image)} ·{" "}
                                  {current.file.name
                                    .split(".")
                                    .pop()
                                    ?.toUpperCase()}
                                </p>
                                <div className="source" ref={original} />
                              </>
                            )
                          )}
                        </section>
                        {!report && !blank && !toPdf && (
                          <section className="box stack">
                            <h2>Preview</h2>
                            {movable && (
                              <small>
                                Drag to reposition. Use the controls for precise
                                adjustments.
                              </small>
                            )}
                            {pdf && !pageImage && (
                              <p className="animate-pulse">Loading page…</p>
                            )}
                            {previewError && (
                              <p className="problem">{previewError}</p>
                            )}
                            <div
                              className={
                                movable ? "preview movable" : "preview"
                              }
                              ref={view}
                              onPointerDown={(e) => {
                                if (!movable || status) return;
                                e.currentTarget.setPointerCapture(e.pointerId);
                                drag.current = {
                                  x: e.clientX,
                                  y: e.clientY,
                                  left: marks ? s.markX : frame.x,
                                  top: marks ? s.markY : frame.y,
                                };
                              }}
                              onPointerMove={(e) => {
                                const d = drag.current;
                                if (
                                  !d ||
                                  !e.currentTarget.hasPointerCapture(
                                    e.pointerId,
                                  ) ||
                                  status
                                )
                                  return;
                                const rect =
                                    e.currentTarget.getBoundingClientRect(),
                                  bound = (n: number) =>
                                    Math.max(
                                      marks ? 0 : -100,
                                      Math.min(100, Math.round(n)),
                                    );
                                const x = bound(
                                    d.left +
                                      (100 * (e.clientX - d.x)) / rect.width,
                                  ),
                                  y = bound(
                                    d.top +
                                      (100 * (e.clientY - d.y)) / rect.height,
                                  );
                                if (marks) update({ markX: x, markY: y });
                                else changeFrame({ ...frame, x, y });
                              }}
                              onLostPointerCapture={() => {
                                drag.current = null;
                              }}
                            />
                            {sig && (
                              <p className="info">
                                Your signature may be difficult to read. Check
                                every stroke in the enlarged preview and the
                                finished file.
                              </p>
                            )}
                          </section>
                        )}
                      </>
                    )}
                  </div>
                  {!report && (
                    <div className="stack">
                      <fieldset
                        key={generation}
                        className="box stack"
                        disabled={!!status}
                      >
                        <div className="settingsHeading">
                          <h2>Settings</h2>
                          <button type="button" onClick={resetSettings}>
                            Reset settings
                          </button>
                        </div>
                        {prepare && (
                          <>
                            <Dimensions
                              key={notice.name + String(sig)}
                              {...props}
                              rule={rule}
                              signature={sig}
                            />
                            <strong>
                              {width} × {height} px
                            </strong>
                            {issue && <p className="problem">{issue}</p>}
                            {current &&
                              (current.image.naturalWidth < width ||
                                current.image.naturalHeight < height) && (
                                <p className="info">
                                  This image is smaller than the required
                                  dimensions. Enlarging can soften details.
                                </p>
                              )}
                          </>
                        )}
                        {current && sig && (
                          <button
                            type="button"
                            onClick={() => {
                              try {
                                changeFrame(
                                  frameInk(current.image, width, height),
                                );
                                update({ padding: 0 });
                              } catch (e) {
                                setError(message(e));
                              }
                            }}
                          >
                            Fit handwriting on white paper
                          </button>
                        )}
                        {first && (prepare || collage) && (
                          <Framing f={frame} set={changeFrame} />
                        )}
                        {multi && !toPdf && (
                          <>
                            <Choices
                              label="Layout"
                              options={["Grid", "Row", "Column"]}
                              value={s.layout}
                              change={(layout) => update({ layout })}
                            />
                            <Numeric
                              label="Cell size (px)"
                              min={32}
                              max={4096}
                              value={s.cell}
                              change={(cell) => update({ cell })}
                            />
                            <Numeric
                              label="Spacing (px)"
                              max={500}
                              value={s.gap}
                              change={(gap) => update({ gap })}
                            />
                          </>
                        )}
                        {id === "rotate-image" && (
                          <div className="chips">
                            {[0, 90, 180, 270].map((angle) => (
                              <button
                                key={angle}
                                type="button"
                                aria-pressed={frame.angle === angle}
                                onClick={() => changeFrame({ ...frame, angle })}
                              >
                                {angle ? angle + "°" : "Reset"}
                              </button>
                            ))}
                          </div>
                        )}
                        {id === "flip-image" && (
                          <div className="pair">
                            <button
                              type="button"
                              aria-pressed={s.flipX}
                              onClick={() => update({ flipX: !s.flipX })}
                            >
                              Horizontal
                            </button>
                            <button
                              type="button"
                              aria-pressed={s.flipY}
                              onClick={() => update({ flipY: !s.flipY })}
                            >
                              Vertical
                            </button>
                          </div>
                        )}
                        {id === "grayscale-image" && (
                          <Numeric
                            range
                            label="Grayscale %"
                            max={100}
                            value={s.intensity}
                            change={(intensity) => update({ intensity })}
                          />
                        )}
                        {pdf && documentData && (
                          <Numeric
                            label={blank ? "Reference page" : "Preview page"}
                            min={1}
                            max={documentData.pages.length}
                            value={s.page}
                            change={(page) => update({ page })}
                          />
                        )}
                        {id === "watermark-pdf" && (
                          <label>
                            Pages to mark
                            <input
                              placeholder="All pages or e.g. 1, 3-5"
                              value={s.range}
                              onChange={(e) =>
                                update({ range: e.target.value })
                              }
                            />
                          </label>
                        )}
                        {blank && (
                          <>
                            <Choices
                              label="Insert"
                              value={s.before ? "Before" : "After"}
                              options={["Before", "After"]}
                              change={(v) => update({ before: v === "Before" })}
                            />
                            <Numeric
                              label="Blank pages"
                              value={s.count}
                              min={1}
                              max={limits.maxPdfPagesPerFile}
                              change={(count) => update({ count })}
                            />
                          </>
                        )}
                        {(blank || toPdf) && <Paper {...props} blank={blank} />}
                        {marks && (
                          <MarkControls
                            {...props}
                            id={id}
                            draw={(c) => {
                              invalidate();
                              setDrawing(c);
                              setRevision((v) => v + 1);
                            }}
                            upload={(file) => {
                              setAsset(undefined);
                              if (file)
                                void run("Checking image", async (signal) => {
                                  const img = await readPicture(file, limits);
                                  signal.throwIfAborted();
                                  setAsset(img);
                                });
                            }}
                          />
                        )}
                        {!outputPdf && (
                          <>
                            {!(rule && notice.format) && (
                              <Choices
                                label="Output format"
                                value={s.format.toUpperCase()}
                                options={["JPG", "PNG"]}
                                change={(v) =>
                                  update({
                                    format: v.toLowerCase(),
                                    transparent: false,
                                  })
                                }
                              />
                            )}
                            {s.format === "jpg" && (
                              <Numeric
                                label="Maximum quality"
                                range
                                min={12}
                                max={100}
                                value={s.quality}
                                change={(quality) => update({ quality })}
                              />
                            )}
                            {s.format === "png" &&
                              id !== "image-background-color" &&
                              !rule && (
                                <label>
                                  <input
                                    type="checkbox"
                                    checked={s.transparent}
                                    onChange={(e) =>
                                      update({ transparent: e.target.checked })
                                    }
                                  />{" "}
                                  Preserve transparency
                                </label>
                              )}
                            {!s.transparent && !rule && (
                              <label>
                                Background colour
                                <input
                                  type="color"
                                  value={s.background}
                                  onChange={(e) =>
                                    update({ background: e.target.value })
                                  }
                                />
                              </label>
                            )}
                          </>
                        )}
                        {prepare && !sig && (
                          <>
                            <label>
                              <input
                                type="checkbox"
                                checked={print}
                                onChange={(e) => {
                                  invalidate();
                                  setPrint(e.target.checked);
                                }}
                              />{" "}
                              Create a print sheet PDF
                            </label>
                            {print && (
                              <Paper {...props} blank={false} print={sheet} />
                            )}
                          </>
                        )}
                        {first && !result && (
                          <button
                            className="primary"
                            type="submit"
                            disabled={!canProcess}
                          >
                            {status
                              ? "Working…"
                              : outputPdf
                                ? "Create PDF"
                                : "Create image"}
                          </button>
                        )}
                      </fieldset>
                      {result && (
                        <section
                          className="box stack"
                          role="region"
                          aria-label="Result"
                          ref={resultPanel}
                          aria-live="polite"
                        >
                          <h2>
                            {result.warning
                              ? "Check the file size"
                              : "Your file is ready"}
                          </h2>
                          {result.image && (
                            <>
                              <div className="preview" ref={final} />
                              <p>{info(result.image)}</p>
                            </>
                          )}
                          <p>
                            Original{" "}
                            {items
                              .reduce((sum, item) => sum + item.file.size, 0)
                              .toLocaleString()}{" "}
                            bytes · Result {result.blob.size.toLocaleString()}{" "}
                            bytes ({(result.blob.size / 1000).toFixed(3)} KB)
                          </p>
                          {result.warning && (
                            <>
                              <p className="problem">{result.warning}</p>
                              <button
                                type="button"
                                onClick={() => {
                                  document
                                    .querySelector<HTMLInputElement>(
                                      '.studio input[aria-label^="Width"]:enabled,.studio input[aria-label="Max KB"],.studio input[list="dpi"]',
                                    )
                                    ?.focus();
                                }}
                              >
                                Adjust size
                              </button>
                              {s.format === "jpg" && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    document
                                      .querySelector<HTMLInputElement>(
                                        '[aria-label="Maximum quality"]',
                                      )
                                      ?.focus()
                                  }
                                >
                                  Change quality
                                </button>
                              )}
                            </>
                          )}
                          {rule && (
                            <p className="info">
                              Review visual requirements yourself. File checks
                              cannot confirm acceptance by the portal.
                            </p>
                          )}
                          <Save blob={result.blob} name={filename} />
                          {paperError && (
                            <p className="problem">{paperError}</p>
                          )}
                          {result.sheet && (
                            <>
                              <p>
                                {sheet.count} copies · {s.paper}
                              </p>
                              <Save
                                blob={result.sheet}
                                name="photo-sheet.pdf"
                              />
                            </>
                          )}
                        </section>
                      )}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </form>
      )}
    </Root>
  );
}
