import { brideShort, firstName, formatDate, formatTime, groomShort, heroPhotos, fileUrl, sceneInfo, sortEvents } from "@/lib/format";
import { drawScene } from "@/lib/art/scenes";
import { createEffect } from "@/lib/effects";
import { WORDS } from "@/lib/i18n";
import { playTune } from "@/lib/music";
import type { InvitationData } from "@/lib/schema";
import { TEMPLATES } from "@/lib/templates";
import { type Box, drawBackdrop, drawStack, type Item, loadFonts, loadPhoto, weddingWords } from "./canvas";

/**
 * Makes the video on the couple's own device: scenes are painted on a
 * canvas in real time and captured with MediaRecorder. No render server, no
 * paid API. The trade-off is that a 30-second video takes 30 seconds to make.
 */
const VIDEO = { w: 720, h: 1280, fps: 30 };

type Scene = { seconds: number; items: Item[] };

async function buildScenes(d: InvitationData): Promise<Scene[]> {
  const t = TEMPLATES[d.template];
  const c = { ...t.colors, ...t.on };
  const words = weddingWords(d);
  const events = sortEvents(d.events).slice(0, 5);
  await loadFonts(t, Object.values(words).join(" ") + events.map((e) => e.name + e.venue).join(" "));

  const text = (s: string, font: "display" | "body", size: number, color: string, gap: number, lead?: number): Item[] =>
    s ? [{ kind: "text", text: s, font, size, color, gap, lead }] : [];
  const lead = /[\u0900-\u0DFF]/.test(words.g + words.b) ? 1.4 : 1.1;
  const scenes: Scene[] = [
    { seconds: 4, items: [...text(words.blessing, "body", 34, c.accent, 0), ...text(words.hosts, "body", 32, c.ink, 40), ...text(d.language === "en" ? "invite you to celebrate" : words.line, "body", 28, c.soft, 34)] },
    { seconds: 4, items: [...text(words.g, "display", 108, c.title, 0, lead), ...text(words.joiner, "display", 46, c.accent, 8), ...text(words.b, "display", 108, c.title, 8, lead)] },
  ];

  const pictures: [string, NonNullable<typeof d.couple.groomPhoto>][] = [];
  if (d.couple.groomPhoto) pictures.push([firstName(d.couple.groomName) || groomShort(d), d.couple.groomPhoto]);
  if (d.couple.bridePhoto) pictures.push([firstName(d.couple.brideName) || brideShort(d), d.couple.bridePhoto]);
  heroPhotos(d).slice(0, 4).forEach((p) => pictures.push(["", p]));
  for (const [caption, p] of pictures) {
    const img = await loadPhoto(p);
    if (img) scenes.push({ seconds: 3.2, items: [{ kind: "photo", img, size: t.scene ? Math.min(660, painterBox(d).h * 0.72) : 660, gap: 0 }, ...text(caption, "display", 64, c.title, 30)] });
  }
  for (const e of events) {
    scenes.push({
      seconds: 3.6,
      items: [...text(e.name, "display", 70, c.title, 0, 1.15), ...text(formatDate(e.date, d.language), "body", 34, c.ink, 30), ...text(formatTime(e.startTime), "body", 34, c.ink, 4), ...text(e.venue, "body", 32, c.soft, 22)],
    });
  }
  scenes.push(
    { seconds: 4.4, items: [...text(words.date, "display", 58, c.title, 0, 1.25), ...text(words.time, "body", 36, c.ink, 16), ...text(words.venue, "body", 38, c.ink, 34), ...text(words.city, "body", 32, c.soft, 6)] },
    { seconds: 4, items: [...text(d.language === "en" ? "We can't wait to celebrate with you" : WORDS[d.language].invited, "body", 34, c.ink, 0), ...text(`${words.g} ${words.joiner} ${words.b}`, "display", 72, c.title, 30, 1.2), ...text(words.tag, "body", 32, c.accent, 26)] },
  );
  return scenes;
}

/** The room a picture leaves for words, measured without painting it. */
function painterBox(d: InvitationData) {
  const t = TEMPLATES[d.template];
  return t.scene ? drawScene(t.scene, VIDEO.w, VIDEO.h, sceneInfo(d)).box : { h: VIDEO.h };
}
const totalSeconds = (s: Scene[]) => s.reduce((a, x) => a + x.seconds, 0);

/** Returns a painter for any moment of the video. */
function painter(d: InvitationData, scenes: Scene[]) {
  const t = TEMPLATES[d.template];
  const ground = document.createElement("canvas");
  ground.width = VIDEO.w;
  ground.height = VIDEO.h;
  const box: Box = drawBackdrop(ground.getContext("2d")!, VIDEO.w, VIDEO.h, t, sceneInfo(d));
  const drift = createEffect(d.effect, VIDEO.w, VIDEO.h);
  let before = 0;
  const ease = (x: number) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;
  return (ctx: CanvasRenderingContext2D, time: number) => {
    ctx.globalAlpha = 1;
    ctx.drawImage(ground, 0, 0);
    drift(ctx, Math.min(0.1, Math.max(0, time - before)));
    before = time;
    let start = 0;
    for (const s of scenes) {
      const p = time - start;
      if (p >= 0 && p < s.seconds) {
        const inn = ease(p / 0.9);
        const out = ease((s.seconds - p) / 0.5);
        ctx.save();
        ctx.globalAlpha = Math.min(inn, out);
        // The chosen motion style shapes how each scene arrives and leaves.
        const [cx, cy] = [VIDEO.w / 2, VIDEO.h / 2];
        const size = d.motion === "cinematic" ? 1.12 - 0.12 * inn + (p / s.seconds) * 0.03 : d.motion === "playful" ? 1 + Math.sin(Math.min(1, p / 0.8) * Math.PI) * 0.06 - (1 - inn) * 0.25 : 1;
        ctx.translate(cx, cy);
        ctx.scale(size, size);
        if (d.motion === "playful") ctx.rotate((1 - inn) * -0.05);
        ctx.translate(-cx, -cy);
        drawStack(ctx, t, { ...box, y: box.y + (1 - inn) * 34 }, s.items, t.id === "minimal" || t.align === "left" ? "left" : "center", 1 + (p / s.seconds) * 0.09);
        ctx.restore();
        return;
      }
      start += s.seconds;
    }
  };
}

/** `safe` means H.264 picture and AAC (or no) sound: what WhatsApp and iPhones play. */
const isSafe = (mime: string) => /avc1|avc3/i.test(mime) && !/opus/i.test(mime);

export function videoType(music: boolean): { mime: string; ext: "mp4" | "webm"; safe: boolean } | null {
  if (typeof MediaRecorder === "undefined" || !HTMLCanvasElement.prototype.captureStream) return null;
  // An .mp4 can hold codecs that phones refuse, so name the codec, not just the container.
  const h264 = ["avc1.42E01F", "avc1.4D401F", "avc1.64001F"];
  const list = [
    ...h264.map((v) => `video/mp4;codecs=${v}${music ? ",mp4a.40.2" : ""}`),
    ...(music ? h264.map((v) => `video/mp4;codecs=${v},opus`) : []),
    "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm",
  ];
  const mime = list.find((m) => MediaRecorder.isTypeSupported(m));
  return mime ? { mime, ext: mime.includes("mp4") ? "mp4" : "webm", safe: isSafe(mime) } : null;
}

type RecordOptions = { music: boolean; signal: AbortSignal; onProgress: (p: number) => void };

export async function recordVideo(canvas: HTMLCanvasElement, d: InvitationData, o: RecordOptions) {
  const type = videoType(o.music);
  if (!type) throw new Error("This browser can't make videos. Open this page in Chrome, Edge or Safari on a computer.");
  // Created before any await, while the tap that started this still counts.
  const audio = o.music ? new AudioContext() : null;
  try {
    return await record(canvas, d, type, audio, o);
  } finally {
    setTimeout(() => audio?.close(), 1000); // lets the music fade first
  }
}

async function record(canvas: HTMLCanvasElement, d: InvitationData, type: NonNullable<ReturnType<typeof videoType>>, audio: AudioContext | null, o: RecordOptions) {
  await audio?.resume();
  // A song the couple uploaded can go in the video. A YouTube song cannot: only its player may play it.
  let own: AudioBuffer | null = null;
  if (audio && d.music.kind === "upload" && d.music.path) {
    const res = await fetch(fileUrl({ path: d.music.path })).catch(() => null);
    own = res?.ok ? await audio.decodeAudioData(await res.arrayBuffer()).catch(() => null) : null;
    if (!own) throw new Error("Your song could not be opened. Upload it again as an MP3, or make the video without music.");
  }
  const scenes = await buildScenes(d);
  const paint = painter(d, scenes);
  const total = totalSeconds(scenes);
  canvas.width = VIDEO.w;
  canvas.height = VIDEO.h;
  const ctx = canvas.getContext("2d")!;
  paint(ctx, 0);

  const stream = canvas.captureStream(VIDEO.fps);
  let stopMusic = () => {};
  if (audio) {
    const out = audio.createMediaStreamDestination();
    if (own) {
      const src = audio.createBufferSource();
      const gain = audio.createGain();
      src.buffer = own; src.loop = true;
      gain.gain.setValueAtTime(0.9, audio.currentTime + total - 2);
      gain.gain.linearRampToValueAtTime(0, audio.currentTime + total);
      src.connect(gain).connect(out);
      src.start(0, Math.min(d.music.start, Math.max(0, own.duration - 5)));
      src.loopStart = d.music.start < own.duration ? d.music.start : 0;
      src.loopEnd = own.duration;
      stopMusic = () => src.stop();
    } else stopMusic = playTune(audio, out, d.music.tune);
    out.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
  }
  const rec = new MediaRecorder(stream, { mimeType: type.mime, videoBitsPerSecond: 5_000_000 });
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);

  // Browsers stop painting hidden tabs, so pause both clock and recorder.
  let elapsed = 0;
  let last = performance.now();
  const onVisibility = () => {
    if (document.hidden) { if (rec.state === "recording") rec.pause(); audio?.suspend(); }
    else { if (rec.state === "paused") rec.resume(); audio?.resume(); last = performance.now(); }
  };
  document.addEventListener("visibilitychange", onVisibility);
  try {
    await new Promise<void>((resolve, reject) => {
      rec.onstop = () => resolve();
      rec.onerror = () => reject(new Error("The video could not be recorded on this device."));
      rec.start(1000);
      const frame = (now: number) => {
        if (o.signal.aborted) { rec.stop(); return reject(new DOMException("Cancelled", "AbortError")); }
        if (!document.hidden) elapsed += Math.min(0.25, (now - last) / 1000);
        last = now;
        paint(ctx, Math.min(elapsed, total - 0.02));
        o.onProgress(Math.min(1, elapsed / total));
        if (elapsed >= total) rec.stop(); else requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
  } finally {
    document.removeEventListener("visibilitychange", onVisibility);
    stopMusic();
    stream.getTracks().forEach((tr) => tr.stop());
  }
  // The recorder reports the codec it really used.
  return { blob: new Blob(chunks, { type: type.mime.split(";")[0] }), ext: type.ext, safe: isSafe(rec.mimeType || type.mime) };
}
