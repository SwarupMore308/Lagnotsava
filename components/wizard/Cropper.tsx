"use client";

import { cropImage, openImage, type Area } from "@/lib/client";
import { RotateCw, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import Cropper from "react-easy-crop";

export type CropShape = { id: string; label: string; ratio: number };
export const SHAPES = {
  portrait: { id: "portrait", label: "Portrait", ratio: 3 / 4 },
  square: { id: "square", label: "Square", ratio: 1 },
  landscape: { id: "landscape", label: "Landscape", ratio: 3 / 2 },
  story: { id: "story", label: "Tall", ratio: 9 / 16 },
} satisfies Record<string, CropShape>;

type Job = { file: File; shape: keyof typeof SHAPES | "original"; note?: string; count?: string; done: (r: File | "whole" | "rest" | null) => void };

function Dialog({ job }: { job: Job }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [src, setSrc] = useState<{ url: string; w: number; h: number } | null>(null);
  const [turns, setTurns] = useState(0);
  const [shape, setShape] = useState<string>(job.shape);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const area = useRef<Area | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { const el = ref.current!; if (!el.open) el.showModal(); }, []);
  useEffect(() => {
    let live = true;
    let url = "";
    openImage(job.file, turns).then((r) => { url = r.url; if (live) { setSrc(r); setCrop({ x: 0, y: 0 }); setZoom(1); } else URL.revokeObjectURL(r.url); }, (e: Error) => live && setError(e.message));
    return () => { live = false; if (url) URL.revokeObjectURL(url); };
  }, [job.file, turns]);
  const onArea = useCallback((_: Area, px: Area) => { area.current = px; }, []);

  const ratio = shape === "original" ? (src ? src.w / src.h : 1) : SHAPES[shape as keyof typeof SHAPES].ratio;
  const save = async () => {
    if (!src || !area.current) return;
    setBusy(true);
    try { job.done(await cropImage(src.url, area.current, job.file.name)); } catch (e) { setError((e as Error).message); setBusy(false); }
  };
  return (
    <dialog ref={ref} aria-labelledby="crop-title" onCancel={(e) => { e.preventDefault(); job.done(null); }} className="max-h-none w-[min(34rem,96vw)] max-w-none rounded bg-ivory p-0 backdrop:bg-black/65">
      <div className="flex max-h-[96dvh] flex-col">
      <div className="flex items-center justify-between gap-3 px-4 pt-2">
        <h2 id="crop-title" className="font-display text-2xl text-maroon">Crop photo{job.count && <span className="ml-2 font-sans text-base text-soft">{job.count}</span>}</h2>
        <button type="button" className="icon-btn" onClick={() => job.done(null)} aria-label="Cancel this photo"><X /></button>
      </div>
      <p className="hint px-4">{job.note ?? "Drag to move it. Pinch, scroll or use the slider to zoom."}</p>
      <div className="relative mt-2 h-104 min-h-36 shrink bg-ink">
        {src && <Cropper image={src.url} crop={crop} zoom={zoom} aspect={ratio} maxZoom={5} onCropChange={setCrop} onZoomChange={setZoom} onCropComplete={onArea} showGrid objectFit="contain" />}
      </div>
      <div className="grid shrink-0 gap-2.5 p-4">
        {error && <p className="err" role="alert">{error}</p>}
        <div className="flex flex-wrap gap-2" role="group" aria-label="Shape">
          {[...Object.values(SHAPES), { id: "original", label: "Original" }].map((s) => (
            <button key={s.id} type="button" aria-pressed={shape === s.id} onClick={() => setShape(s.id)} className={`min-h-10 rounded border px-2.5 ${shape === s.id ? "border-maroon bg-maroon text-ivory" : "border-blush-deep bg-white hover:border-maroon"}`}>{s.label}</button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <label className="flex flex-1 items-center gap-3"><span>Zoom</span><input type="range" min={1} max={5} step={0.02} value={zoom} onChange={(e) => setZoom(+e.target.value)} className="h-8 w-full accent-maroon" /></label>
          <button type="button" className="btn" onClick={() => setTurns((t) => (t + 1) % 4)}><RotateCw size={18} aria-hidden="true" /> Rotate</button>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-main flex-1 whitespace-nowrap px-3" disabled={!src || busy} onClick={save}>{busy ? "Cropping" : "Use this crop"}</button>
          <button type="button" className="btn whitespace-nowrap px-3" onClick={() => job.done("whole")}>Keep whole photo</button>
          {job.count && <button type="button" className="btn whitespace-nowrap px-3" onClick={() => job.done("rest")}>Skip for the rest</button>}
        </div>
      </div>
      </div>
    </dialog>
  );
}

/** Ask for a crop and wait for the answer. `null` means the couple cancelled this photo. */
export function useCropper() {
  const [job, setJob] = useState<Job | null>(null);
  const ask = useCallback((file: File, shape: Job["shape"], o: { note?: string; count?: string } = {}) =>
    new Promise<File | "whole" | "rest" | null>((resolve) => setJob({ file, shape, ...o, done: (r) => { setJob(null); resolve(r); } })), []);
  return { ask, cropper: job && <Dialog key={job.file.name + job.file.size + (job.count ?? "")} job={job} /> };
}
