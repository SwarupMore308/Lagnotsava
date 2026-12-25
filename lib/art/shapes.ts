/**
 * Every ornament in the app is drawn by code, as a list of plain paths.
 * React renders them as SVG and the card/video maker paints the same list
 * on a canvas, so a downloaded card always matches the website.
 */
export type Shape = {
  d: string;
  fill?: string;
  stroke?: string;
  width?: number;
  opacity?: number;
  round?: boolean;
  dash?: number[];
  /** Gradient used instead of `fill`. Only full scenes draw these. */
  g?: Grad;
  /** Lettering that belongs to the picture itself. `d` is empty. */
  text?: { s: string; x: number; y: number; size: number; font: string; anchor?: "middle" | "start" | "end"; space?: number };
};
export type Grad = { to?: [number, number, number, number]; at?: [number, number, number]; stops: [number, string][] };
export type Art = { w: number; h: number; shapes: Shape[] };

export const n = (v: number) => Math.round(v * 100) / 100;
export const pt = (x: number, y: number) => `${n(x)} ${n(y)}`;
export const polar = (cx: number, cy: number, r: number, a: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;

export function circle(cx: number, cy: number, r: number) {
  return `M${pt(cx - r, cy)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z`;
}

/** A pointed petal growing from (cx,cy) in direction a. */
export function petal(cx: number, cy: number, a: number, r0: number, r1: number, half: number) {
  const s = polar(cx, cy, r0, a);
  const t = polar(cx, cy, r1, a);
  const m = r0 + (r1 - r0) * 0.45;
  const l = polar(cx, cy, m, a - half);
  const r = polar(cx, cy, m, a + half);
  const l2 = polar(cx, cy, r0 + (r1 - r0) * 0.85, a - half * 0.35);
  const r2 = polar(cx, cy, r0 + (r1 - r0) * 0.85, a + half * 0.35);
  return `M${pt(...s)}C${pt(...l)} ${pt(...l2)} ${pt(...t)}C${pt(...r2)} ${pt(...r)} ${pt(...s)}Z`;
}

export function mandala(color: string): Art {
  const c = 300;
  const shapes: Shape[] = [];
  const line = (d: string, width = 1.4) => shapes.push({ d, stroke: color, width });
  const ring = (count: number, r0: number, r1: number, spread: number, offset = 0) => {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * (i + offset)) / count;
      line(petal(c, c, a, r0, r1, spread));
    }
  };
  line(circle(c, c, 22));
  ring(8, 22, 78, 0.34);
  line(circle(c, c, 84));
  line(circle(c, c, 92));
  ring(16, 92, 152, 0.19);
  ring(16, 92, 122, 0.12);
  line(circle(c, c, 160));
  for (let i = 0; i < 32; i++) shapes.push({ d: circle(...polar(c, c, 172, (Math.PI * 2 * i) / 32), 5), fill: color });
  line(circle(c, c, 184));
  ring(24, 184, 246, 0.13);
  ring(24, 184, 222, 0.08, 0.5);
  ring(24, 214, 268, 0.07, 0.5);
  for (let i = 0; i < 24; i++) shapes.push({ d: circle(...polar(c, c, 280, (Math.PI * 2 * i) / 24), 4), fill: color });
  return { w: 600, h: 600, shapes };
}

/** One marigold bloom: stacked rings of frilled petals. */
export function marigold(cx: number, cy: number, r: number, tones: [string, string, string]): Shape[] {
  const frill = (rad: number, count: number, off: number) => {
    let d = "";
    for (let i = 0; i < count; i++) {
      const a0 = (Math.PI * 2 * (i + off)) / count;
      const a1 = (Math.PI * 2 * (i + 1 + off)) / count;
      const p0 = polar(cx, cy, rad * 0.84, a0);
      const p1 = polar(cx, cy, rad * 0.84, a1);
      const q = polar(cx, cy, rad * 1.22, (a0 + a1) / 2);
      d += `${i ? "" : "M" + pt(...p0)}Q${pt(...q)} ${pt(...p1)}`;
    }
    return d + "Z";
  };
  return [
    { d: frill(r, 11, 0), fill: tones[0] },
    { d: frill(r * 0.7, 9, 0.5), fill: tones[1] },
    { d: frill(r * 0.38, 7, 0.2), fill: tones[2] },
  ];
}

function mangoLeaf(x: number, y: number, len: number, tilt: number): Shape[] {
  const a = Math.PI / 2 + tilt;
  const tip = polar(x, y, len, a);
  return [
    { d: petal(x, y, a, 0, len, 0.42), fill: "#4E7038" },
    { d: `M${pt(x, y)}L${pt(...tip)}`, stroke: "#84A05F", width: 1.2 },
  ];
}

export const MARIGOLD: [string, string, string] = ["#E07A10", "#F29A1F", "#FFC24A"];
export const MARIGOLD_YELLOW: [string, string, string] = ["#E9A613", "#F8C22E", "#FFE07A"];

/** The garland hung over a doorway: swags of marigold with mango leaves. */
export function toran(swags: number): Art {
  const sw = 200;
  const w = swags * sw;
  const shapes: Shape[] = [];
  for (let s = 0; s <= swags; s++) {
    const x = s * sw;
    shapes.push(...mangoLeaf(x - 9, 12, 66, 0.22), ...mangoLeaf(x + 9, 12, 66, -0.22), ...mangoLeaf(x, 12, 82, 0));
  }
  for (let s = 0; s < swags; s++) {
    for (let i = 1; i < 12; i++) {
      const t = i / 12;
      const x = s * sw + t * sw;
      const y = 14 + 4 * t * (1 - t) * 74;
      shapes.push(...marigold(x, y, 10.5, i % 2 ? MARIGOLD : MARIGOLD_YELLOW));
    }
  }
  for (let s = 0; s <= swags; s++) {
    const x = s * sw;
    for (let k = 0; k < 4; k++) shapes.push(...marigold(x, 16 + k * 22, 13 - k * 0.6, k % 2 ? MARIGOLD_YELLOW : MARIGOLD));
    shapes.push(...marigold(x, 108, 16, MARIGOLD));
  }
  return { w, h: 132, shapes };
}

/** Half-open rose spray for corners. Grows from the top-left. */
export function spray(tones: { petal: string[]; leaf: string[] }): Art {
  const shapes: Shape[] = [];
  const leaf = (x: number, y: number, a: number, len: number, i: number) =>
    shapes.push({ d: petal(x, y, a, 0, len, 0.36), fill: tones.leaf[i % tones.leaf.length], opacity: 0.85 });
  const stem = (d: string) => shapes.push({ d, stroke: tones.leaf[0], width: 2.2, opacity: 0.8 });

  stem("M20 20C120 40 220 30 352 74");
  stem("M20 20C40 120 30 220 74 352");
  stem("M20 20C110 100 160 160 214 236");
  const along: [number, number, number][] = [
    [150, 36, -0.5], [196, 40, 0.75], [240, 44, -0.45], [284, 54, 0.8], [324, 64, -0.2], [350, 74, 0.35],
    [36, 150, 2.1], [40, 196, 0.8], [44, 240, 2.0], [54, 284, 0.75], [64, 324, 1.8], [74, 350, 1.25],
    [150, 148, 0.1], [160, 162, 1.5], [186, 196, 0.2], [198, 212, 1.5], [214, 236, 0.85],
  ];
  along.forEach(([x, y, a], i) => leaf(x, y, a, 44 - (i % 3) * 6, i));

  const rose = (cx: number, cy: number, r: number, rot: number) => {
    [
      { count: 6, r1: 1, spread: 0.62 },
      { count: 5, r1: 0.74, spread: 0.68 },
      { count: 4, r1: 0.48, spread: 0.8 },
    ].forEach((layer, li) => {
      for (let i = 0; i < layer.count; i++) {
        const a = rot + li * 0.5 + (Math.PI * 2 * i) / layer.count;
        const [px, py] = polar(cx, cy, r * layer.r1 * 0.5, a);
        shapes.push({ d: circle(px, py, r * layer.r1 * 0.54), fill: tones.petal[(li + (i % 2)) % tones.petal.length], opacity: 0.82 });
      }
    });
    shapes.push({ d: circle(cx, cy, r * 0.16), fill: "#E3B25F" });
  };
  rose(78, 78, 62, 0.2);
  rose(172, 62, 36, 1);
  rose(62, 176, 40, 0.5);
  rose(142, 144, 28, 0.9);
  rose(262, 48, 20, 0.3);
  rose(50, 262, 22, 0.7);
  return { w: 380, h: 380, shapes };
}

export function decoFan(color: string): Art {
  const shapes: Shape[] = [];
  const cx = 300;
  const cy = 300;
  for (let i = 0; i <= 24; i++) {
    const a = Math.PI + (Math.PI * i) / 24;
    const long = i % 2 === 0;
    shapes.push({
      d: `M${pt(...polar(cx, cy, 60, a))}L${pt(...polar(cx, cy, long ? 285 : 215, a))}`,
      stroke: color, width: long ? 1.6 : 0.9,
    });
    if (long) shapes.push({ d: circle(...polar(cx, cy, 292, a), 3), fill: color });
  }
  for (const r of [60, 68, 150, 215]) {
    shapes.push({ d: `M${n(cx - r)} ${cy}A${r} ${r} 0 0 1 ${n(cx + r)} ${cy}`, stroke: color, width: r === 60 ? 2.4 : 1 });
  }
  return { w: 600, h: 300, shapes };
}

export function diya(): Art {
  return {
    w: 120, h: 110,
    shapes: [
      { d: circle(60, 34, 30), fill: "#FFC24A", opacity: 0.22 },
      { d: "M60 4C74 24 76 40 60 54C44 40 46 24 60 4Z", fill: "#F29A1F" },
      { d: "M60 20C67 32 68 42 60 51C52 42 53 32 60 20Z", fill: "#FFE9A8" },
      { d: "M8 54C30 62 90 62 112 54C106 88 82 100 60 100C38 100 14 88 8 54Z", fill: "#A63A1B" },
      { d: "M8 54C30 64 90 64 112 54C90 48 30 48 8 54Z", fill: "#D9682F" },
      ...[28, 44, 60, 76, 92].map((x) => ({ d: circle(x, 72 + (x === 60 ? 4 : x === 44 || x === 76 ? 3 : 0), 3.2), fill: "#FFD98A" })),
    ],
  };
}

/**
 * A cusped Mughal window. Fits a 300 x 420 box; `inset` shrinks it evenly
 * enough to nest one outline inside another.
 */
export function archPath(inset = 0) {
  const L = inset;
  const R = 300 - inset;
  const B = 420 - inset;
  const spring = 170 + inset * 0.3;
  const apex = 8 + inset * 1.25;
  const shoulder = 52 + inset;
  const steps = 4;
  const left: (readonly [number, number])[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = (Math.PI / 2) * (i / steps) * 0.86;
    left.push([150 - (150 - L) * Math.cos(a), spring - (spring - shoulder) * Math.sin(a)]);
  }
  let d = `M${pt(L, B)}L${pt(L, spring)}`;
  for (let i = 1; i <= steps; i++) {
    const r = Math.hypot(left[i][0] - left[i - 1][0], left[i][1] - left[i - 1][1]) * 0.56;
    d += `A${n(r)} ${n(r)} 0 0 1 ${pt(...left[i])}`;
  }
  const end = left[steps];
  d += `C${pt(end[0] + 14, end[1] - 20)} ${pt(143, apex + 26)} ${pt(150, apex)}`;
  d += `C${pt(157, apex + 26)} ${pt(300 - end[0] - 14, end[1] - 20)} ${pt(300 - end[0], end[1])}`;
  for (let i = steps; i > 0; i--) {
    const [x0, y0] = left[i];
    const [x1, y1] = left[i - 1];
    const r = Math.hypot(x1 - x0, y1 - y0) * 0.56;
    d += `A${n(r)} ${n(r)} 0 0 1 ${pt(300 - x1, y1)}`;
  }
  return d + `L${pt(R, B)}Z`;
}
export const ARCH = { w: 300, h: 420 };

export const PINK = { petal: ["#F4B8C4", "#F9D3D8", "#E795A8", "#FBE4E3"], leaf: ["#8FA583", "#B2C1A2", "#748E6E"] };

/* ---------- South Indian temple ---------- */

/** A kolam: a diamond of rice-flour dots with a line looping round each. */
export function kolam(color: string): Art {
  const shapes: Shape[] = [];
  const g = 60;
  for (let r = -4; r <= 4; r++) for (let c = -4; c <= 4; c++) {
    if (Math.abs(r) + Math.abs(c) > 4) continue;
    const [x, y] = [300 + c * g, 300 + r * g];
    shapes.push({ d: circle(x, y, 4.5), fill: color });
    // Loops lean along alternate diagonals, so neighbours weave together.
    const a = ((r + c) % 2 === 0 ? 1 : -1) * (Math.PI / 4);
    const [ux, uy] = [Math.cos(a) * 41, Math.sin(a) * 41];
    const [vx, vy] = [-Math.sin(a) * 27, Math.cos(a) * 27];
    shapes.push({ d: `M${pt(x - ux, y - uy)}C${pt(x - ux * 0.4 + vx, y - uy * 0.4 + vy)} ${pt(x + ux * 0.4 + vx, y + uy * 0.4 + vy)} ${pt(x + ux, y + uy)}C${pt(x + ux * 0.4 - vx, y + uy * 0.4 - vy)} ${pt(x - ux * 0.4 - vx, y - uy * 0.4 - vy)} ${pt(x - ux, y - uy)}Z`, stroke: color, width: 2 });
  }
  for (let i = 0; i < 4; i++) shapes.push({ d: petal(300, 300, (Math.PI / 2) * i, 262, 296, 0.08), stroke: color, width: 2 });
  return { w: 600, h: 600, shapes };
}

/** Banana leaves crossing in from a top corner, with a string of mango leaves. */
export function bananaLeaves(): Art {
  const shapes: Shape[] = [];
  const leaf = (x: number, y: number, a: number, len: number, wide: number, fill: string, vein: string) => {
    const tip = polar(x, y, len, a);
    const at = (t: number, off: number) => [x + Math.cos(a) * len * t - Math.sin(a) * off, y + Math.sin(a) * len * t + Math.cos(a) * off] as const;
    shapes.push({ d: `M${pt(x, y)}C${pt(...at(0.15, wide))} ${pt(...at(0.75, wide))} ${pt(...tip)}C${pt(...at(0.75, -wide))} ${pt(...at(0.15, -wide))} ${pt(x, y)}Z`, fill });
    for (let i = 1; i < 11; i++) {
      const t = i / 12;
      const w = wide * 0.74 * Math.sin(Math.PI * Math.min(1, t * 1.02)) ** 0.8;
      for (const s of [1, -1]) shapes.push({ d: `M${pt(...at(t, 0))}L${pt(...at(Math.min(1, t + 0.09), w * s))}`, stroke: vein, width: 1.3, opacity: 0.7 });
    }
    shapes.push({ d: `M${pt(x, y)}L${pt(...tip)}`, stroke: vein, width: 4 });
  };
  leaf(-30, 30, 0.42, 420, 78, "#2F6B32", "#7FAE55");
  leaf(-20, -10, 0.14, 380, 66, "#3F8038", "#A5C76B");
  leaf(10, -20, 1.16, 420, 78, "#2A6130", "#74A34F");
  leaf(-30, 10, 0.86, 350, 70, "#4C9140", "#B5D47C");
  return { w: 420, h: 420, shapes };
}

/** Stepped gopuram outline for photos, in the same 300 x 420 box as the arch. */
export function gopuramPath(inset = 0) {
  const L = inset, R = 300 - inset, B = 420 - inset;
  const step = [[L, 150], [28 + inset * 0.7, 150], [28 + inset * 0.7, 108], [58 + inset * 0.6, 108], [58 + inset * 0.6, 70], [90 + inset * 0.4, 70]];
  const left = step.map(([x, y]) => [x, y + inset] as const);
  const mirror = [...left].reverse().map(([x, y]) => [300 - x, y] as const);
  const top = 12 + inset * 1.2;
  return `M${pt(L, B)}` + left.map((p) => `L${pt(...p)}`).join("") + `C${pt(90 + inset * 0.4, 34 + inset)} ${pt(122, top + 6)} ${pt(150, top)}C${pt(178, top + 6)} ${pt(210 - inset * 0.4, 34 + inset)} ${pt(...mirror[0])}` + mirror.slice(1).map((p) => `L${pt(...p)}`).join("") + `L${pt(R, B)}Z`;
}

/* ---------- Phulkari ---------- */

const THREAD = ["#C2186B", "#F07F1B", "#F4BE2C", "#2B8A5B"];
/** One row of darn-stitched diamonds. Tiles end to end. */
export function phulkari(count: number): Art {
  const shapes: Shape[] = [];
  const s = 60;
  const diamond = (cx: number, cy: number, r: number) => `M${pt(cx, cy - r)}L${pt(cx + r, cy)}L${pt(cx, cy + r)}L${pt(cx - r, cy)}Z`;
  shapes.push({ d: `M0 0H${count * s}V84H0Z`, fill: "#A10F55" });
  for (let i = 0; i < count; i++) {
    const cx = i * s + s / 2;
    const a = THREAD[1 + (i % 3)];
    // Short parallel stitches, changing direction in each quarter, give the silk its sheen.
    for (let q = 0; q < 4; q++) for (let k = 1; k <= 5; k++) {
      const t = k * 4.8;
      const [sx, sy] = [[1, -1], [1, 1], [-1, 1], [-1, -1]][q];
      const len = 27 - t;
      if (len <= 0) continue;
      shapes.push({ d: q % 2 ? `M${pt(cx + sx * t, 42 + sy)}V${n(42 + sy * len)}` : `M${pt(cx + sx, 42 + sy * t)}H${n(cx + sx * len)}`, stroke: k % 2 ? a : "#FFE9B8", width: 3 });
    }
    shapes.push({ d: diamond(cx, 42, 6), fill: "#FFF6E3" });
    for (const y of [0, 84]) shapes.push({ d: `M${pt(i * s, y)}L${pt(cx, y ? 66 : 18)}L${pt((i + 1) * s, y)}Z`, fill: THREAD[(i % 2) + 2] });
  }
  for (const y of [4, 80]) shapes.push({ d: `M0 ${y}H${count * s}`, stroke: "#FFF6E3", width: 2.5 });
  return { w: count * s, h: 84, shapes };
}

/* ---------- Emerald nikah ---------- */

/** Khatam lattice: eight-pointed stars joined by crosses. */
export function starLattice(color: string, cols = 6, rows = 6): Art {
  const shapes: Shape[] = [];
  const g = 100;
  for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
    const [x, y] = [c * g, r * g];
    const q = 35.36;
    let d = "";
    for (let k = 0; k < 16; k++) {
      const a = (Math.PI * k) / 8;
      d += `${k ? "L" : "M"}${pt(...polar(x, y, k % 2 ? q * 1.0824 : 50, a))}`;
    }
    shapes.push({ d: d + "Z", stroke: color, width: 1.6 }, { d: circle(x, y, 9), stroke: color, width: 1.2 });
    for (let k = 0; k < 8; k++) shapes.push({ d: `M${pt(...polar(x, y, 9, (Math.PI * k) / 4))}L${pt(...polar(x, y, 27, (Math.PI * k) / 4))}`, stroke: color, width: 0.8 });
  }
  return { w: cols * g, h: rows * g, shapes };
}

export function lantern(metal: string): Art {
  return {
    w: 120, h: 340,
    shapes: [
      { d: "M60 0V110", stroke: metal, width: 2 },
      { d: circle(60, 116, 7), stroke: metal, width: 3 },
      { d: "M60 122C74 138 88 146 92 160H28C32 146 46 138 60 122Z", fill: metal },
      { d: "M26 160H94L106 200L94 262H26L14 200Z", fill: "#FFD98A", opacity: 0.55 },
      { d: circle(60, 212, 34), fill: "#FFB648", opacity: 0.45 },
      { d: circle(60, 214, 16), fill: "#FFF3CF" },
      { d: "M26 160H94L106 200L94 262H26L14 200ZM60 160V262M26 160L42 200L26 262M94 160L78 200L94 262M14 200H106", stroke: metal, width: 3 },
      { d: "M34 262H86L78 280H42Z", fill: metal },
      { d: "M60 280V306", stroke: metal, width: 2 },
      { d: petal(60, 300, Math.PI / 2, 0, 34, 0.4), fill: metal },
    ],
  };
}

/** Smooth pointed arch in the shared 300 x 420 box. */
export function ogeePath(inset = 0) {
  const L = inset, R = 300 - inset, B = 420 - inset, T = 6 + inset * 1.5;
  return `M${pt(L, B)}V${n(176 + inset * 0.3)}C${pt(L, 92 + inset)} ${pt(118, 74 + inset)} ${pt(150, T)}C${pt(182, 74 + inset)} ${pt(R, 92 + inset)} ${pt(R, 176 + inset * 0.3)}V${B}Z`;
}

/* ---------- Midnight ---------- */

export function nightSky(gold: string): Art {
  const shapes: Shape[] = [];
  // Fixed pseudo-random scatter, so the server and browser draw the same sky.
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 120; i++) shapes.push({ d: circle(rnd() * 800, rnd() * 600, 0.7 + rnd() * 1.6), fill: "#FFFFFF", opacity: 0.25 + n(rnd() * 0.65) });
  for (let i = 0; i < 7; i++) {
    const [x, y, r] = [60 + rnd() * 680, 30 + rnd() * 520, 7 + rnd() * 8];
    shapes.push({ d: `M${pt(x, y - r)}Q${pt(x, y)} ${pt(x + r, y)}Q${pt(x, y)} ${pt(x, y + r)}Q${pt(x, y)} ${pt(x - r, y)}Q${pt(x, y)} ${pt(x, y - r)}Z`, fill: gold, opacity: 0.9 });
  }
  return { w: 800, h: 600, shapes };
}
export function crescent(gold: string): Art {
  return { w: 200, h: 200, shapes: [
    { d: circle(100, 100, 98), fill: gold, opacity: 0.07 }, { d: circle(100, 100, 82), fill: gold, opacity: 0.08 },
    { d: "M122 38A66 66 0 1 0 158 134A54 54 0 1 1 122 38Z", fill: gold },
  ] };
}

/* ---------- Coastal ---------- */

export function seaside(): Art {
  const shapes: Shape[] = [
    { d: circle(400, 210, 190), fill: "#FFD3A3", opacity: 0.45 }, { d: circle(400, 210, 150), fill: "#FFB987", opacity: 0.6 }, { d: circle(400, 210, 108), fill: "#F58F6C" },
  ];
  const wave = (y: number, amp: number, len: number, shift: number, fill: string) => {
    let d = `M${-len + shift} ${y}`;
    for (let x = -len + shift; x < 860; x += len) d += `Q${n(x + len / 4)} ${y - amp} ${n(x + len / 2)} ${y}T${n(x + len)} ${y}`;
    shapes.push({ d: `${d}V420H-200Z`, fill });
  };
  wave(236, 7, 180, 0, "#7CC0BF"); wave(276, 9, 220, 60, "#4BA3A6"); wave(322, 10, 200, 20, "#2F8E95"); wave(372, 8, 240, 90, "#F6D9B5");
  return { w: 800, h: 420, shapes };
}
export function palm(): Art {
  const shapes: Shape[] = [{ d: "M150 420C160 320 150 230 118 138L132 132C172 226 184 320 178 420Z", fill: "#28555A" }];
  const [x, y] = [124, 134];
  for (const [a, len] of [[-2.9, 128], [-2.35, 124], [-1.75, 112], [-1.1, 124], [-0.5, 134], [0.05, 128], [2.95, 120], [0.5, 104], [2.45, 98]] as const) {
    const m = polar(x, y, len * 0.6, a - 0.12);
    const t = polar(x, y + len * 0.36, len, a);
    shapes.push({ d: `M${pt(x, y)}Q${pt(m[0], m[1] - 26)} ${pt(...t)}Q${pt(m[0], m[1] + 4)} ${pt(x, y)}Z`, fill: "#2F6E6B" });
  }
  shapes.push({ d: circle(118, 142, 8), fill: "#7A4A32" }, { d: circle(132, 146, 8), fill: "#8E573B" });
  return { w: 260, h: 420, shapes };
}
