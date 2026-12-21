"use client";
import { photoTargets, signatureTargets } from "@pdftoolkit/tool-registry";
import { useRef, useState } from "react";
import { initialFrame, type Frame, type Settings } from "./image";
import {
  matchesNotice,
  notices,
  mm,
  papers,
  photos,
  signatures,
  sheetPlan,
  type Notice,
  type Rule,
  type Unit,
} from "./presets";

export function Choices({
  label,
  value,
  options,
  change,
}: {
  label: string;
  value: string;
  options: readonly string[];
  change: (v: string) => void;
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => change(e.target.value)}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}
export function Numeric({
  label,
  value,
  min = 0,
  max = 12000,
  step = 1,
  change,
  range = false,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  range?: boolean;
  change: (n: number) => void;
}) {
  return (
    <label>
      {label}
      {range ? " · " + value : ""}
      <input
        aria-label={label}
        type={range ? "range" : "number"}
        value={Number.isFinite(value) ? value : ""}
        min={min}
        max={max}
        step={step}
        required
        onChange={(e) => change(e.target.valueAsNumber)}
      />
    </label>
  );
}
export function NoticePicker({
  selected,
  signature,
  choose,
  rule,
}: {
  selected: Notice;
  signature: boolean;
  choose: (n: Notice, sig: boolean) => void;
  rule?: Rule;
}) {
  const [query, setQuery] = useState("");

  const matching = notices.filter((n) => matchesNotice(n, query));
  return (
    <section className="box stack">
      <h2>Application requirements</h2>
      <div className="pair">
        <label>
          Find an application
          <input
            type="search"
            placeholder="Search GATE, SSC, PAN…"
            value={query}
            onChange={(e) => {
              const val = e.target.value;
              setQuery(val);
              const results = notices.filter((n) => matchesNotice(n, val));
              const match =
                results.length === 1 || results.every((n) => n.info)
                  ? results[0]
                  : results.find(
                      (n) => n.name.toLowerCase() === val.trim().toLowerCase(),
                    );
              choose(match ?? notices[0]!, signature);
            }}
          />
        </label>
        <Choices
          label="Application and year"
          value={selected.name}
          options={(matching.includes(selected)
            ? matching
            : [selected, ...matching]
          ).map((n) => n.name)}
          change={(v) =>
            choose(
              notices.find((n) => n.name === v)!,
              signature,
            )
          }
        />
      </div>
      {!matching.length && (
        <p>
          No matching entry.{" "}
          <button
            type="button"
            onClick={() => {
              setQuery("");
              choose(notices[0]!, signature);
            }}
          >
            Use custom size
          </button>
        </p>
      )}
      {!selected.info && (
        <div className="pair">
          {["Photograph", "Signature"].map((v, i) => (
            <button
              type="button"
              key={v}
              aria-pressed={signature === !!i}
              onClick={() => choose(selected, !!i)}
            >
              {v}
            </button>
          ))}
        </div>
      )}
      <div className="info" aria-live="polite">
        {selected.status === "manual" ? (
          <p>
            Please check your latest examination notification before selecting
            the photograph and signature requirements.
          </p>
        ) : (
          <>
            <strong>{selected.name}</strong>
            {selected.status === "historical" && (
              <p>
                Historical notice. Use custom settings from the latest
                notification. The old limits have not been applied.
              </p>
            )}
            {selected.info && <p>{selected.info}</p>}
            {selected.live === "only" && !signature && (
              <p>
                This application requires a live photograph on its official
                portal.
              </p>
            )}
            {selected.status === "verified" &&
              selected.live === "additional" &&
              !signature && (
                <p>
                  The portal also requires live capture. This file cannot
                  replace that step.
                </p>
              )}
            {rule && (
              <>
                <p>{rule.guidance}</p>
                <p>
                  {rule.min
                    ? rule.min.join(" × ") +
                      (rule.max ? " to " + rule.max.join(" × ") : " minimum") +
                      " px"
                    : rule.size.join(" × ") +
                      " " +
                      rule.unit +
                      " (" +
                      (rule.kind === "general"
                        ? "editable starting size"
                        : rule.kind) +
                      ")"}{" "}
                  {rule.ratio && " · Width/height " + rule.ratio.join("–")}{" "}
                  {rule.kb && " · JPG " + rule.kb.join("–") + " KB"}
                </p>
              </>
            )}
            {signature && selected.name.startsWith("PAN Form") && (
              <p>
                Follow the form’s signing instructions. There is no signature
                upload for this physical preset.
              </p>
            )}
            <a href={selected.url} target="_blank" rel="noreferrer">
              {selected.authority} ·{" "}
              {selected.version || "official instructions"}
            </a>{" "}
            · Checked {selected.checked}
          </>
        )}
      </div>
    </section>
  );
}

export function Framing({ f, set }: { f: Frame; set: (v: Frame) => void }) {
  return (
    <>
      <Numeric
        label="Zoom %"
        min={25}
        max={600}
        range
        value={f.zoom}
        change={(zoom) => set({ ...f, zoom })}
      />
      <div className="pair">
        <button
          type="button"
          onClick={() => set({ ...f, angle: (f.angle + 90) % 360 })}
        >
          Rotate 90°
        </button>
        <button type="button" onClick={() => set(initialFrame)}>
          Reset crop
        </button>
      </div>
      <details>
        <summary>Position and straighten</summary>
        {(["x", "y", "angle"] as const).map((k) => (
          <Numeric
            key={k}
            label={
              k === "angle"
                ? "Angle °"
                : k === "x"
                  ? "Horizontal %"
                  : "Vertical %"
            }
            range
            value={f[k]}
            min={k === "angle" ? -360 : -100}
            max={k === "angle" ? 360 : 100}
            step={k === "angle" ? 0.5 : 1}
            change={(v) => set({ ...f, [k]: v })}
          />
        ))}
      </details>
    </>
  );
}
type Props = { s: Settings; update: (p: Partial<Settings>) => void };
export function Dimensions({
  s,
  update,
  signature,
  rule,
}: { signature: boolean; rule?: Rule } & Props) {
  const [custom, setCustom] = useState(false);
  const ratio = useRef<number | null>(null);
  const sizes = signature
    ? signatures
    : [
        ...photos,
        ...photoTargets
          .filter((t) => t.width === 600)
          .map((t) => [t.width!, t.height!, t.unit!] as const),
      ];
  const labels = sizes.map(([w, h, u]) => w + " × " + h + " " + u);
  const dim = (key: "width" | "height", v: number) => {
    const other = key === "width" ? "height" : "width";
    if (ratio.current === null && s.width > 0 && s.height > 0)
      ratio.current = s.width / s.height;
    const value =
      key === "width" ? v / (ratio.current ?? 1) : v * (ratio.current ?? 1);
    update({
      [key]: v,
      ...(s.locked && Number.isFinite(value) && value > 0
        ? { [other]: s.unit === "px" ? Math.max(1, Math.round(value)) : value }
        : {}),
    });
  };
  const physical = rule?.kind === "physical";
  return (
    <>
      {!rule && (
        <Choices
          label="General size"
          value={
            custom
              ? "Custom"
              : (labels.find(
                  (_, i) =>
                    sizes[i]![0] === s.width &&
                    sizes[i]![1] === s.height &&
                    sizes[i]![2] === s.unit,
                ) ?? "Custom")
          }
          options={["Custom", ...labels]}
          change={(v) => {
            const size = sizes[labels.indexOf(v)];
            ratio.current = null;
            setCustom(!size);
            if (size)
              update({ width: size[0], height: size[1], unit: size[2] });
            else update({ locked: false });
          }}
        />
      )}
      {!physical && (
        <Choices
          label="Measurement"
          value={s.unit}
          options={["px", "mm", "cm", "in"]}
          change={(value) => {
            ratio.current = null;
            const unit = value as Unit;
            const factor = mm(s.unit, s.dpi) / mm(unit, s.dpi);
            update({
              width:
                unit === "px" ? Math.round(s.width * factor) : s.width * factor,
              height:
                unit === "px"
                  ? Math.round(s.height * factor)
                  : s.height * factor,
              unit,
            });
          }}
        />
      )}
      <fieldset disabled={physical} className="pair">
        {(["width", "height"] as const).map((k) => (
          <Numeric
            key={k}
            label={(k === "width" ? "Width" : "Height") + " (" + s.unit + ")"}
            step={s.unit === "px" ? 1 : 0.000001}
            min={s.unit === "px" ? 1 : 0.000001}
            value={+s[k].toFixed(6)}
            change={(v) => dim(k, v)}
          />
        ))}
      </fieldset>
      {!physical && (
        <label>
          <input
            type="checkbox"
            checked={s.locked}
            onChange={(e) => {
              ratio.current = null;
              update({ locked: e.target.checked });
            }}
          />{" "}
          Lock frame ratio
        </label>
      )}
      <label>
        Resolution (DPI)
        <input
          list="dpi"
          type="number"
          min={1}
          max={2400}
          required
          value={s.dpi || ""}
          onChange={(e) => update({ dpi: e.target.valueAsNumber })}
        />
        <datalist id="dpi">
          {[72, 96, 150, 200, 300, 600].map((d) => (
            <option key={d}>{d}</option>
          ))}
        </datalist>
      </label>
      {signature && (
        <>
          <Numeric
            label="Padding %"
            range
            max={45}
            value={s.padding}
            change={(padding) => update({ padding })}
          />
          <Numeric
            label="Brightness %"
            range
            min={40}
            max={180}
            value={s.brightness}
            change={(brightness) => update({ brightness })}
          />
          <Numeric
            label="Contrast %"
            range
            min={40}
            max={200}
            value={s.contrast}
            change={(contrast) => update({ contrast })}
          />
        </>
      )}
      {!rule?.kb && (
        <>
          <div className="chips">
            {[5, 10, 15, 20, 25, 30, 40, 50, 100, 150, 200].map((n) => (
              <button
                type="button"
                key={n}
                aria-pressed={!s.min && s.max === n}
                onClick={() => update({ min: 0, max: n })}
              >
                {n} KB
              </button>
            ))}
            {signature &&
              signatureTargets
                .filter((t) => t.minKB)
                .map((t) => (
                  <button
                    key={t.slug}
                    type="button"
                    aria-pressed={s.min === t.minKB && s.max === t.maxKB}
                    onClick={() => update({ min: t.minKB!, max: t.maxKB! })}
                  >
                    {t.label}
                  </button>
                ))}
          </div>
          <div className="pair">
            <Numeric
              label="Min KB"
              max={20000}
              value={s.min}
              change={(min) => update({ min })}
            />
            <Numeric
              label="Max KB"
              max={20000}
              value={s.max}
              change={(max) => update({ max })}
            />
          </div>
          <small>
            0 means no limit. PNG keeps its quality and may exceed the target.
          </small>
        </>
      )}
    </>
  );
}
export function Paper({
  s,
  update,
  print,
  blank,
}: { print?: ReturnType<typeof sheetPlan>; blank: boolean } & Props) {
  return (
    <>
      {blank && (
        <label>
          <input
            type="checkbox"
            checked={s.match}
            onChange={(e) => update({ match: e.target.checked })}
          />{" "}
          Match reference page
        </label>
      )}
      {(!blank || !s.match) && (
        <Choices
          label="Paper"
          options={Object.keys(papers)}
          value={s.paper}
          change={(paper) => update({ paper: paper as Settings["paper"] })}
        />
      )}
      {!blank && (
        <Numeric
          label="Margin (mm)"
          value={s.margin}
          max={100}
          step={0.1}
          change={(margin) => update({ margin })}
        />
      )}
      {print && (
        <>
          <Numeric
            label="Spacing (mm)"
            value={s.spacing}
            max={100}
            step={0.1}
            change={(spacing) => update({ spacing })}
          />
          <label>
            <input
              type="checkbox"
              checked={s.guides}
              onChange={(e) => update({ guides: e.target.checked })}
            />{" "}
            Cutting guides
          </label>
          <p>
            {print.count} copies · {print.cols} across × {print.rows} down.
            Print at 100% scale.
          </p>
        </>
      )}
    </>
  );
}
export function Pen({ onDraw }: { onDraw: (c?: HTMLCanvasElement) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  return (
    <>
      <canvas
        className="pen"
        width={800}
        height={270}
        ref={ref}
        aria-label="Draw your own signature"
        onPointerDown={(e) => {
          const c = e.currentTarget;
          c.setPointerCapture(e.pointerId);
          const ctx = c.getContext("2d")!;
          ctx.lineWidth = 4;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(
            (e.nativeEvent.offsetX * 800) / c.clientWidth,
            (e.nativeEvent.offsetY * 270) / c.clientHeight,
          );
        }}
        onPointerMove={(e) => {
          const c = e.currentTarget;
          if (!c.hasPointerCapture(e.pointerId)) return;
          const ctx = c.getContext("2d")!;
          ctx.lineTo(
            (e.nativeEvent.offsetX * 800) / c.clientWidth,
            (e.nativeEvent.offsetY * 270) / c.clientHeight,
          );
          ctx.stroke();
          onDraw(c);
        }}
      />
      <button
        type="button"
        onClick={() => {
          ref.current!.getContext("2d")!.clearRect(0, 0, 800, 270);
          onDraw();
        }}
      >
        Clear drawing
      </button>
    </>
  );
}
