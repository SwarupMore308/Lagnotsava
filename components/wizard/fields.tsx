"use client";

import { ACCEPT, checkFile, fetchPhoto, uploadPhoto } from "@/lib/client";
import { fileUrl, thumbUrl } from "@/lib/format";
import type { Photo } from "@/lib/schema";
import { Crop, ImagePlus, Trash2 } from "lucide-react";
import { useId, useRef, useState } from "react";
import { get, useController, useFormContext, type FieldPath } from "react-hook-form";
import { useWizard, type Form } from "./context";
import { useCropper } from "./Cropper";

type Props = { name: FieldPath<Form>; label: string; optional?: boolean; hint?: string; className?: string };

function useField(name: FieldPath<Form>) {
  const { register, formState: { errors } } = useFormContext<Form>();
  const id = useId();
  const error = (get(errors, name) as { message?: string } | undefined)?.message;
  return { register, id, error, aria: { "aria-invalid": !!error, "aria-describedby": error ? id : undefined } };
}
function Label({ label, optional }: { label: string; optional?: boolean }) {
  return <span>{label}{optional && <small> (optional)</small>}</span>;
}

export function Text({ name, label, optional, hint, className, ...rest }: Props & Omit<React.InputHTMLAttributes<HTMLInputElement>, "name">) {
  const f = useField(name);
  return (
    <label className={`field ${className ?? ""}`}>
      <Label label={label} optional={optional} />
      <input className="input" type="text" {...f.aria} {...rest} {...f.register(name)} />
      {f.error ? <span className="err" id={f.id} role="alert">{f.error}</span> : hint && <span className="hint mt-1 block">{hint}</span>}
    </label>
  );
}

export function Area({ name, label, optional, hint, className, ...rest }: Props & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "name">) {
  const f = useField(name);
  return (
    <label className={`field ${className ?? ""}`}>
      <Label label={label} optional={optional} />
      <textarea className="input" rows={3} {...f.aria} {...rest} {...f.register(name)} />
      {f.error ? <span className="err" id={f.id} role="alert">{f.error}</span> : hint && <span className="hint mt-1 block">{hint}</span>}
    </label>
  );
}

type PhotoPath = "couple.groomPhoto" | "couple.bridePhoto" | "family.groom.photo" | "family.bride.photo" | `events.${number}.photo`;

export function PhotoField({ name, label }: { name: PhotoPath; label: string }) {
  const { field } = useController<Form, PhotoPath>({ name });
  const { ensureSession, trackUpload } = useWizard();
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const photo = field.value as Photo | null;
  const { ask, cropper } = useCropper();
  const person = name.startsWith("couple.");

  const pick = async (file?: File) => {
    if (!file) return;
    const bad = checkFile(file);
    setError(bad ?? "");
    if (bad) return;
    const answer = await ask(file, person ? "portrait" : "landscape", person ? { note: "Portrait fits most photo frames. Keep the face near the middle, a little above centre." } : {});
    if (!answer) return;
    if (answer instanceof File) file = answer;
    trackUpload(1);
    setProgress(0);
    try {
      field.onChange(await uploadPhoto(await ensureSession(), file, setProgress));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setProgress(null);
      trackUpload(-1);
    }
  };

  const recrop = async () => {
    if (!photo) return;
    setError("");
    try { await pick(await fetchPhoto(fileUrl(photo))); } catch (e) { setError((e as Error).message); }
  };

  return (
    <div className="field">
      <Label label={label} optional />
      <div className="mt-1 flex items-center gap-4">
        <div className="grid h-24 w-20 shrink-0 place-items-center overflow-hidden rounded-lg bg-blush text-maroon">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumbUrl(photo)} alt="" className="h-full w-full object-cover" />
          ) : <ImagePlus aria-hidden="true" />}
        </div>
        <div className="min-w-0">
          {progress !== null ? (
            <Bar value={progress} label={`Uploading ${label}`} />
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className="btn" onClick={() => input.current?.click()}>{photo ? "Change photo" : "Choose photo"}<span className="sr-only">: {label}</span></button>
              {photo && <button type="button" className="icon-btn" onClick={recrop} aria-label={`Crop ${label}`}><Crop size={18} /></button>}
              {photo && <button type="button" className="icon-btn" onClick={() => field.onChange(null)} aria-label={`Remove ${label}`}><Trash2 size={18} /></button>}
            </div>
          )}
          {error && <p className="err" role="alert">{error}</p>}
        </div>
      </div>
      {cropper}
      <input ref={input} type="file" accept={ACCEPT} hidden aria-label={label} onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
    </div>
  );
}

export function Bar({ value, label }: { value: number; label: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100} className="w-40 max-w-full">
      <div className="h-2 overflow-hidden rounded-full bg-blush-deep"><div className="h-full bg-maroon transition-[width]" style={{ width: `${value * 100}%` }} /></div>
      <span className="hint">{Math.round(value * 100)}%</span>
    </div>
  );
}
