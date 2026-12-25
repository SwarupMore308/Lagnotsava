import { circle, marigold, n, petal, polar, pt, type Art, type Shape } from "./shapes";

/** Single drawings that scenes place, scale and turn. Each fits its own small box. */

type XY = readonly [number, number];
export const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const poly = (...p: XY[]) => "M" + p.map((q) => pt(...q)).join("L") + "Z";
export const line = (...p: XY[]) => "M" + p.map((q) => pt(...q)).join("L");
export const rect = (x: number, y: number, w: number, h: number) => `M${pt(x, y)}h${n(w)}v${n(h)}h${n(-w)}Z`;
export function rrect(x: number, y: number, w: number, h: number, r: number) {
  const q = Math.min(r, w / 2, h / 2);
  return `M${pt(x + q, y)}h${n(w - 2 * q)}a${n(q)} ${n(q)} 0 0 1 ${n(q)} ${n(q)}v${n(h - 2 * q)}a${n(q)} ${n(q)} 0 0 1 ${n(-q)} ${n(q)}h${n(2 * q - w)}a${n(q)} ${n(q)} 0 0 1 ${n(-q)} ${n(-q)}v${n(2 * q - h)}a${n(q)} ${n(q)} 0 0 1 ${n(q)} ${n(-q)}Z`;
}
export const ellipse = (cx: number, cy: number, rx: number, ry: number) => `M${pt(cx - rx, cy)}a${n(rx)} ${n(ry)} 0 1 0 ${n(2 * rx)} 0a${n(rx)} ${n(ry)} 0 1 0 ${n(-2 * rx)} 0Z`;
/** A soft, wide-tipped petal: flat modern flowers rather than pointed ones. */
export function softPetal(cx: number, cy: number, a: number, len: number, wide: number, from = 0) {
  const at = (f: number, s: number) => pt(cx + Math.cos(a) * (from + f) - Math.sin(a) * s, cy + Math.sin(a) * (from + f) + Math.cos(a) * s);
  return `M${at(0, 0)}C${at(len * 0.25, wide * 0.7)} ${at(len * 0.6, wide * 1.15)} ${at(len * 0.9, wide * 0.55)}Q${at(len * 1.05, wide * 0.15)} ${at(len, 0)}Q${at(len * 1.05, -wide * 0.15)} ${at(len * 0.9, -wide * 0.55)}C${at(len * 0.6, -wide * 1.15)} ${at(len * 0.25, -wide * 0.7)} ${at(0, 0)}Z`;
}
const sq = (shapes: Shape[], s = 200): Art => ({ w: s, h: s, shapes });
const turn = (i: number, of: number, off = 0) => (Math.PI * 2 * (i + off)) / of;

/* ---------- flowers ---------- */

/** Flat flower: c = [outer, inner, eye, eye dots]. */
export function flower(c: string[], petals = 6, wide = 34): Art {
  const s: Shape[] = [];
  for (let i = 0; i < petals; i++) s.push({ d: softPetal(100, 100, turn(i, petals), 96, wide), fill: c[0] });
  for (let i = 0; i < petals; i++) s.push({ d: softPetal(100, 100, turn(i, petals), 58, wide * 0.42), fill: c[1] });
  s.push({ d: circle(100, 100, 17), fill: c[2] });
  for (let i = 0; i < 8; i++) s.push({ d: circle(...polar(100, 100, 11, turn(i, 8)), 2.4), fill: c[3] ?? c[1] });
  return sq(s);
}
export const marigoldHead = (tones: [string, string, string]): Art => sq(marigold(100, 100, 80, tones));
/** Many-layered pom-pom, for very large flat blooms. */
export function pompom(c: string[]): Art {
  const s: Shape[] = [];
  c.forEach((fill, l) => {
    const k = 1 - l / c.length;
    const count = Math.max(7, Math.round(18 * k));
    for (let i = 0; i < count; i++) s.push({ d: softPetal(100, 100, turn(i, count, l * 0.5), 97 * k, 17 * k + 5), fill });
  });
  return sq(s);
}
/** Full rose seen from above. c runs from outer to inner. */
export function rose(c: string[]): Art {
  const s: Shape[] = [];
  const rings = [[7, 60, 40], [6, 46, 35], [5, 32, 29], [4, 20, 22], [3, 10, 15]];
  rings.forEach(([count, off, r], l) => {
    for (let i = 0; i < count; i++) {
      const a = turn(i, count, l * 0.37);
      const [x, y] = polar(100, 100, off, a);
      s.push({ d: circle(x, y, r), fill: c[Math.min(c.length - 1, l + (i % 2))] });
      // A darker lip on each petal gives the folds.
      const [x0, y0] = polar(x, y, r * 0.98, a - 0.95), [x1, y1] = polar(x, y, r * 0.98, a + 0.95);
      s.push({ d: `M${pt(x0, y0)}A${r} ${r} 0 0 1 ${pt(x1, y1)}`, stroke: c[Math.min(c.length - 1, l + 1 + (i % 2))], width: 2.4, opacity: 0.55 });
    }
  });
  s.push({ d: "M92 100C92 90 108 90 108 100C108 110 97 110 98 102", stroke: c[0], width: 2.6, opacity: 0.8 });
  return sq(s);
}
export function lotus(c: string[]): Art {
  const s: Shape[] = [];
  const row = (angles: number[], len: number, half: number, fill: string) => angles.forEach((a) => {
    const d = petal(120, 150, -Math.PI / 2 + a, 0, len, half);
    s.push({ d, fill }, { d, stroke: c[3] ?? c[1], width: 1.4, opacity: 0.5 });
  });
  row([-1.32, 1.32], 118, 0.3, c[0]); row([-0.98, 0.98], 128, 0.3, c[1]);
  row([-0.62, 0.62], 134, 0.3, c[0]); row([-0.3, 0.3], 138, 0.28, c[1]); row([0], 142, 0.27, c[2]);
  row([-1.15, 1.15], 82, 0.36, c[2]); row([-0.72, 0.72], 88, 0.36, c[1]); row([0], 84, 0.4, c[0]);
  return { w: 240, h: 170, shapes: s };
}
export function lotusBud(c: string[], stem: string, tall = 190): Art {
  return { w: 80, h: tall + 60, shapes: [
    { d: `M40 ${tall + 60}C34 ${tall * 0.7} 46 ${tall * 0.5} 40 62`, stroke: stem, width: 4 },
    { d: petal(40, 70, -Math.PI / 2 - 0.34, 0, 58, 0.34), fill: c[0] }, { d: petal(40, 70, -Math.PI / 2 + 0.34, 0, 58, 0.34), fill: c[0] },
    { d: petal(40, 72, -Math.PI / 2, 0, 70, 0.3), fill: c[1] },
    { d: petal(40, 76, -Math.PI / 2 - 0.7, 0, 30, 0.4), fill: stem }, { d: petal(40, 76, -Math.PI / 2 + 0.7, 0, 30, 0.4), fill: stem },
  ] };
}
export function blossom(c: string[]): Art {
  const s: Shape[] = [];
  for (let i = 0; i < 5; i++) {
    const a = turn(i, 5) - Math.PI / 2;
    s.push({ d: softPetal(100, 100, a, 92, 42), fill: c[i % 2] });
    s.push({ d: line(polar(100, 100, 12, a), polar(100, 100, 50, a)), stroke: c[2], width: 3 }, { d: circle(...polar(100, 100, 52, a), 5), fill: c[2] });
  }
  s.push({ d: circle(100, 100, 13), fill: c[2] });
  return sq(s);
}
/** One stem of the meadow. kind 0 poppy, 1 daisy, 2 lavender, 3 tulip, 4 seed head. */
export function wildflower(kind: number, c: string[], stem: string): Art {
  const s: Shape[] = [{ d: "M60 400C52 300 70 220 60 80", stroke: stem, width: 4, round: true }];
  s.push({ d: petal(59, 300, -0.75, 0, 78, 0.22), fill: stem }, { d: petal(61, 250, -2.4, 0, 70, 0.22), fill: stem });
  if (kind === 0) s.push({ d: "M14 58C10 14 48 6 60 18C74 4 112 14 106 58C100 92 20 92 14 58Z", fill: c[0] }, { d: "M34 62C34 36 86 36 86 62C82 84 38 84 34 62Z", fill: c[1] }, { d: circle(60, 62, 9), fill: c[2] });
  if (kind === 1) { for (let i = 0; i < 12; i++) s.push({ d: softPetal(60, 60, turn(i, 12), 54, 10), fill: c[0] }); s.push({ d: circle(60, 60, 15), fill: c[1] }); }
  if (kind === 2) for (let i = 0; i < 9; i++) for (const k of [-1, 1]) s.push({ d: ellipse(60 + k * (6 + i * 0.6), 24 + i * 15, 9, 7), fill: c[(i + (k > 0 ? 1 : 0)) % 2] });
  if (kind === 3) s.push({ d: "M24 40C26 98 94 98 96 40L78 58L60 24L42 58Z", fill: c[0] }, { d: "M42 58L60 24L78 58C76 90 44 90 42 58Z", fill: c[1] });
  if (kind === 4) for (let i = 0; i < 16; i++) { const p = polar(60, 60, 46, turn(i, 16)); s.push({ d: line([60, 60], p), stroke: c[0], width: 1.6 }, { d: circle(...p, 4), fill: c[0] }); }
  return { w: 120, h: 400, shapes: s };
}

/* ---------- leaves ---------- */

/** Stem with paired leaves. shape: long willow, round eucalyptus, or fern. */
export function sprig(tones: string[], kind: "long" | "round" | "fern" = "long", stem = tones[0], opacity = 1): Art {
  const s: Shape[] = [{ d: "M60 420C40 300 84 160 60 20", stroke: stem, width: 3, round: true }];
  const steps = kind === "fern" ? 17 : kind === "round" ? 9 : 9;
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const y = 385 - t * 340;
    const x = 60 + Math.sin(t * Math.PI * 1.7 - 0.6) * 10 * (1 - t * 0.4) - 4;
    const size = (kind === "fern" ? 54 : 62) * (1 - t * 0.55);
    for (const k of [-1, 1]) {
      const a = -Math.PI / 2 + k * (kind === "fern" ? 1.05 : 0.95 - t * 0.25);
      const fill = tones[(i + (k > 0 ? 1 : 0)) % tones.length];
      if (kind === "round") { const p = polar(x, y, size * 0.52, a); s.push({ d: ellipse(p[0], p[1], size * 0.42, size * 0.38), fill, opacity }); }
      else s.push({ d: petal(x, y, a, 0, size * (kind === "long" ? 1.15 : 1), kind === "fern" ? 0.16 : 0.27), fill, opacity });
    }
  }
  s.push({ d: petal(60, 40, -Math.PI / 2, 0, 38, 0.3), fill: tones[0], opacity });
  return { w: 120, h: 420, shapes: s };
}
/** The same branch in fine line only. */
export function lineBranch(color: string, width = 2): Art {
  const s: Shape[] = [{ d: "M100 600C70 450 140 260 100 30", stroke: color, width, round: true }];
  for (let i = 0; i < 9; i++) {
    const t = i / 9;
    const y = 540 - t * 450;
    const x = 100 + Math.sin(t * Math.PI * 1.6 - 0.8) * 12;
    for (const k of [-1, 1]) {
      const a = -Math.PI / 2 + k * (0.92 - t * 0.35);
      const len = 118 * (1 - t * 0.5);
      s.push({ d: petal(x, y - (k > 0 ? 18 : 0), a, 0, len, 0.3), stroke: color, width }, { d: line([x, y - (k > 0 ? 18 : 0)], polar(x, y - (k > 0 ? 18 : 0), len * 0.72, a)), stroke: color, width: width * 0.6 });
    }
  }
  s.push({ d: petal(100, 60, -Math.PI / 2, 0, 58, 0.32), stroke: color, width });
  return { w: 200, h: 600, shapes: s };
}
export function monstera(fill: string, vein: string): Art {
  const s: Shape[] = [];
  // Lobes fan from the spine, so the splits read as real gaps.
  for (const k of [-1, 1]) for (let i = 0; i < 6; i++) {
    const y = 58 + i * 25;
    const a = -Math.PI / 2 + k * (0.75 + i * 0.24);
    s.push({ d: softPetal(120, y + 34, a, [104, 122, 124, 116, 100, 74][i], 17), fill });
  }
  s.push({ d: petal(120, 224, -Math.PI / 2, 0, 216, 0.22), fill });
  for (const k of [-1, 1]) for (let i = 0; i < 6; i++) {
    const y = 92 + i * 25;
    s.push({ d: line([120, y], polar(120, y, [84, 98, 100, 92, 78, 56][i], -Math.PI / 2 + k * (0.75 + i * 0.24))), stroke: vein, width: 1.8 });
  }
  s.push({ d: "M120 20V250C120 280 126 300 134 320", stroke: vein, width: 4, round: true });
  return { w: 240, h: 320, shapes: s };
}
export function palmLeaf(tones: string[]): Art {
  const s: Shape[] = [];
  for (let i = 0; i < 15; i++) for (const k of [-1, 1]) {
    const t = i / 15;
    s.push({ d: petal(100, 390 - t * 330, -Math.PI / 2 + k * (1.15 - t * 0.75), 0, 112 * Math.sin(0.5 + t * 2.3), 0.09), fill: tones[(i + (k > 0 ? 1 : 0)) % tones.length] });
  }
  s.push({ d: "M100 440C104 300 96 160 100 30", stroke: tones[0], width: 4, round: true });
  return { w: 200, h: 440, shapes: s };
}
export function pine(fill: string): Art {
  const s: Shape[] = [{ d: rect(46, 180, 8, 40), fill }];
  for (let i = 0; i < 6; i++) { const y = 10 + i * 30; const w = 14 + i * 7; s.push({ d: `M50 ${y - 6}L${50 + w} ${y + 38}L${50 + w * 0.5} ${y + 34}L50 ${y + 42}L${50 - w * 0.5} ${y + 34}L${50 - w} ${y + 38}Z`, fill }); }
  return { w: 100, h: 220, shapes: s };
}
export function pampas(c: string[], stem: string): Art {
  const s: Shape[] = [{ d: "M60 440C56 320 66 240 60 160", stroke: stem, width: 3.5 }];
  for (let i = 0; i < 26; i++) for (const k of [-1, 1]) {
    const t = i / 26;
    s.push({ d: petal(60, 215 - t * 175, -Math.PI / 2 + k * (0.62 - t * 0.4), 0, 72 * (0.55 + Math.sin(t * 2.7) * 0.55), 0.14), fill: c[(i + (k > 0 ? 1 : 0)) % c.length], opacity: 0.8 });
  }
  return { w: 120, h: 440, shapes: s };
}

/* ---------- India ---------- */

export function peacockFeather(c = { stem: "#C9A84C", barb: "#1F8A70", barb2: "#0F6B5C", eye: ["#B8862B", "#1BA39C", "#123C8C", "#0B1B4D"] }): Art {
  const s: Shape[] = [];
  for (let i = 0; i < 22; i++) for (const k of [-1, 1]) {
    const t = i / 22;
    const a = -Math.PI / 2 + k * (0.85 - t * 0.35);
    const y = 430 - t * 300;
    s.push({ d: petal(80, y, a, 0, 46 + t * 34, 0.09), fill: i % 2 ? c.barb : c.barb2, opacity: 0.85 });
  }
  s.push({ d: "M80 560V120", stroke: c.stem, width: 3 });
  const drop = (r: number, y: number) => `M80 ${n(y - r * 1.35)}C${n(80 + r * 1.1)} ${n(y - r)} ${n(80 + r * 1.05)} ${n(y + r * 0.8)} 80 ${n(y + r)}C${n(80 - r * 1.05)} ${n(y + r * 0.8)} ${n(80 - r * 1.1)} ${n(y - r)} 80 ${n(y - r * 1.35)}Z`;
  for (let i = 0; i < 17; i++) s.push({ d: petal(80, 110, -Math.PI / 2 + (i - 8) * 0.24, 0, 104, 0.09), fill: i % 2 ? c.barb : c.barb2 });
  s.push({ d: drop(56, 96), fill: c.eye[0] }, { d: drop(43, 98), fill: c.eye[1] }, { d: drop(29, 102), fill: c.eye[2] });
  s.push({ d: "M80 82C96 84 100 104 92 118C86 124 82 118 80 112C78 118 74 124 68 118C60 104 64 84 80 82Z", fill: c.eye[3] });
  return { w: 160, h: 560, shapes: s };
}
export function paisley(line1: string, fill = "none", dots = line1): Art {
  const body = "M100 20C160 40 186 110 160 170C138 222 70 230 40 186C14 146 40 98 82 104C112 108 116 146 92 150C120 120 130 70 100 20Z";
  const s: Shape[] = [{ d: body, fill, stroke: line1, width: 4 }];
  for (let i = 0; i < 16; i++) { const a = -1.15 + i * 0.27; const p = polar(102, 146, 82, a); s.push({ d: petal(...p, a, 0, 22, 0.42), fill: line1 }); }
  for (let i = 0; i < 9; i++) s.push({ d: circle(...polar(100, 156, 50, -0.9 + i * 0.36), 4), fill: dots });
  const f = [84, 172];
  for (let i = 0; i < 7; i++) s.push({ d: petal(f[0], f[1], turn(i, 7), 5, 24, 0.36), fill: dots });
  s.push({ d: circle(f[0], f[1], 5), fill: line1 });
  return { w: 210, h: 250, shapes: s };
}
/** Hand-block buta: one flowering plant. */
export function buta(c: [string, string, string]): Art {
  const s: Shape[] = [{ d: "M60 190C58 150 62 120 60 80", stroke: c[2], width: 4 }];
  for (const k of [-1, 1]) {
    s.push({ d: `M60 160C${60 + k * 20} 150 ${60 + k * 34} 130 ${60 + k * 34} 108`, stroke: c[2], width: 3 }, { d: petal(60, 176, -Math.PI / 2 + k * 1.15, 0, 44, 0.32), fill: c[2] }, { d: petal(60, 130, -Math.PI / 2 + k * 0.95, 0, 34, 0.32), fill: c[2] });
    for (let i = 0; i < 5; i++) s.push({ d: petal(60 + k * 34, 98, turn(i, 5) - Math.PI / 2, 0, 17, 0.5), fill: c[1] });
  }
  for (let i = 0; i < 9; i++) s.push({ d: petal(60, 52, turn(i, 9) - Math.PI / 2, 8, 40, 0.24), fill: c[0] });
  s.push({ d: circle(60, 52, 9), fill: c[1] }, { d: petal(60, 192, Math.PI, 0, 34, 0.24), fill: c[2] }, { d: petal(60, 192, 0, 0, 34, 0.24), fill: c[2] });
  return { w: 120, h: 205, shapes: s };
}
/** Many rings of petals; every ring its own colour. */
export function rangoli(c: string[]): Art {
  const s: Shape[] = [];
  const rings: [number, number, number, number][] = [[24, 246, 296, 0.1], [24, 214, 270, 0.12], [16, 160, 236, 0.17], [16, 128, 200, 0.18], [12, 84, 158, 0.24], [8, 34, 112, 0.36], [8, 14, 66, 0.4]];
  rings.forEach(([count, a, b, half], l) => {
    for (let i = 0; i < count; i++) s.push({ d: petal(300, 300, turn(i, count, l % 2 ? 0.5 : 0), a, b, half), fill: c[l % c.length] });
    if (l % 2 === 0) for (let i = 0; i < count; i++) s.push({ d: circle(...polar(300, 300, (a + b) / 2, turn(i, count, l % 2 ? 0.5 : 0)), 5 - l * 0.4), fill: "#FFFFFF" });
  });
  s.push({ d: circle(300, 300, 16), fill: "#FFFFFF" });
  return { w: 600, h: 600, shapes: s };
}
/** Warli dancer with one arm up. */
export function dancer(c: string, k = 0): Art {
  const up = k % 2 ? 1 : -1;
  return { w: 100, h: 160, shapes: [
    { d: poly([28, 50], [72, 50], [50, 86]), fill: c }, { d: poly([50, 82], [28, 116], [72, 116]), fill: c },
    { d: circle(50, 32, 10), fill: c }, { d: circle(50 + up * -9, 23, 6), fill: c }, { d: "M50 40V52", stroke: c, width: 4 },
    { d: `M${50 + up * 20} 51L${50 + up * 36} 34L${50 + up * 30} 12M${50 - up * 20} 51L${50 - up * 38} 66L${50 - up * 46} 48`, stroke: c, width: 4, round: true },
    { d: `M40 114L${34 - up * 4} 138L40 156L${40 + up * 9} 156M60 114L${66 + up * 6} 134L58 154L${58 + up * 9} 154`, stroke: c, width: 4, round: true },
  ] };
}
export function fish(c: string[]): Art {
  const s: Shape[] = [
    { d: "M214 80C246 50 268 34 290 30C280 62 280 98 290 130C268 126 246 110 214 80Z", fill: c[1] },
    { d: "M20 80C60 14 170 6 232 80C170 154 60 146 20 80Z", fill: c[0], stroke: c[3], width: 5 },
    { d: "M96 34C120 0 160 2 184 32M96 126C120 160 160 158 184 128", fill: c[2], stroke: c[3], width: 4 },
  ];
  for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) {
    const x = 100 + i * 20 + (r % 2) * 10, y = 44 + r * 18;
    if (((x - 130) / 90) ** 2 + ((y - 80) / 52) ** 2 < 0.95) s.push({ d: `M${x} ${y - 9}A9 9 0 0 1 ${x} ${y + 9}`, stroke: r % 2 ? c[1] : c[2], width: 4 });
  }
  s.push({ d: "M84 34C98 60 98 100 84 126", stroke: c[3], width: 4 }, { d: circle(58, 70, 13), fill: "#FFFFFF", stroke: c[3], width: 4 }, { d: circle(56, 70, 5), fill: c[3] });
  for (let i = 0; i < 5; i++) s.push({ d: line([238, 80], [276, 48 + i * 16]), stroke: c[3], width: 2.4 });
  return { w: 300, h: 160, shapes: s };
}
/** Ceremonial elephant: c = [skin, shade, cloth, trim, accent]. */
export function elephant(c: string[]): Art {
  const s: Shape[] = [
    { d: "M100 150C96 190 88 214 80 232", stroke: c[1], width: 7, round: true },
    { d: rrect(118, 214, 40, 116, 14), fill: c[1] }, { d: rrect(236, 214, 40, 116, 14), fill: c[1] },
    { d: "M90 190C84 100 170 72 236 84C300 92 312 150 300 220C290 262 116 268 100 236C94 224 92 208 90 190Z", fill: c[0] },
    { d: rrect(96, 206, 44, 126, 14), fill: c[0] }, { d: rrect(260, 206, 44, 126, 14), fill: c[0] },
    { d: "M366 130C398 150 404 210 392 262C386 288 402 300 416 290", stroke: c[0], width: 25, round: true },
    { d: ellipse(330, 124, 58, 56), fill: c[0] },
    { d: "M288 92C246 84 236 150 262 186C282 204 312 176 310 130Z", fill: c[1] },
    { d: "M352 168C372 184 392 184 404 172", stroke: "#FFF8E7", width: 9, round: true },
    { d: circle(346, 112, 5), fill: "#231512" },
    { d: "M134 86H246L262 206C224 220 156 220 122 206Z", fill: c[2] },
    { d: "M128 188C160 200 222 200 256 188L258 200C224 214 160 214 124 200Z", fill: c[3] },
    { d: "M306 74C324 60 350 66 366 88L346 100L332 140L318 100Z", fill: c[2] }, { d: circle(332, 146, 6), fill: c[3] },
  ];
  for (let i = 0; i < 7; i++) s.push({ d: petal(191, 142, turn(i, 7), 6, 34, 0.32), fill: c[3] });
  s.push({ d: circle(191, 142, 9), fill: c[4] });
  for (let i = 0; i < 9; i++) s.push({ d: circle(126 + i * 16.4, 214 + Math.sin((i / 8) * Math.PI) * 9, 5), fill: c[4] });
  for (const x of [118, 282]) s.push({ d: rect(x - 21, 300, 42, 8), fill: c[3] });
  // Howdah
  s.push({ d: rect(146, 74, 90, 14), fill: c[3] }, { d: "M152 74V36M230 74V36", stroke: c[3], width: 6 }, { d: "M136 40C146 6 174 4 191 -10C208 4 236 6 246 40Z", fill: c[2] }, { d: "M134 38H248V46H134Z", fill: c[3] }, { d: circle(191, -13, 6), fill: c[4] });
  return { w: 430, h: 340, shapes: s.map((x) => x) };
}

/** An onion dome with finial, base centre at (x, y). */
export function dome(x: number, y: number, r: number, spike = true) {
  const top = y - r * 1.75;
  return `M${pt(x - r * 0.88, y)}C${pt(x - r * 1.35, y - r * 0.75)} ${pt(x - r * 0.4, y - r * 1.25)} ${pt(x, top)}C${pt(x + r * 0.4, y - r * 1.25)} ${pt(x + r * 1.35, y - r * 0.75)} ${pt(x + r * 0.88, y)}Z` + (spike ? rect(x - r * 0.035, top - r * 0.5, r * 0.07, r * 0.6) + circle(x, top - r * 0.12, r * 0.085) + circle(x, top - r * 0.32, r * 0.055) : "");
}
/** Palace front, 1000 wide. Everything is one flat colour with lit windows. */
export function palace(body: string, lit: string, shade = body, seed = 3): Art {
  const s: Shape[] = [];
  const r = seeded(seed);
  const base = 420;
  const win = (x: number, y: number, w: number, h: number) => s.push({ d: `M${pt(x - w / 2, y)}V${n(y - h * 0.6)}C${pt(x - w / 2, y - h * 0.85)} ${pt(x - w * 0.12, y - h * 0.9)} ${pt(x, y - h)}C${pt(x + w * 0.12, y - h * 0.9)} ${pt(x + w / 2, y - h * 0.85)} ${pt(x + w / 2, y - h * 0.6)}V${n(y)}Z`, fill: lit, opacity: 0.55 + r() * 0.45 });
  const block = (x: number, w: number, h: number, fill: string) => {
    let d = rect(x, base - h, w, h);
    for (let k = 0; k < Math.floor(w / 14); k++) d += rect(x + k * 14 + 2, base - h - 8, 8, 9);
    s.push({ d, fill });
  };
  const chhatri = (x: number, y: number, q: number, fill: string) => {
    s.push({ d: rect(x - q, y - q * 0.2, 2 * q, q * 0.2) + rect(x - q * 0.85, y - q * 1.3, q * 0.16, q * 1.2) + rect(x + q * 0.69, y - q * 1.3, q * 0.16, q * 1.2) + rect(x - q * 0.3, y - q * 1.3, q * 0.12, q * 1.2) + rect(x + q * 0.18, y - q * 1.3, q * 0.12, q * 1.2) + rect(x - q * 1.15, y - q * 1.42, q * 2.3, q * 0.16) + dome(x, y - q * 1.4, q * 0.85), fill });
  };
  block(120, 760, 190, shade); block(0, 150, 130, shade); block(850, 150, 130, shade);
  for (const x of [60, 940]) chhatri(x, base - 130, 34, shade);
  for (const x of [210, 330, 670, 790]) chhatri(x, base - 190, 30, shade);
  block(60, 110, 230, body); block(830, 110, 230, body);
  for (const x of [115, 885]) { s.push({ d: dome(x, base - 236, 46), fill: body }); for (const y of [0, 80]) win(x, base - 70 - y, 34, 54); }
  block(360, 280, 270, body);
  s.push({ d: dome(500, base - 276, 78), fill: body });
  for (const x of [388, 612]) chhatri(x, base - 272, 28, body);
  for (let i = 0; i < 5; i++) win(404 + i * 48, base - 178, 30, 52);
  win(500, base, 96, 140); win(420, base, 44, 88); win(580, base, 44, 88);
  for (const x0 of [188, 672]) for (let i = 0; i < 4; i++) { win(x0 + i * 44, base - 96, 26, 46); win(x0 + i * 44, base - 24, 26, 46); }
  for (const x of [22, 978]) win(x, base - 40, 20, 40);
  return { w: 1000, h: base, shapes: s };
}

/* ---------- things in the sky ---------- */

export function cloud(fill: string, opacity = 1): Art {
  return { w: 300, h: 120, shapes: [{ d: "M40 112C6 112 4 70 38 68C40 34 86 28 102 50C118 6 186 6 196 48C222 32 258 48 254 76C292 74 294 112 258 112Z", fill, opacity }] };
}
export function kite(c: string[], tail: string): Art {
  const s: Shape[] = [
    { d: poly([100, 0], [196, 100], [100, 200], [4, 100]), fill: c[0] }, { d: poly([100, 0], [196, 100], [100, 100]), fill: c[1] }, { d: poly([100, 200], [4, 100], [100, 100]), fill: c[1] },
    { d: poly([100, 62], [138, 100], [100, 138], [62, 100]), fill: c[2] }, { d: "M4 100C60 60 140 60 196 100M100 0V200", stroke: "#0003", width: 3 },
    { d: poly([100, 186], [126, 226], [74, 226]), fill: c[2] },
    { d: "M100 226C70 280 140 320 104 380C80 420 120 450 110 480", stroke: tail, width: 3 },
  ];
  for (const [x, y] of [[92, 280], [118, 330], [98, 390], [108, 450]]) s.push({ d: poly([x, y], [x - 18, y - 11], [x - 18, y + 11]) + poly([x, y], [x + 18, y - 11], [x + 18, y + 11]), fill: c[1] });
  return { w: 200, h: 480, shapes: s };
}
export function balloon(c: string[], basket = "#8A5A34"): Art {
  const s: Shape[] = [];
  const gore = (k: number) => `M100 6C${n(100 + 118 * k)} 6 ${n(100 + 118 * k)} 130 ${n(100 + 24 * k)} 206H${n(100 - 24 * k)}C${n(100 - 118 * k)} 130 ${n(100 - 118 * k)} 6 100 6Z`;
  [1, 0.72, 0.42, 0.14].forEach((k, i) => s.push({ d: gore(k), fill: c[i % c.length] }));
  s.push({ d: "M20 78C60 100 140 100 180 78C182 88 182 98 180 108C140 130 60 130 20 108C18 98 18 88 20 78Z", fill: c[c.length - 1], opacity: 0.9 });
  s.push({ d: "M78 206L86 240M122 206L114 240M100 206V240", stroke: basket, width: 2.4 }, { d: rrect(82, 240, 36, 28, 6), fill: basket });
  return { w: 200, h: 270, shapes: s };
}
export function crane(c: string[]): Art {
  return { w: 260, h: 220, shapes: [
    { d: poly([130, 130], [14, 60], [92, 176]), fill: c[1] }, { d: poly([130, 130], [92, 176], [14, 60]), fill: c[1] },
    { d: poly([130, 130], [168, 6], [186, 130]), fill: c[0] }, { d: poly([130, 130], [168, 6], [112, 96]), fill: c[2] },
    { d: poly([92, 142], [130, 196], [178, 142], [130, 112]), fill: c[0] }, { d: poly([130, 196], [178, 142], [130, 126]), fill: c[1] },
    { d: poly([164, 150], [238, 66], [184, 156]), fill: c[2] }, { d: poly([238, 66], [256, 92], [226, 82]), fill: c[0] },
    { d: poly([92, 144], [16, 112], [104, 170]), fill: c[0] },
  ] };
}
export function burst(c: string[], rays = 22): Art {
  const s: Shape[] = [];
  for (let i = 0; i < rays; i++) {
    const a = turn(i, rays);
    const col = c[i % c.length];
    const long = i % 2 ? 96 : 76;
    s.push({ d: line(polar(100, 100, 24, a), polar(100, 100, long - 12, a)), stroke: col, width: 2, round: true, opacity: 0.85 }, { d: circle(...polar(100, 100, long, a), i % 2 ? 3 : 2.2), fill: col });
    s.push({ d: circle(...polar(100, 100, 44, a + 0.14), 1.4), fill: c[(i + 1) % c.length] });
  }
  return sq(s);
}
export function sparkle(c: string): Art {
  return sq([{ d: "M100 0C104 74 126 96 200 100C126 104 104 126 100 200C96 126 74 104 0 100C74 96 96 74 100 0Z", fill: c }]);
}
export function sunrays(c: string, face: string, rays = 24): Art {
  const s: Shape[] = [];
  for (let i = 0; i < rays; i++) s.push(i % 2 ? { d: petal(100, 100, turn(i, rays), 52, 88, 0.07), fill: c } : { d: poly(polar(100, 100, 52, turn(i, rays) - 0.09), polar(100, 100, 98, turn(i, rays)), polar(100, 100, 52, turn(i, rays) + 0.09)), fill: c });
  s.push({ d: circle(100, 100, 47), fill: face }, { d: circle(100, 100, 47), stroke: c, width: 2.5 }, { d: circle(100, 100, 40), stroke: c, width: 1 });
  return sq(s);
}
export function bird(c: string): Art {
  return { w: 120, h: 50, shapes: [{ d: "M4 14C26 4 46 14 60 34C74 14 94 4 116 14C96 14 78 26 62 46H58C42 26 24 14 4 14Z", fill: c }] };
}

/* ---------- celebration ---------- */

export const heartPath = (x: number, y: number, s: number) => `M${pt(x, y + s * 0.9)}C${pt(x - s * 1.35, y)} ${pt(x - s * 0.95, y - s * 0.95)} ${pt(x, y - s * 0.32)}C${pt(x + s * 0.95, y - s * 0.95)} ${pt(x + s * 1.35, y)} ${pt(x, y + s * 0.9)}Z`;
export const heart = (c: string): Art => sq([{ d: heartPath(100, 96, 96), fill: c }]);
export function discoBall(c: string[], string: string): Art {
  const s: Shape[] = [{ d: "M150 0V70", stroke: string, width: 3 }, { d: rect(138, 62, 24, 14), fill: string }];
  const r = seeded(11);
  s.push({ d: circle(150, 190, 116), fill: c[0] });
  for (let row = 0; row < 11; row++) {
    const a0 = -Math.PI / 2 + (row * Math.PI) / 11, a1 = a0 + Math.PI / 11 - 0.03;
    for (let k = 0; k < 11; k++) {
      const f = (q: number, a: number): XY => [150 + 116 * Math.sin(-Math.PI / 2 + (q * Math.PI) / 11) * Math.cos(a), 190 + 116 * Math.sin(a)];
      s.push({ d: poly(f(k + 0.06, a0), f(k + 0.94, a0), f(k + 0.94, a1), f(k + 0.06, a1)), fill: c[Math.floor(r() * c.length)] });
    }
  }
  s.push({ d: ellipse(112, 142, 30, 20), fill: "#FFFFFF", opacity: 0.45 });
  return { w: 300, h: 310, shapes: s };
}
export function vinyl(label: string, ink: string, disc = "#17130F"): Art {
  const s: Shape[] = [{ d: circle(200, 200, 198), fill: disc }];
  for (let r = 78; r < 192; r += 8) s.push({ d: circle(200, 200, r), stroke: "#FFFFFF", width: 1, opacity: r % 24 === 6 ? 0.28 : 0.11 });
  for (const a of [-0.9, 2.24]) s.push({ d: `M${pt(...polar(200, 200, 74, a - 0.16))}L${pt(...polar(200, 200, 194, a - 0.16))}A194 194 0 0 1 ${pt(...polar(200, 200, 194, a + 0.16))}L${pt(...polar(200, 200, 74, a + 0.16))}Z`, fill: "#FFFFFF", opacity: 0.1 });
  s.push({ d: circle(200, 200, 70), fill: label }, { d: circle(200, 200, 58), stroke: ink, width: 2 }, { d: circle(200, 200, 8), fill: ink });
  return { w: 400, h: 400, shapes: s };
}
export function umbrella(c: string[], stick: string): Art {
  const s: Shape[] = [{ d: "M150 20V270C150 300 112 300 112 272", stroke: stick, width: 7, round: true }];
  const xs = [6, 78, 150, 222, 294];
  for (let i = 0; i < 4; i++) s.push({ d: `M150 26C${n(xs[i] + (150 - xs[i]) * 0.3)} 44 ${n(xs[i])} 90 ${xs[i]} 150Q${(xs[i] + xs[i + 1]) / 2} 122 ${xs[i + 1]} 150C${n(xs[i + 1])} 90 ${n(xs[i + 1] + (150 - xs[i + 1]) * 0.3)} 44 150 26Z`, fill: c[i % c.length] });
  s.push({ d: "M150 8V26", stroke: stick, width: 6, round: true });
  return { w: 300, h: 310, shapes: s };
}
export function plane(c: string): Art {
  return { w: 200, h: 120, shapes: [{ d: "M4 62C10 48 40 46 62 48L104 4H126L108 50L156 52L176 26H192L186 62L192 96H176L156 72L108 74L126 118H104L62 76C40 78 10 76 4 62Z", fill: c }] };
}
export function lemon(c: string[], leaf: string[]): Art {
  return { w: 260, h: 260, shapes: [
    { d: petal(150, 74, -2.5, 0, 128, 0.32), fill: leaf[0] }, { d: petal(150, 74, -0.45, 0, 118, 0.34), fill: leaf[1] }, { d: petal(150, 74, -1.35, 0, 78, 0.3), fill: leaf[1] },
    { d: line([150, 74], polar(150, 74, 110, -2.5)), stroke: "#FFFFFF", width: 2, opacity: 0.4 }, { d: line([150, 74], polar(150, 74, 100, -0.45)), stroke: "#FFFFFF", width: 2, opacity: 0.4 },
    { d: "M150 74C96 78 66 132 80 184C86 208 98 218 104 232C120 236 128 226 150 222C204 212 226 168 214 124C206 94 182 74 150 74Z", fill: c[0] },
    { d: "M150 74C190 92 204 150 172 198C166 208 158 216 150 222C204 212 226 168 214 124C206 94 182 74 150 74Z", fill: c[1] },
    { d: "M104 118C92 138 92 158 98 172", stroke: "#FFFFFF", width: 7, round: true, opacity: 0.6 },
  ] };
}
export function butterfly(c: string[]): Art {
  const s: Shape[] = [];
  for (const k of [-1, 1]) s.push({ d: `M100 80C${100 + k * 30} 10 ${100 + k * 96} 0 ${100 + k * 92} 46C${100 + k * 90} 82 ${100 + k * 50} 96 100 90Z`, fill: c[0] }, { d: `M100 90C${100 + k * 40} 92 ${100 + k * 78} 110 ${100 + k * 62} 142C${100 + k * 44} 166 ${100 + k * 12} 130 100 96Z`, fill: c[1] }, { d: circle(100 + k * 62, 44, 11), fill: c[2] }, { d: `M100 66Q${100 + k * 10} 40 ${100 + k * 24} 30`, stroke: c[3], width: 2.4 });
  s.push({ d: ellipse(100, 92, 5, 32), fill: c[3] });
  return { w: 200, h: 160, shapes: s };
}
/** A string of blooms hanging straight down. */
export function flowerString(beads: Shape[][], h: number, thread: string): Art {
  return { w: 60, h, shapes: [{ d: `M30 0V${h}`, stroke: thread, width: 1.4 }, ...beads.flat()] };
}
/** Pixel art from rows of characters. */
export function pixels(rows: string[], key: Record<string, string>): Art {
  const by: Record<string, string> = {};
  rows.forEach((r, y) => Array.from(r).forEach((ch, x) => { if (key[ch]) by[ch] = (by[ch] ?? "") + rect(x * 10, y * 10, 10.2, 10.2); }));
  return { w: rows[0].length * 10, h: rows.length * 10, shapes: Object.entries(by).map(([k, d]) => ({ d, fill: key[k] })) };
}
