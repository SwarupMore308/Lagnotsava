"use client";

import { THUMB_WIDTH, type InvitationData, type Photo } from "./schema";

/** Browser-side helpers: API calls, saved edit keys, and photo upload. */

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

export async function api<T>(url: string, o: { method?: string; token?: string; body?: unknown; keepalive?: boolean } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method: o.method ?? "GET",
      keepalive: o.keepalive,
      headers: { ...(o.token ? { "x-edit-token": o.token } : {}), ...(o.body ? { "Content-Type": "application/json" } : {}) },
      body: o.body ? JSON.stringify(o.body) : undefined,
    });
  } catch {
    throw new ApiError("No connection. Check your internet and try again.", 0);
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(json.error ?? "Something went wrong. Try again.", res.status);
  return json as T;
}

/* ---------- edit keys and local draft ---------- */

export type Session = { id: string; token: string };
const DRAFT = "wm:draft";
const KEYS = "wm:keys";

function readLocal<T>(key: string): T | null {
  try { return JSON.parse(localStorage.getItem(key) ?? "null"); } catch { return null; }
}
function writeLocal(key: string, v: unknown) {
  try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* private mode or full: server copy still exists */ }
}

export type LocalDraft = { session: Session | null; data: InvitationData; step: number };
export const loadLocalDraft = () => readLocal<LocalDraft>(DRAFT);
export const saveLocalDraft = (d: LocalDraft) => writeLocal(DRAFT, d);
export const clearLocalDraft = () => { try { localStorage.removeItem(DRAFT); } catch { /* nothing stored */ } };

export function rememberKey(s: Session) {
  writeLocal(KEYS, { ...(readLocal<Record<string, string>>(KEYS) ?? {}), [s.id]: s.token });
}
/** The key arrives in the #fragment, which browsers never send to a server. */
export function findKey(id: string): string | null {
  const fromHash = new URLSearchParams(window.location.hash.slice(1)).get("key");
  if (fromHash) {
    rememberKey({ id, token: fromHash });
    return fromHash;
  }
  return readLocal<Record<string, string>>(KEYS)?.[id] ?? null;
}
export const manageUrl = (s: Session) => `${window.location.origin}/manage/${s.id}#key=${s.token}`;

/* ---------- photos ---------- */

export const ACCEPT = "image/jpeg,image/png,image/webp";
const MAX_INPUT = 20 * 1024 * 1024;

export function checkFile(f: File): string | null {
  if (!ACCEPT.split(",").includes(f.type)) return `${f.name} isn't a JPG, PNG or WebP photo.`;
  if (f.size > MAX_INPUT) return `${f.name} is larger than 20 MB.`;
  return null;
}

const MAX_SIDE = 1600;

export type Area = { x: number; y: number; width: number; height: number };
async function toBlob(canvas: HTMLCanvasElement, name: string) {
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.93));
  if (!blob) throw new Error(`${name} could not be prepared.`);
  return blob;
}
/** The photo upright, turned by quarter turns, at a size every phone can hold in memory. */
export async function openImage(file: Blob & { name?: string }, turns: number) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => {
    throw new Error(`${file.name ?? "This photo"} could not be opened. Try saving it as a JPG.`);
  });
  const k = Math.min(1, 2800 / Math.max(bitmap.width, bitmap.height));
  const [w, h] = [Math.round(bitmap.width * k), Math.round(bitmap.height * k)];
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = turns % 2 ? [h, w] : [w, h];
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff"; // transparent PNGs
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((turns * Math.PI) / 2);
  ctx.drawImage(bitmap, -w / 2, -h / 2, w, h);
  bitmap.close();
  return { url: URL.createObjectURL(await toBlob(canvas, file.name ?? "photo")), w: canvas.width, h: canvas.height };
}
export async function cropImage(url: string, a: Area, name: string) {
  const img = new Image();
  img.src = url;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(a.width));
  canvas.height = Math.max(1, Math.round(a.height));
  canvas.getContext("2d")!.drawImage(img, a.x, a.y, a.width, a.height, 0, 0, canvas.width, canvas.height);
  return new File([await toBlob(canvas, name)], name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
}
/** An uploaded photo, fetched back so it can be cropped again. */
export async function fetchPhoto(url: string) {
  const res = await fetch(url).catch(() => null);
  if (!res?.ok) throw new Error("That photo could not be loaded. Check your connection and try again.");
  return new File([await res.blob()], "photo.jpg", { type: "image/jpeg" });
}

/** A full-size and a small copy. Re-encoding also strips GPS data. */
async function prepare(file: File) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => {
    throw new Error(`${file.name} could not be opened. Try saving it as a JPG.`);
  });
  const encode = async (scale: number) => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff"; // transparent PNGs
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.8));
    if (!blob) throw new Error(`${file.name} could not be prepared.`);
    return { blob, w: canvas.width, h: canvas.height };
  };
  try {
    const full = await encode(Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height)));
    const small = await encode(Math.min(1, THUMB_WIDTH / bitmap.width, MAX_SIDE / bitmap.height));
    return { full, small };
  } finally {
    bitmap.close();
  }
}

type FileKind = "photo" | "preview" | "mp3" | "m4a";
const MIME: Record<FileKind, string> = { photo: "image/jpeg", preview: "image/jpeg", mp3: "audio/mpeg", m4a: "audio/mp4" };

function put(url: string, blob: Blob, type: string, onProgress: (p: number) => void = () => {}) {
  // XMLHttpRequest because fetch cannot report upload progress.
  return new Promise<void>((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open("PUT", url);
    x.setRequestHeader("Content-Type", type);
    x.setRequestHeader("Cache-Control", "max-age=31536000");
    x.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    x.onload = () => (x.status < 300 ? resolve() : reject(new Error("The file did not upload. Try again.")));
    x.onerror = () => reject(new Error("The file did not upload. Check your connection and try again."));
    x.send(blob);
  });
}
const requestUpload = (s: Session, kind: FileKind) =>
  api<{ path: string; url: string; thumbUrl?: string }>(`/api/invitations/${s.id}/uploads?kind=${kind}`, { method: "POST", token: s.token });

export async function uploadFile(s: Session, blob: Blob, kind: Exclude<FileKind, "photo">, onProgress?: (p: number) => void) {
  const { path, url } = await requestUpload(s, kind);
  await put(url, blob, MIME[kind], onProgress);
  return path;
}

export async function uploadPhoto(s: Session, file: File, onProgress: (p: number) => void): Promise<Photo> {
  onProgress(0.05);
  const { full, small } = await prepare(file);
  onProgress(0.3);
  const { path, url, thumbUrl } = await requestUpload(s, "photo");
  await Promise.all([
    put(url, full.blob, MIME.photo, (p) => onProgress(0.3 + p * 0.7)),
    put(thumbUrl!, small.blob, MIME.photo),
  ]);
  return { path, w: full.w, h: full.h, thumb: true };
}

export async function uploadSong(s: Session, file: File, onProgress: (p: number) => void) {
  const kind = /\.m4a$/i.test(file.name) || file.type === "audio/mp4" || file.type === "audio/x-m4a" ? "m4a" : "mp3";
  if (!/\.(mp3|m4a)$/i.test(file.name)) throw new Error("Choose an MP3 or M4A file.");
  if (file.size > 8 * 1024 * 1024) throw new Error("That song is larger than 8 MB. Trim it to a minute or two and try again.");
  return uploadFile(s, file, kind, onProgress);
}

export function download(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30_000);
}
