"use client";
import { useEffect, useState } from "react";
import { triggerObjectUrlDownload } from "@pdftoolkit/download-manager";

export function Share({
  name,
  blob,
  source,
}: {
  name: string;
  blob?: Blob;
  source?: { bytes: Uint8Array; mimeType: string };
}) {
  const [file, setFile] = useState<File>();
  const [error, setError] = useState(false);
  useEffect(() => {
    if (!navigator.canShare || !navigator.share) return;
    let active = true;
    async function prepare() {
      const bytes =
        blob ??
        (source
          ? new Blob([source.bytes.slice()], { type: source.mimeType })
          : null);
      if (!bytes?.size || !active) return;
      const f = new File([bytes], name, { type: bytes.type });
      if (navigator.canShare({ files: [f] })) setFile(f);
    }
    void prepare().catch(() => {});
    return () => {
      active = false;
    };
  }, [name, blob, source]);
  if (!file) return null;
  return (
    <>
      <button
        type="button"
        className="min-h-11 underline"
        onClick={() => {
          setError(false);
          navigator.share({ files: [file] }).catch((e) => {
            if (e.name !== "AbortError") setError(true);
          });
        }}
      >
        Save or share
      </button>
      {error && (
        <p role="alert">
          Your file is ready. Please try downloading or sharing it again.
        </p>
      )}
    </>
  );
}
export function Save({ blob, name }: { blob: Blob; name: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="stack">
      <button
        type="button"
        className="primary"
        onClick={() => {
          const url = URL.createObjectURL(blob);
          setFailed(!triggerObjectUrlDownload(url, name));
          setTimeout(() => URL.revokeObjectURL(url), 60000);
        }}
      >
        Download {name.split(".").pop()?.toUpperCase()}
      </button>
      {failed && (
        <p role="alert">
          Your file is ready. Please try downloading or sharing it again.
        </p>
      )}
      <Share blob={blob} name={name} />
    </div>
  );
}
