import { archPath, circle, gopuramPath, n, ogeePath, polar, pt } from "./shapes";
import { ellipse, poly, rrect } from "./motifs";

/**
 * Photo outlines, each drawn in a box 300 wide. `inset` shrinks the outline
 * so a border can sit just outside the picture. Page and cards share them.
 */
export type Outline = { h: number; path: (inset?: number) => string; /** Paper behind the photo, for prints and stamps. */ mat?: string; matPath?: () => string };
const PI = Math.PI;

export const OUTLINES = {
  arch: { h: 420, path: archPath },
  gopuram: { h: 420, path: gopuramPath },
  ogee: { h: 420, path: ogeePath },
  round: { h: 300, path: (i = 0) => circle(150, 150, 150 - i) },
  pill: { h: 420, path: (i = 0) => rrect(i, i, 300 - 2 * i, 420 - 2 * i, 150) },
  hexagon: { h: 340, path: (i = 0) => poly([150, i], [300 - i, 85 + i * 0.4], [300 - i, 255 - i * 0.4], [150, 340 - i], [i, 255 - i * 0.4], [i, 85 + i * 0.4]) },
  octagon: { h: 380, path: (i = 0) => poly([70, i], [230, i], [300 - i, 70], [300 - i, 310], [230, 380 - i], [70, 380 - i], [i, 310], [i, 70]) },
  scallop: { h: 300, path: (i = 0) => {
    const k = 14, R = 134 - i;
    const p = Array.from({ length: k }, (_, j) => polar(150, 150, R, (PI * 2 * j) / k));
    const r = R * Math.sin(PI / k) * 1.04;
    return `M${pt(...p[0])}` + p.map((_, j) => `A${n(r)} ${n(r)} 0 0 1 ${pt(...p[(j + 1) % k])}`).join("") + "Z";
  } },
  flower: { h: 300, path: (i = 0) => {
    const k = 6, R = 112 - i * 0.8;
    const p = Array.from({ length: k }, (_, j) => polar(150, 150, R, (PI * 2 * j) / k - PI / 2 - PI / k));
    const r = R * Math.sin(PI / k) * 1.06;
    return `M${pt(...p[0])}` + p.map((_, j) => `A${n(r)} ${n(r)} 0 0 1 ${pt(...p[(j + 1) % k])}`).join("") + "Z";
  } },
  diamond: { h: 380, path: (i = 0) => `M150 ${i}Q${pt(262 - i * 0.6, 78)} ${pt(300 - i, 190)}Q${pt(262 - i * 0.6, 302)} 150 ${380 - i}Q${pt(38 + i * 0.6, 302)} ${pt(i, 190)}Q${pt(38 + i * 0.6, 78)} 150 ${i}Z` },
  leaf: { h: 400, path: (i = 0) => `M${i} ${i}H${n(150)}A${150 - i} ${150 - i} 0 0 1 ${300 - i} 150V${400 - i}H150A${150 - i} ${150 - i} 0 0 1 ${i} 250Z` },
  quarter: { h: 340, path: (i = 0) => `M${i} ${i}H150A${150 - i} ${150 - i} 0 0 1 ${300 - i} 150V${340 - i}H${i}Z` },
  blob: { h: 340, path: (i = 0) => { const k = (300 - 2 * i) / 300; const f = (x: number, y: number) => pt(i + x * k, i + y * k); return `M${f(158, 4)}C${f(232, -4)} ${f(292, 48)} ${f(298, 128)}C${f(304, 206)} ${f(272, 300)} ${f(196, 330)}C${f(122, 352)} ${f(34, 322)} ${f(8, 246)}C${f(-14, 176)} ${f(16, 118)} ${f(48, 70)}C${f(74, 30)} ${f(108, 8)} ${f(158, 4)}Z`; } },
  polaroid: { h: 360, mat: "#FFFFFF", matPath: () => rrect(0, 0, 300, 360, 3), path: (i = 0) => (i < 8 ? rrect(0, 0, 300, 360, 3) : rrect(18, 18, 264, 264, 2)) },
  stamp: { h: 380, mat: "#FFFFFF", matPath: () => {
    // Perforated paper edge.
    const r = 7.5, kx = 14, ky = 18; const sx = 300 / kx, sy = 380 / ky;
    let d = "M0 0";
    for (let i = 0; i < kx; i++) d += `H${n(i * sx + sx / 2 - r)}a${r} ${r} 0 0 0 ${2 * r} 0`; d += "H300";
    for (let i = 0; i < ky; i++) d += `V${n(i * sy + sy / 2 - r)}a${r} ${r} 0 0 0 0 ${2 * r}`; d += "V380";
    for (let i = kx; i > 0; i--) d += `H${n(i * sx - sx / 2 + r)}a${r} ${r} 0 0 0 ${-2 * r} 0`; d += "H0";
    for (let i = ky; i > 0; i--) d += `V${n(i * sy - sy / 2 + r)}a${r} ${r} 0 0 0 0 ${-2 * r}`; return d + "Z";
  }, path: () => rrect(24, 24, 252, 332, 0) },
  pixel: { h: 340, path: (i = 0) => { const s = 20, L = i, R = 300 - i, B = 340 - i; return `M${L + 2 * s} ${L}H${R - 2 * s}V${L + s}H${R - s}V${L + 2 * s}H${R}V${B - 2 * s}H${R - s}V${B - s}H${R - 2 * s}V${B}H${L + 2 * s}V${B - s}H${L + s}V${B - 2 * s}H${L}V${L + 2 * s}H${L + s}V${L + s}H${L + 2 * s}Z`; } },
} satisfies Record<string, Outline>;
export type OutlineId = keyof typeof OUTLINES;
export const outlineOf = (frame: string): Outline | null => (OUTLINES as Record<string, Outline>)[frame] ?? null;
export { ellipse };
