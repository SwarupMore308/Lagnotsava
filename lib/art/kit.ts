import { circle, n, pt, type Shape } from "./shapes";
import { seeded } from "./motifs";
import type { Stage } from "./stage";

/** Small helpers the scenes share. */
export const PI = Math.PI;
export const range = (k: number) => Array.from({ length: k }, (_, i) => i);
/** A wavy band from y down to the bottom of the picture. */
export function hills(s: Stage, y: number, amp: number, bumps: number, seed: number, floor = s.h) {
  const r = seeded(seed);
  const step = s.w / bumps;
  let d = `M${pt(-step, y)}`;
  for (let i = 0; (i - 1) * step < s.w; i++) { const x = (i - 1) * step; d += `C${pt(x + step * 0.4, y - amp * (0.4 + r()))} ${pt(x + step * 0.7, y - amp * (0.2 + r()))} ${pt(x + step, y + amp * (r() - 0.5) * 0.7)}`; }
  return `${d}V${n(floor)}H${n(-step)}Z`;
}
export function ridge(s: Stage, y: number, amp: number, count: number, seed: number) {
  const r = seeded(seed);
  let d = `M0 ${n(y)}`;
  for (let i = 0; i <= count; i++) d += `L${pt((s.w * i) / count, y - (i % 2 ? amp * (0.5 + r() * 0.5) : amp * r() * 0.35))}`;
  return `${d}V${n(s.h)}H0Z`;
}
export function stars(s: Stage, count: number, color: string, until: number, seed = 5) {
  const r = seeded(seed);
  const all = range(count).map((): Shape => ({ d: circle(r() * s.w, r() * until, s.m * (0.0012 + r() * 0.0022)), fill: color, opacity: n(0.35 + r() * 0.65) }));
  s.add(...all.filter((_, i) => i % 3));
  s.moving("twinkle", all.filter((_, i) => i % 6 === 0));
  s.moving("twinkle", all.filter((_, i) => i % 6 === 3), 1.6);
}
/** Bulbs or beads along a sagging line. */
export function swag(x0: number, y0: number, x1: number, y1: number, sag: number, count: number) {
  return { d: `M${pt(x0, y0)}Q${pt((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2)} ${pt(x1, y1)}`, at: range(count).map((i) => { const t = (i + 0.5) / count; return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 4 * t * (1 - t) * sag] as const; }) };
}
/** A fat leaf centred on (x, y). */
export function leafAt(x: number, y: number, a: number, len: number, wide: number) {
  const [c, q] = [Math.cos(a), Math.sin(a)];
  const at = (f: number, k: number) => pt(x + c * f - q * k, y + q * f + c * k);
  return `M${at(-len / 2, 0)}Q${at(0, wide)} ${at(len / 2, 0)}Q${at(0, -wide)} ${at(-len / 2, 0)}Z`;
}
