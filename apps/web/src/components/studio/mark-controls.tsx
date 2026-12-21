import { Choices, Numeric, Pen } from "./controls";
import type { Settings } from "./image";

export function MarkControls({
  s,
  id,
  update,
  upload,
  draw,
}: {
  s: Settings;
  id: string;
  update: (p: Partial<Settings>) => void;
  upload: (file?: File) => void;
  draw: (c?: HTMLCanvasElement) => void;
}) {
  const sign = id === "sign-pdf";
  return (
    <>
      {sign && (
        <p className="info">
          Add only your own visual electronic signature. This does not apply a
          digital certificate or verify identity.
        </p>
      )}
      {id !== "add-text-to-image" && (
        <Choices
          label={sign ? "Signature method" : "Watermark"}
          value={s.method}
          options={sign ? ["Draw", "Text", "Upload"] : ["Text", "Upload"]}
          change={(method) => {
            draw();
            update({ method });
          }}
        />
      )}
      {s.method === "Draw" ? (
        <Pen onDraw={draw} />
      ) : s.method === "Upload" ? (
        <label>
          {sign ? "Signature image" : "Logo"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              upload(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
      ) : (
        <>
          <label>
            {sign ? "Type your name" : "Text"}
            <input
              required
              maxLength={160}
              value={s.text}
              onChange={(e) => update({ text: e.target.value })}
            />
          </label>
          <div className="pair">
            <Choices
              label="Font"
              value={s.font}
              options={["sans-serif", "serif", "cursive", "monospace"]}
              change={(font) => update({ font })}
            />
            <Choices
              label="Alignment"
              options={["left", "center", "right"]}
              value={s.align}
              change={(align) => update({ align: align as CanvasTextAlign })}
            />
          </div>
          <label>
            Text colour
            <input
              type="color"
              value={s.colour}
              onChange={(e) => update({ colour: e.target.value })}
            />
          </label>
        </>
      )}
      <Numeric
        label="Size (% of width)"
        range
        min={2}
        max={100}
        value={s.markWidth}
        change={(markWidth) => update({ markWidth })}
      />
      <Numeric
        label="Opacity %"
        range
        min={1}
        max={100}
        value={s.opacity}
        change={(opacity) => update({ opacity })}
      />
      <Numeric
        label="Rotation °"
        range
        min={-180}
        max={180}
        value={s.rotation}
        change={(rotation) => update({ rotation })}
      />
      <Numeric
        label="Horizontal position %"
        range
        max={100}
        value={s.markX}
        change={(markX) => update({ markX })}
      />
      <Numeric
        label="Vertical position %"
        range
        max={100}
        value={s.markY}
        change={(markY) => update({ markY })}
      />
    </>
  );
}
