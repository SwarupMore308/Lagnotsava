"use client";

import { ACCEPT, checkFile, fetchPhoto, uploadPhoto } from "@/lib/client";
import { fileUrl, thumbUrl } from "@/lib/format";
import { MAX_GALLERY, PHOTO_CATEGORIES, uid } from "@/lib/schema";
import { ArrowLeft, ArrowRight, Crop, Trash2, Upload, X } from "lucide-react";
import { useRef, useState } from "react";
import { useFieldArray, useFormContext } from "react-hook-form";
import { useWizard, type Form } from "./context";
import { useCropper } from "./Cropper";
import { Bar } from "./fields";

type Pending = { key: string; name: string; progress: number; error?: string };
type Category = (typeof PHOTO_CATEGORIES)[number]["id"];

export function GalleryStep() {
  const { control, register, getValues, setValue } = useFormContext<Form>();
  const { fields, remove, move } = useFieldArray({ control, name: "gallery", keyName: "key" });
  const { ensureSession, trackUpload } = useWizard();
  const [category, setCategory] = useState<Category>("couple");
  const [pending, setPending] = useState<Pending[]>([]);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState("");
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const { ask, cropper } = useCropper();
  const dragged = useRef<number | null>(null);

  const room = MAX_GALLERY - fields.length - pending.filter((p) => !p.error).length;

  const add = async (list: FileList | null) => {
    const files = Array.from(list ?? []);
    if (!files.length) return;
    const problems = files.map(checkFile).filter(Boolean) as string[];
    let good = files.filter((f) => !checkFile(f));
    if (good.length > room) {
      problems.push(`You can add up to ${MAX_GALLERY} photos, so ${good.length - Math.max(0, room)} were left out.`);
      good = good.slice(0, Math.max(0, room));
    }
    setNotice(problems.join(" "));
    // Crop one after another, starting from the photo's own shape.
    let skip = false;
    const chosen: File[] = [];
    for (const [i, file] of good.entries()) {
      if (skip) { chosen.push(file); continue; }
      const answer = await ask(file, "original", good.length > 1 ? { count: `${i + 1} of ${good.length}` } : {});
      if (answer === "rest") skip = true;
      if (answer) chosen.push(answer instanceof File ? answer : file);
    }
    good = chosen;
    if (!good.length) return;
    const jobs = good.map((file) => ({ file, key: uid() }));
    setPending((p) => [...p, ...jobs.map((j) => ({ key: j.key, name: j.file.name, progress: 0 }))]);
    jobs.forEach(() => trackUpload(1));

    const session = await ensureSession().catch((e: Error) => e);
    // Photos finish in any order but join the gallery in the order they were
    // picked, because the first one becomes the cover.
    const finished: (Form["gallery"][number] | null)[] = [];
    let joined = 0;
    const join = (at: number, photo: Form["gallery"][number] | null) => {
      finished[at] = photo;
      const ready: Form["gallery"] = [];
      for (; finished[joined] !== undefined; joined++) if (finished[joined]) ready.push(finished[joined]!);
      // Read the list afresh: the couple may have moved to another step meanwhile.
      if (ready.length) setValue("gallery", [...getValues("gallery"), ...ready], { shouldDirty: true });
    };
    const queue = jobs.map((j, at) => ({ ...j, at }));
    const worker = async () => {
      for (let j = queue.shift(); j; j = queue.shift()) {
        const { file, key, at } = j;
        try {
          if (session instanceof Error) throw session;
          const photo = await uploadPhoto(session, file, (progress) => setPending((p) => p.map((x) => (x.key === key ? { ...x, progress } : x))));
          join(at, { ...photo, category });
          setPending((p) => p.filter((x) => x.key !== key));
        } catch (e) {
          join(at, null);
          setPending((p) => p.map((x) => (x.key === key ? { ...x, error: (e as Error).message } : x)));
        } finally {
          trackUpload(-1);
        }
      }
    };
    await Promise.all([worker(), worker(), worker()]); // three at a time
  };

  /** Crops a photo already in the gallery, keeping its place and its type. */
  const recrop = async (path: string) => {
    const old = getValues("gallery").find((p) => p.path === path);
    if (!old) return;
    setNotice("");
    try {
      const answer = await ask(await fetchPhoto(fileUrl(old)), "original");
      if (!(answer instanceof File)) return;
      trackUpload(1);
      setBusy(path);
      try {
        const fresh = await uploadPhoto(await ensureSession(), answer, () => {});
        setValue("gallery", getValues("gallery").map((p) => (p.path === path ? { ...fresh, category: p.category } : p)), { shouldDirty: true });
      } finally { trackUpload(-1); setBusy(""); }
    } catch (e) { setNotice((e as Error).message); }
  };

  return (
    <div className="grid gap-8">
      {cropper}
      <div className={`rounded border-2 border-dashed p-6 text-center transition-colors ${over ? "border-maroon bg-blush" : "border-blush-deep"}`}
        onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setOver(true); } }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { if (e.dataTransfer.files.length) { e.preventDefault(); setOver(false); add(e.dataTransfer.files); } }}>
        <div className="mx-auto flex max-w-md flex-wrap items-end justify-center gap-3">
          <label className="field text-left"><span>Type of photo</span>
            <select className="input w-48" value={category} onChange={(e) => setCategory(e.target.value as Category)}>
              {PHOTO_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </label>
          <button type="button" className="btn btn-main" onClick={() => input.current?.click()} disabled={room <= 0}><Upload size={18} aria-hidden="true" /> Choose photos</button>
        </div>
        <p className="hint mt-4">Or drop them here. JPG, PNG or WebP, up to 20 MB each and {MAX_GALLERY} in total. You can crop each one before it uploads.</p>
        <input ref={input} type="file" multiple accept={ACCEPT} hidden aria-label="Gallery photos" onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
      </div>
      {notice && <p className="err" role="alert">{notice}</p>}

      {pending.length > 0 && (
        <ul className="grid gap-3">
          {pending.map((p) => (
            <li key={p.key} className="flex items-center justify-between gap-4 rounded bg-blush/60 px-4 py-2">
              <span className="min-w-0 truncate">{p.name}{p.error && <span className="err">{p.error}</span>}</span>
              {p.error
                ? <button type="button" className="icon-btn" aria-label={`Dismiss ${p.name}`} onClick={() => setPending((x) => x.filter((y) => y.key !== p.key))}><X size={18} /></button>
                : <Bar value={p.progress} label={`Uploading ${p.name}`} />}
            </li>
          ))}
        </ul>
      )}

      {fields.length > 0 ? (
        <>
          <p className="hint">Drag photos or use the arrows to change the order. The first couple or pre-wedding photo becomes the cover.</p>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {fields.map((f, i) => (
              <li key={f.key} draggable className="overflow-hidden rounded border border-blush-deep bg-white"
                onDragStart={() => { dragged.current = i; }}
                onDragOver={(e) => dragged.current !== null && e.preventDefault()}
                onDrop={(e) => { if (dragged.current !== null) { e.preventDefault(); e.stopPropagation(); move(dragged.current, i); dragged.current = null; } }}
                onDragEnd={() => { dragged.current = null; }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumbUrl(f)} alt={`Photo ${i + 1}`} className="aspect-[4/3] w-full cursor-grab object-cover" draggable={false} />
                <div className="p-2">
                  <label><span className="sr-only">Type of photo {i + 1}</span>
                    <select className="input mt-0" {...register(`gallery.${i}.category`)}>{PHOTO_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
                  </label>
                  <div className="mt-1 flex justify-between">
                    <button type="button" className="icon-btn" disabled={i === 0} onClick={() => move(i, i - 1)} aria-label={`Move photo ${i + 1} earlier`}><ArrowLeft size={18} /></button>
                    <button type="button" className="icon-btn" disabled={i === fields.length - 1} onClick={() => move(i, i + 1)} aria-label={`Move photo ${i + 1} later`}><ArrowRight size={18} /></button>
                    <button type="button" className="icon-btn" disabled={busy === f.path} onClick={() => recrop(f.path)} aria-label={`Crop photo ${i + 1}`}><Crop size={18} /></button>
                    <button type="button" className="icon-btn" onClick={() => remove(i)} aria-label={`Delete photo ${i + 1}`}><Trash2 size={18} /></button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : <p className="hint">No photos yet. You can skip this step: every design also looks complete without photos.</p>}
    </div>
  );
}
