import { archPath, bananaLeaves, crescent, decoFan, diya, kolam, lantern, mandala, marigold, MARIGOLD, MARIGOLD_YELLOW, nightSky, ogeePath, palm, phulkari, PINK, seaside, spray, starLattice, toran, type Art } from "@/lib/art/shapes";
import { outlineOf } from "@/lib/art/frames";
import { drawScene, type SceneId } from "@/lib/art/scenes";
import type { Box, SceneInfo } from "@/lib/art/stage";
import { brideShort, formatDate, formatTime, groomShort, hashtag, heroPhotos, parentsLine, fileUrl, sceneInfo } from "@/lib/format";
import type { InvitationData, Photo } from "@/lib/schema";
import { WORDS } from "@/lib/i18n";
import { blessingLine, designOf, type Template, TEMPLATES } from "@/lib/templates";

type Ctx = CanvasRenderingContext2D;

function drawArt(ctx: Ctx, art: Art, x: number, y: number, w: number, o: { rotate?: number; alpha?: number; flipY?: boolean; flipX?: boolean } = {}) {
  const s = w / art.w;
  ctx.save();
  ctx.translate(x + w / 2, y + (art.h * s) / 2);
  if (o.rotate) ctx.rotate(o.rotate);
  ctx.scale(s * (o.flipX ? -1 : 1), s * (o.flipY ? -1 : 1));
  ctx.translate(-art.w / 2, -art.h / 2);
  const base = ctx.globalAlpha * (o.alpha ?? 1);
  for (const sh of art.shapes) {
    const p = new Path2D(sh.d);
    ctx.globalAlpha = base * (sh.opacity ?? 1);
    if (sh.fill) { ctx.fillStyle = sh.fill; ctx.fill(p); }
    if (sh.stroke) { ctx.strokeStyle = sh.stroke; ctx.lineWidth = sh.width ?? 1; ctx.stroke(p); }
  }
  ctx.restore();
}

function archAt(x: number, y: number, w: number, h: number, inset = 0, path: (i?: number) => string = archPath, boxH = 420) {
  const p = new Path2D();
  p.addPath(new Path2D(path(inset)), new DOMMatrix([w / 300, 0, 0, h / boxH, x, y]));
  return p;
}

function drawCover(ctx: Ctx, img: HTMLImageElement, x: number, y: number, w: number, h: number, zoom = 1) {
  const s = Math.max(w / img.naturalWidth, h / img.naturalHeight) * zoom;
  const iw = img.naturalWidth * s;
  const ih = img.naturalHeight * s;
  // Slightly above centre: faces sit in the upper half of most portraits.
  ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) * 0.42, iw, ih);
}

/** Paints a whole scene. Its own coordinates already match the canvas. */
function paintScene(ctx: Ctx, id: SceneId, w: number, h: number, info: SceneInfo): Box {
  const scene = drawScene(id, w, h, info);
  for (const g of scene.groups) {
    ctx.save();
    if (g.m) ctx.transform(...g.m);
    const base = ctx.globalAlpha * (g.o ?? 1);
    for (const s of g.shapes) {
      ctx.globalAlpha = base * (s.opacity ?? 1);
      let paint: string | CanvasGradient | undefined = s.fill;
      if (s.g) {
        const q = s.g.to ? ctx.createLinearGradient(...s.g.to) : ctx.createRadialGradient(s.g.at![0], s.g.at![1], 0, ...s.g.at!);
        s.g.stops.forEach(([o, c]) => q.addColorStop(o, c));
        paint = q;
      }
      if (s.text) {
        ctx.fillStyle = paint!; ctx.font = `400 ${s.text.size}px ${s.text.font}`; ctx.textBaseline = "alphabetic";
        ctx.textAlign = s.text.anchor === "middle" ? "center" : (s.text.anchor ?? "start");
        ctx.fillText(s.text.s, s.text.x, s.text.y);
        continue;
      }
      const p = new Path2D(s.d);
      if (paint) { ctx.fillStyle = paint; ctx.fill(p); }
      if (s.stroke) { ctx.strokeStyle = s.stroke; ctx.lineWidth = s.width ?? 1; ctx.lineCap = ctx.lineJoin = s.round ? "round" : "miter" as CanvasLineJoin & CanvasLineCap; ctx.setLineDash(s.dash ?? []); ctx.stroke(p); }
    }
    ctx.restore();
  }
  return scene.box;
}

/** A photo cut to the template's own frame. */
function drawPhoto(ctx: Ctx, t: Template, img: HTMLImageElement, cx: number, top: number, h: number, zoom = 1) {
  const f = t.frame;
  const round = f === "garland" || f === "moon";
  const outline = outlineOf(f);
  const w = round ? h : h * (outline ? 300 / outline.h : 0.76);
  const x = cx - w / 2;
  const cy = top + h / 2;
  let clip = new Path2D();
  if (outline?.matPath) {
    ctx.save(); ctx.shadowColor = "#0004"; ctx.shadowBlur = h * 0.03; ctx.shadowOffsetY = h * 0.012; ctx.fillStyle = outline.mat!;
    ctx.fill(archAt(x, top, w, h, 0, outline.matPath, outline.h)); ctx.restore();
  }
  if (outline) clip = archAt(x, top, w, h, 14, outline.path, outline.h);
  else if (f === "oval") clip.ellipse(cx, cy, w * 0.47, h * 0.47, 0, 0, Math.PI * 2);
  else if (round) clip.arc(cx, cy, h * (f === "moon" ? 0.45 : 0.4), 0, Math.PI * 2);
  else if (f === "window") clip.roundRect(x, top, w, h, [w / 2, w / 2, 0, 0]);
  else clip.rect(x, top, w, h);
  ctx.save();
  ctx.clip(clip);
  drawCover(ctx, img, x, top, w, h, zoom);
  ctx.restore();
  ctx.strokeStyle = t.colors.accent;
  if (outline && !outline.mat) { ctx.lineWidth = h * 0.008; ctx.stroke(archAt(x, top, w, h, 5, outline.path, outline.h)); }
  if (f === "oval") { ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.5, h * 0.5, 0, 0, Math.PI * 2); ctx.stroke(); }
  if (f === "deco") { ctx.lineWidth = 2; ctx.strokeRect(x - 12, top - 12, w + 24, h + 24); }
  if (f === "window") { ctx.lineWidth = h * 0.008; ctx.beginPath(); ctx.roundRect(x - h * 0.02, top - h * 0.02, w + h * 0.04, h + h * 0.04, [w / 2 + h * 0.02, w / 2 + h * 0.02, 0, 0]); ctx.stroke(); }
  if (f === "moon") { ctx.lineWidth = h * 0.008; ctx.beginPath(); ctx.arc(cx, cy, h * 0.475, 0, Math.PI * 2); ctx.stroke(); ctx.save(); ctx.globalAlpha *= 0.35; ctx.lineWidth = h * 0.004; ctx.beginPath(); ctx.arc(cx, cy, h * 0.498, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  if (f === "stitched") {
    ["#F07F1B", "#2B8A5B", "#C2186B"].forEach((c, i) => {
      ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = h * 0.012; ctx.setLineDash([h * 0.03, h * 0.014]); ctx.lineDashOffset = i * h * 0.02;
      const o = h * (0.012 + i * 0.018); ctx.strokeRect(x - o, top - o, w + 2 * o, h + 2 * o); ctx.restore();
    });
  }
  if (f === "garland") {
    const n = 26;
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n;
      drawArt(ctx, { w: 1, h: 1, shapes: marigold(0.5, 0.5, 0.5, i % 2 ? MARIGOLD : MARIGOLD_YELLOW) }, cx + Math.cos(a) * h * 0.445 - h * 0.045, cy + Math.sin(a) * h * 0.445 - h * 0.045, h * 0.09);
    }
  }
}

export type { Box } from "@/lib/art/stage";

/** Paints the ground and ornaments; returns the area that is safe for text. */
export function drawBackdrop(ctx: Ctx, w: number, h: number, t: Template, info: SceneInfo): Box {
  const c = t.colors;
  const m = Math.min(w, h);
  const tall = h > w * 1.2;
  if (t.scene) {
    if (!info.cover) { ctx.fillStyle = c.bg; ctx.fillRect(0, 0, w, h); }
    const box = paintScene(ctx, t.scene, w, h, info);
    if (t.plate) { const p = m * 0.045; ctx.save(); ctx.fillStyle = "#FFFFFF8C"; ctx.strokeStyle = "#FFFFFFDD"; ctx.lineWidth = m * 0.003; ctx.beginPath(); ctx.roundRect(box.x - p, box.y - p, box.w + 2 * p, box.h + 2 * p, m * 0.05); ctx.fill(); ctx.stroke(); ctx.restore(); }
    return box;
  }
  ctx.fillStyle = c.bg;
  ctx.fillRect(0, 0, w, h);
  const inset = (x: number, top: number, bottom = top): Box => ({ x, y: top, w: w - 2 * x, h: h - top - bottom });

  switch (t.id) {
    case "royal": {
      const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.7);
      g.addColorStop(0, "#65142C"); g.addColorStop(1, "#3A0715");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      if (tall) {
        const p = m * 0.05;
        ctx.save();
        const outer = new Path2D(); outer.rect(0, 0, w, h); outer.addPath(archAt(p, p, w - 2 * p, h - 2 * p));
        ctx.clip(outer, "evenodd");
        ctx.fillStyle = "#2B0410"; ctx.fillRect(0, 0, w, h);
        for (const x of [0, w]) drawArt(ctx, mandala(c.accent), x - m * 0.42, -m * 0.42, m * 0.84, { alpha: 0.55 });
        ctx.restore();
        drawArt(ctx, mandala(c.accent), w / 2 - m * 0.6, h / 2 - m * 0.6, m * 1.2, { alpha: 0.1 });
        ctx.strokeStyle = c.accent; ctx.lineWidth = m * 0.005; ctx.stroke(archAt(p, p, w - 2 * p, h - 2 * p));
        ctx.lineWidth = m * 0.0018; ctx.stroke(archAt(p, p, w - 2 * p, h - 2 * p, 7));
        return inset(m * 0.14, h * 0.16, h * 0.07);
      }
      for (const [x, y] of [[0, 0], [w, 0], [0, h], [w, h]]) drawArt(ctx, mandala(c.accent), x - m * 0.34, y - m * 0.34, m * 0.68, { alpha: 0.5 });
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = m * 0.005; ctx.strokeRect(m * 0.045, m * 0.045, w - m * 0.09, h - m * 0.09);
      ctx.lineWidth = m * 0.0018; ctx.strokeRect(m * 0.062, m * 0.062, w - m * 0.124, h - m * 0.124);
      return inset(m * 0.2, m * 0.12);
    }
    case "minimal":
      ctx.fillStyle = c.line;
      ctx.fillRect(m * 0.09, m * 0.09, w - m * 0.18, Math.max(1, m * 0.0015));
      ctx.fillRect(m * 0.09, h - m * 0.09, w - m * 0.18, Math.max(1, m * 0.0015));
      return inset(m * 0.09, m * 0.14);
    case "floral": {
      const s = m * (tall ? 0.6 : 0.5);
      drawArt(ctx, spray(PINK), -s * 0.06, -s * 0.06, s);
      drawArt(ctx, spray(PINK), w - s * 0.94, h - s * 0.94, s, { rotate: Math.PI });
      if (tall) {
        drawArt(ctx, spray(PINK), w - s * 0.5, -s * 0.05, s * 0.55, { flipX: true });
        drawArt(ctx, spray(PINK), -s * 0.05, h - s * 0.5, s * 0.55, { flipY: true });
      }
      return tall ? inset(m * 0.1, h * 0.17) : inset(m * 0.24, m * 0.14);
    }
    case "traditional": {
      const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.65);
      g.addColorStop(0, "#FFFBEE"); g.addColorStop(1, "#FBE3AE");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      const b = m * 0.028;
      ctx.fillStyle = c.accent;
      ctx.fillRect(0, 0, w, b); ctx.fillRect(0, h - b, w, b); ctx.fillRect(0, 0, b, h); ctx.fillRect(w - b, 0, b, h);
      ctx.strokeStyle = c.line; ctx.lineWidth = m * 0.004; ctx.strokeRect(b * 1.4, b * 1.4, w - b * 2.8, h - b * 2.8);
      const swags = w > h * 1.2 ? 7 : 4;
      const garland = toran(swags);
      ctx.save(); ctx.beginPath(); ctx.rect(b, b, w - 2 * b, h); ctx.clip();
      drawArt(ctx, garland, b, b * 0.6, w - 2 * b);
      ctx.restore();
      const top = b + (garland.h / garland.w) * (w - 2 * b);
      const dw = m * 0.085;
      const count = 5;
      for (let i = 0; i < count; i++) drawArt(ctx, diya(), w / 2 + (i - (count - 1) / 2) * dw * 1.5 - dw / 2, h - b - dw * 1.15, dw);
      return { x: m * 0.1, y: top + m * 0.02, w: w - m * 0.2, h: h - top - m * 0.18 };
    }
    case "temple": {
      const s = m * (tall ? 0.56 : 0.44);
      drawArt(ctx, kolam(c.accent), w / 2 - m * 0.4, h - m * 0.44, m * 0.8, { alpha: 0.3 });
      drawArt(ctx, bananaLeaves(), 0, 0, s);
      drawArt(ctx, bananaLeaves(), w - s, 0, s, { flipX: true });
      ctx.strokeStyle = c.accent; ctx.lineWidth = m * 0.005; ctx.strokeRect(m * 0.03, m * 0.03, w - m * 0.06, h - m * 0.06);
      ctx.lineWidth = m * 0.0018; ctx.strokeRect(m * 0.042, m * 0.042, w - m * 0.084, h - m * 0.084);
      return tall ? inset(m * 0.1, h * 0.2, h * 0.12) : inset(w > h * 1.2 ? m * 0.36 : m * 0.2, m * 0.13, m * 0.1);
    }
    case "phulkari": {
      const n = Math.max(8, Math.round(w / (m * 0.1)));
      const strip = phulkari(n);
      const sh = (w / strip.w) * strip.h;
      drawArt(ctx, strip, 0, 0, w);
      drawArt(ctx, strip, 0, h - sh, w, { flipY: true });
      ["#F07F1B", "#2B8A5B", "#C2186B"].forEach((col, i) => {
        ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = m * 0.007; ctx.setLineDash([m * 0.02, m * 0.01]); ctx.lineDashOffset = i * m * 0.012;
        for (const x of [m * (0.025 + i * 0.013), w - m * (0.025 + i * 0.013)]) { ctx.beginPath(); ctx.moveTo(x, sh); ctx.lineTo(x, h - sh); ctx.stroke(); }
        ctx.restore();
      });
      return inset(m * 0.1, sh + m * 0.05);
    }
    case "nikah": {
      const cols = Math.ceil(w / (m * 0.16));
      drawArt(ctx, starLattice(c.accent, cols, Math.ceil(h / (m * 0.16))), 0, 0, cols * m * 0.16, { alpha: 0.17 });
      ctx.fillStyle = c.panel; ctx.strokeStyle = c.line;
      const p = m * 0.07;
      const shape = tall ? archAt(p, p, w - 2 * p, h - 2 * p, 0, ogeePath) : new Path2D();
      if (!tall) shape.rect(p, p, w - 2 * p, h - 2 * p);
      ctx.fill(shape); ctx.lineWidth = m * 0.006; ctx.stroke(shape);
      const inner = tall ? archAt(p, p, w - 2 * p, h - 2 * p, 6, ogeePath) : new Path2D();
      if (!tall) inner.rect(p * 1.3, p * 1.3, w - 2.6 * p, h - 2.6 * p);
      ctx.lineWidth = m * 0.002; ctx.stroke(inner);
      const lw = m * (tall ? 0.13 : 0.11);
      drawArt(ctx, lantern(c.line), m * 0.04, tall ? -m * 0.06 : p, lw);
      drawArt(ctx, lantern(c.line), w - m * 0.04 - lw, tall ? -m * 0.06 : p, lw);
      return tall ? inset(m * 0.15, h * 0.19, h * 0.07) : inset(m * 0.18, m * 0.12);
    }
    case "midnight": {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#0A1130"); g.addColorStop(0.65, c.bg); g.addColorStop(1, "#33306B");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      const sky = nightSky(c.accent);
      const sw = Math.max(w, h * 1.34);
      drawArt(ctx, sky, (w - sw) / 2, 0, sw);
      drawArt(ctx, crescent(c.accent), w - m * 0.34, m * 0.05, m * 0.27);
      for (const [x, y, z] of [[0.07, 0.12, 0.1], [0.2, 0.03, 0.075], [0.86, 0.3, 0.085]] as const) drawArt(ctx, lantern(c.accent), w * x - m * 0.04, tall ? h * y - m * 0.08 : m * (y - 0.06), m * z, { alpha: 0.95 });
      return tall ? inset(m * 0.1, h * 0.18, h * 0.07) : inset(m * 0.24, m * 0.12);
    }
    case "coastal": {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#FFF4E8"); g.addColorStop(1, "#FFD2B8");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      const sea = seaside();
      const sw = Math.max(w, h * 0.55);
      const sy = h - (sw / sea.w) * sea.h * (tall ? 0.74 : 0.42);
      drawArt(ctx, sea, (w - sw) / 2, sy, sw);
      const pw = m * (tall ? 0.36 : 0.3);
      drawArt(ctx, palm(), -pw * 0.3, h - pw * 1.6, pw);
      drawArt(ctx, palm(), w - pw * 0.7, h - pw * 1.45, pw * 0.92, { flipX: true });
      return tall ? inset(m * 0.09, h * 0.06, h * 0.27) : inset(m * 0.14, m * 0.06, m * 0.3);
    }
    default: {
      const s = Math.min(w * 0.86, h * 0.9);
      drawArt(ctx, decoFan(c.accent), (w - s) / 2, h - m * 0.05 - s / 2, s, { alpha: 0.3 });
      ctx.strokeStyle = c.accent;
      const a = m * 0.05;
      ctx.lineWidth = m * 0.003; ctx.strokeRect(a, a, w - 2 * a, h - 2 * a);
      const k = m * 0.09;
      ctx.lineWidth = m * 0.0018;
      for (const [x, y, dx, dy] of [[a, a, 1, 1], [w - a, a, -1, 1], [a, h - a, 1, -1], [w - a, h - a, -1, -1]]) {
        for (const i of [1, 2, 3]) {
          ctx.beginPath(); ctx.moveTo(x + (dx * k * i) / 3, y); ctx.lineTo(x + (dx * k * i) / 3, y + dy * k * (1 - (i - 1) / 3)); ctx.lineTo(x, y + dy * k * (1 - (i - 1) / 3)); ctx.stroke();
        }
      }
      return inset(m * 0.13, m * 0.15);
    }
  }
}

export type Item =
  | { kind: "text"; text: string; font: "display" | "body"; size: number; color: string; gap: number; caps?: boolean; lead?: number }
  | { kind: "photo"; img: HTMLImageElement; size: number; gap: number };

/** Stacks items in a box, shrinking everything together until it fits. */
export function drawStack(ctx: Ctx, t: Template, box: Box, items: Item[], align: "center" | "left" = "center", zoom = 1) {
  const upper = (it: Item & { kind: "text" }) => ((t.id === "luxury" || t.caps) && it.font === "display" ? it.text.toUpperCase() : it.text);
  const face = (it: Item & { kind: "text" }, k: number) => {
    const size = it.size * k * (it.font === "display" ? t.fonts.scale : 1);
    ctx.font = `400 ${size}px ${it.font === "display" ? t.fonts.display : t.fonts.body}`;
    return size;
  };
  const wrap = (text: string) => {
    const lines: string[] = [];
    for (const para of text.split("\n")) {
      let line = "";
      for (const word of para.split(/\s+/)) {
        const next = line ? `${line} ${word}` : word;
        if (line && ctx.measureText(next).width > box.w) { lines.push(line); line = word; } else line = next;
      }
      lines.push(line);
    }
    return lines;
  };
  const measure = (k: number) => {
    let y = 0;
    let wide = false;
    const out = items.map((it, i) => {
      const gap = i ? it.gap * k : 0;
      if (it.kind === "photo") { const o = { y: y + gap, h: it.size * k, lines: [] as string[] }; y += gap + it.size * k; return o; }
      const size = face(it, k);
      const lines = wrap(upper(it));
      if (lines.some((l) => ctx.measureText(l).width > box.w)) wide = true;
      const h = lines.length * size * (it.lead ?? 1.3);
      const o = { y: y + gap, h, lines };
      y += gap + h;
      return o;
    });
    return { out, total: y, ok: y <= box.h && !wide };
  };
  let k = 1;
  let m = measure(k);
  while (!m.ok && k > 0.25) { k *= 0.95; m = measure(k); }

  const top = box.y + (align === "left" ? box.h - m.total : (box.h - m.total) / 2);
  ctx.textBaseline = "middle";
  ctx.textAlign = align;
  const x = align === "center" ? box.x + box.w / 2 : box.x;
  items.forEach((it, i) => {
    const { y, h, lines } = m.out[i];
    if (it.kind === "photo") {
      const pw = h * 0.76;
      drawPhoto(ctx, t, it.img, align === "center" ? x : box.x + pw / 2, top + y, h, zoom);
      return;
    }
    face(it, k);
    ctx.fillStyle = it.color;
    lines.forEach((l, li) => ctx.fillText(l, x, top + y + (h / lines.length) * (li + 0.5)));
  });
}

/* ---------- assets ---------- */

const images = new Map<string, Promise<HTMLImageElement | null>>();
export function loadPhoto(p: Photo): Promise<HTMLImageElement | null> {
  const src = fileUrl(p);
  if (!images.has(src)) {
    images.set(src, new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous"; // needed so the canvas can still be exported
      img.onload = () => resolve(img);
      img.onerror = () => { images.delete(src); resolve(null); };
      img.src = src;
    }));
  }
  return images.get(src)!;
}

export async function loadFonts(t: Template, text: string) {
  // Scenes may letter details in faces of their own.
  const extra = { newspaper: `"UnifrakturCook"`, magazine: `"Tenor Sans"`, vinyl: `"Righteous"`, postcard: `"Special Elite"` }[t.id as string] ?? "";
  const families = `${t.fonts.display},${t.fonts.body},${extra}`.match(/"[^"]+"/g) ?? [];
  await Promise.all(families.map((f) => document.fonts.load(`400 40px ${f}`, text + "Aaॐ").catch(() => [])));
}

/* ---------- cards ---------- */

export const CARD_FORMATS = [
  { id: "portrait", label: "Portrait", use: "Instagram and WhatsApp stories", w: 1080, h: 1920 },
  { id: "square", label: "Square", use: "Instagram posts and WhatsApp chats", w: 1080, h: 1080 },
  { id: "landscape", label: "Landscape", use: "Facebook, email and big screens", w: 1920, h: 1080 },
  { id: "print", label: "Print", use: "5 × 7 inch card at 300 dpi", w: 1500, h: 2100 },
] as const;

/** "weds", "and" or "&", in the invitation's language. */
export function joiner(d: InvitationData) {
  const L = WORDS[d.language];
  const chosen = d.custom.join;
  if (chosen) return chosen === "&" ? "&" : chosen === "and" ? L.and : L.weds;
  if (d.language !== "en") return L.weds;
  const own = TEMPLATES[d.template].join;
  if (own) return own === "and" ? L.and : own;
  return ["minimal", "nikah", "coastal"].includes(d.template) ? L.and : ["floral", "luxury", "midnight"].includes(d.template) ? "&" : L.weds;
}

export function weddingWords(d: InvitationData) {
  const L = WORDS[d.language];
  const gp = parentsLine(d.family.groom);
  const bp = parentsLine(d.family.bride);
  return {
    g: groomShort(d), b: brideShort(d),
    hosts: gp && bp ? `${gp}\n${L.with}\n${bp}` : gp || bp || L.together,
    line: L.cardLine,
    blessing: blessingLine(d),
    date: formatDate(d.details.date, d.language),
    time: formatTime(d.details.time),
    venue: d.details.venue,
    city: [d.details.city, d.details.state].filter(Boolean).join(", "),
    tag: hashtag(d),
    joiner: joiner(d),
  };
}

export async function renderCard(canvas: HTMLCanvasElement, d: InvitationData, w: number, h: number, withPhoto = true) {
  const t = designOf(d);
  const c = { ...t.colors, ...t.on };
  const words = weddingWords(d);
  const [first] = await Promise.all([
    withPhoto && heroPhotos(d)[0] ? loadPhoto(heroPhotos(d)[0]) : null,
    loadFonts(t, Object.values(words).join(" ") + Object.values(sceneInfo(d)).join(" ")),
  ]);
  const cover = t.frame === "cover" ? first : null;
  const photo = cover ? null : first;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const wide = w > h * 1.2;
  const tall = h > w * 1.2;
  if (cover) {
    drawCover(ctx, cover, 0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#1A0F0A77"); g.addColorStop(0.35, "#1A0F0A11"); g.addColorStop(1, "#1A0F0ACC");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }
  let box = drawBackdrop(ctx, w, h, t, { ...sceneInfo(d), cover: !!cover });
  // Text is sized to the space the picture leaves, not to the whole card.
  const u = t.scene ? Math.min(tall ? w * 1.1 : Math.min(w, h) * 1.05, box.w * 1.25) / 1080 : (tall ? w * (photo ? 1 : 1.18) : Math.min(w, h)) / 1080;
  const left = t.id === "minimal" || t.align === "left";

  if (photo && wide) {
    // Landscape: photo on the left, words on the right.
    const pw = box.w * 0.4;
    const ph = Math.min(box.h * 0.94, pw / 0.76);
    drawPhoto(ctx, t, photo, box.x + pw / 2, box.y + (box.h - ph) / 2, ph);
    box = { x: box.x + pw + 40 * u, y: box.y, w: box.w - pw - 40 * u, h: box.h };
  }
  const text = (s: string, font: "display" | "body", size: number, color: string, gap: number, lead?: number): Item[] =>
    s ? [{ kind: "text", text: s, font, size: size * u, color, gap: gap * u, lead }] : [];
  // Indian scripts hang vowel signs below the line, so give them room.
  const lead = /[\u0900-\u0DFF]/.test(words.g + words.b) ? 1.4 : 1.08;
  const nameSize = tall ? 150 : 124;
  // Where the picture leaves little room, keep the essentials so they stay readable.
  const brief = !!t.scene && (!!cover || (photo && !wide ? box.h < h * (tall ? 0.6 : 0.66) : box.h < h * (tall ? 0.57 : 0.5)));
  const when = [words.date, words.time].filter(Boolean).join(brief ? ", " : "\n");
  const where = [words.venue, words.city].filter(Boolean).join(brief ? ", " : "\n");
  const items: Item[] = [
    ...text(words.blessing, "body", 40, c.accent, 0),
    ...(photo && !wide ? [{ kind: "photo", img: photo, size: (brief ? (tall ? 470 : 300) : tall ? 620 : 330) * u, gap: 30 * u } as Item] : []),
    ...((tall || !photo) && !brief ? text(words.hosts, "body", 38, c.soft, 44) : []),
    ...(brief ? [] : text(words.line, "body", 36, c.ink, tall ? 36 : 26)),
    ...text(words.g, "display", nameSize, c.title, 30, lead),
    ...text(words.joiner, "display", 60, c.accent, 6, 1.2),
    ...text(words.b, "display", nameSize, c.title, 6, lead),
    ...text(when, "body", 44, c.ink, brief ? 26 : 44),
    ...text(where, "body", brief ? 42 : 38, c.soft, brief ? 8 : 22),
    ...(tall && !brief ? text(words.tag, "body", 36, c.accent, 36) : []),
  ];
  // Keep the first line grammatical when the hosts line is dropped.
  if (!(tall || !photo)) items.forEach((i) => { if (i.kind === "text" && i.text === "invite you to celebrate the wedding of") i.text = "Celebrate the wedding of"; });
  drawStack(ctx, t, box, items, left ? "left" : "center");
}

export function canvasBlob(canvas: HTMLCanvasElement, type = "image/png", quality?: number) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("The image could not be created."))), type, quality),
  );
}
