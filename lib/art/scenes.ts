import { crescent, mandala, n, petal, polar, pt, MARIGOLD, MARIGOLD_YELLOW, circle, marigold, type Shape } from "./shapes";
import * as M from "./motifs";
import { Stage, type Scene, type SceneInfo } from "./stage";

const { rect, rrect, poly, line, ellipse, seeded } = M;
const PI = Math.PI;
const range = (k: number) => Array.from({ length: k }, (_, i) => i);
/** A wavy band from y down to the bottom of the picture. */
function hills(s: Stage, y: number, amp: number, bumps: number, seed: number, floor = s.h) {
  const r = seeded(seed);
  const step = s.w / bumps;
  let d = `M${pt(-step, y)}`;
  for (let i = 0; (i - 1) * step < s.w; i++) { const x = (i - 1) * step; d += `C${pt(x + step * 0.4, y - amp * (0.4 + r()))} ${pt(x + step * 0.7, y - amp * (0.2 + r()))} ${pt(x + step, y + amp * (r() - 0.5) * 0.7)}`; }
  return `${d}V${n(floor)}H${n(-step)}Z`;
}
function ridge(s: Stage, y: number, amp: number, count: number, seed: number) {
  const r = seeded(seed);
  let d = `M0 ${n(y)}`;
  for (let i = 0; i <= count; i++) d += `L${pt((s.w * i) / count, y - (i % 2 ? amp * (0.5 + r() * 0.5) : amp * r() * 0.35))}`;
  return `${d}V${n(s.h)}H0Z`;
}
function stars(s: Stage, count: number, color: string, until: number, seed = 5) {
  const r = seeded(seed);
  const all = range(count).map((): Shape => ({ d: circle(r() * s.w, r() * until, s.m * (0.0012 + r() * 0.0022)), fill: color, opacity: n(0.35 + r() * 0.65) }));
  s.add(...all.filter((_, i) => i % 3));
  s.moving("twinkle", all.filter((_, i) => i % 6 === 0));
  s.moving("twinkle", all.filter((_, i) => i % 6 === 3), 1.6);
}
/** Bulbs or beads along a sagging line. */
function swag(x0: number, y0: number, x1: number, y1: number, sag: number, count: number) {
  return { d: `M${pt(x0, y0)}Q${pt((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2)} ${pt(x1, y1)}`, at: range(count).map((i) => { const t = (i + 0.5) / count; return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 4 * t * (1 - t) * sag] as const; }) };
}
/** A fat leaf centred on (x, y). */
function leafAt(x: number, y: number, a: number, len: number, wide: number) {
  const [c, q] = [Math.cos(a), Math.sin(a)];
  const at = (f: number, k: number) => pt(x + c * f - q * k, y + q * f + c * k);
  return `M${at(-len / 2, 0)}Q${at(0, wide)} ${at(len / 2, 0)}Q${at(0, -wide)} ${at(-len / 2, 0)}Z`;
}
type Draw = (s: Stage) => Scene;

const draw = {
  marigoldpop: (s) => {
    const { w, h, m } = s;
    s.flat("#E3265F");
    const orange = M.pompom(["#F58A07", "#FFA21A", "#FFB938", "#FFD166", "#F58A07"]);
    const yellow = M.pompom(["#FFC21C", "#FFD54A", "#FFE27A", "#FFC21C"]);
    const pink = M.pompom(["#B3123F", "#C81B4B", "#F0588A", "#FFC21C"]);
    const q = s.by(1, 0.95, 0.8);
    s.put(orange, w * s.by(0.02, 0.04), h * s.by(0.03, 0.1), m * q, { anim: "spin" });
    s.put(yellow, w * s.by(0.98, 0.98), h * s.by(0.1, 0.02), m * q * 0.66, { anim: "spin", delay: 6 });
    s.put(pink, w * s.by(0.52, 0.32), h * s.by(-0.01, -0.06), m * q * 0.42);
    s.put(yellow, w * s.by(0.06, 0.05), h * 1.0, m * q * 0.72, { anim: "spin", delay: 3 });
    s.put(orange, w * s.by(0.96, 0.95), h * s.by(0.97, 0.96), m * q * 1.08, { anim: "spin", delay: 9 });
    s.put(pink, w * s.by(0.46, 0.7), h * s.by(1.0, 1.05), m * q * 0.46);
    const leaf = (x: number, y: number, a: number, l: number) => s.fill(petal(x, y, a, 0, l, 0.3), "#0B6E4F");
    leaf(w * s.by(0.52, 0.22), h * s.by(0.09, 0.2), 0.9, m * 0.2); leaf(w * s.by(0.36, 0.73), h * s.by(0.94, 0.86), -2.2, m * 0.22);
    return s.done([0.09, 0.2, 0.09, 0.2], [0.25, 0.12, 0.25, 0.12], [0.16, 0.2, 0.16, 0.2]);
  },

  palace: (s) => {
    const { w, h, m } = s;
    s.sky([0, "#2B1346"], [0.35, "#7B2C5E"], [0.6, "#E2685A"], [0.78, "#FFB56B"], [1, "#FFD79A"]);
    stars(s, 60, "#FFE9C9", h * 0.4);
    const lake = h * s.by(0.84, 0.86);
    const [sx, sr] = [w * s.by(0.7, 0.72), m * s.by(0.24, 0.26)];
    s.glow(sx, lake - sr * 1.1, sr * 2.6, "#FFE2A8", "88");
    s.fill(circle(sx, lake - sr * 1.1, sr), "#FFE9B8");
    const back = M.palace("#A34463", "#FFC98A", "#A34463", 9), front = M.palace("#3B1236", "#FFC861", "#521A45", 4);
    const pw = s.by(w * 1.25, w * 0.6, w * 0.9);
    s.put(back, w * s.by(0.9, 0.86), lake - pw * 0.13, pw * 0.62, { o: 0.75 });
    s.put(front, w * s.by(0.42, 0.42), lake - pw * 0.21, pw);
    s.grad(rect(0, lake, w, h - lake), { to: [0, lake, 0, h], stops: [[0, "#B5506A"], [1, "#2B1346"]] });
    const r = seeded(8);
    s.moving("drift", range(30).map(() => { const y = lake + r() ** 1.4 * (h - lake); const l = m * (0.04 + r() * 0.16); return { d: line([r() * w, y], [0, 0]).split("L")[0] + `h${n(l)}`, stroke: "#FFD08A", width: m * 0.004, opacity: 0.25 + r() * 0.45, round: true }; }));
    for (const [x, y, z] of [[0.2, 0.42, 0.05], [0.28, 0.4, 0.035], [0.84, 0.36, 0.04]]) s.put(M.bird("#3B1236"), w * x, h * y, m * z * 1.4, { anim: "float" });
    return s.done([0.08, 0.07, 0.08, 0.42], [0.2, 0.07, 0.2, 0.55], [0.12, 0.05, 0.12, 0.53]);
  },

  peacock: (s) => {
    const { w, h, m } = s;
    s.grad(rect(0, 0, w, h), { at: [w / 2, h * s.by(0.35, 0.4), Math.max(w, h) * 0.8], stops: [[0, "#0E5A58"], [0.6, "#073B40"], [1, "#04262C"]] });
    const f = M.peacockFeather();
    const len = s.by(h * 0.46, h * 0.86, h * 0.62);
    const cx = w / 2, cy = h * s.by(1.17, 1.68, 1.32);
    const fan = (count: number, spread: number, k: number, o: number) => range(count).forEach((i) => {
      const a = (i - (count - 1) / 2) * spread;
      const d = len * k * 0.55 + s.by(h * 0.06, h * 0.26, h * 0.1);
      s.put(f, cx + Math.sin(a) * d * s.by(1, 1.25, 1.05), cy - Math.cos(a) * d, len * k * 0.286, { rot: a, o, anim: "sway", delay: i % 3 });
    });
    fan(s.by(9, 15, 11), s.by(0.27, 0.2, 0.24), 1.12, 0.55);
    fan(s.by(8, 14, 10), s.by(0.28, 0.2, 0.24), 0.86, 1);
    for (const flip of [false, true]) s.put(f, flip ? w * 1.0 : 0, h * 0.02, m * 0.24, { rot: flip ? -2.5 : 2.5, o: 0.8, anim: "sway" });
    return s.done([0.1, 0.09, 0.1, 0.42], [0.24, 0.07, 0.24, 0.42], [0.18, 0.06, 0.18, 0.42]);
  },

  lotuspond: (s) => {
    const { w, h, m } = s;
    s.sky([0, "#FCE4E6"], [0.5, "#FFF3EA"], [1, "#BFE0D2"]);
    s.fill(circle(w / 2, h * s.by(0.36, 0.42), m * s.by(0.47, 0.44)), "#FFFFFF", 0.55);
    s.stroke(circle(w / 2, h * s.by(0.36, 0.42), m * s.by(0.5, 0.47)), "#E9A3B0", m * 0.002);
    const y = h * s.by(0.76, 0.74);
    ["#A9D3C6", "#86BFB0", "#5EA394", "#3F8578"].forEach((c, i) => s.moving("drift", [{ d: hills(s, y + (h - y) * i * 0.24, m * 0.02, 5, i + 2), fill: c, opacity: 0.85 }], i));
    const pad = (x: number, yy: number, r: number, c: string) => { s.fill(ellipse(x, yy, r, r * 0.3), c); s.fill(poly([x, yy], [x + r * 0.9, yy - r * 0.2], [x + r * 1.02, yy + r * 0.06]), "#5EA394"); s.stroke(line([x, yy], [x - r * 0.8, yy + r * 0.06]) + line([x, yy], [x - r * 0.3, yy - r * 0.24]) + line([x, yy], [x - r * 0.1, yy + r * 0.28]), "#FFFFFF", m * 0.002, 0.35); };
    const pink = M.lotus(["#F6A9BC", "#F9C6D1", "#FDE3E8", "#C9587A"]), white = M.lotus(["#F7DCE2", "#FFF1F3", "#FFFFFF", "#D88DA1"]);
    for (const [x, d, r, c] of [[0.1, 0.4, 0.2, "#2F7565"], [0.62, 0.2, 0.14, "#4B9483"], [0.92, 0.55, 0.2, "#2F7565"], [0.4, 0.75, 0.22, "#276657"]] as const) pad(w * x, y + (h - y) * d, m * r, c);
    s.put(white, w * s.by(0.7, 0.68), y + (h - y) * 0.06, m * 0.2, { anim: "float", delay: 2 });
    s.put(pink, w * s.by(0.2, 0.2), y + (h - y) * 0.16, m * 0.36, { anim: "float" });
    s.put(pink, w * s.by(0.86, 0.86), y + (h - y) * 0.42, m * 0.3, { anim: "float", delay: 3 });
    s.put(white, w * s.by(0.46, 0.46), y + (h - y) * 0.6, m * 0.4, { anim: "float", delay: 1 });
    return s.done([0.12, 0.07, 0.12, 0.3], [0.26, 0.08, 0.26, 0.3], [0.2, 0.06, 0.2, 0.3]);
  },

  pichwai: (s) => {
    const { w, h, m } = s;
    s.flat("#0D3B36");
    const r = seeded(13);
    const c = [["#F08FA8", "#FBD0D9"], ["#F6E7D2", "#FFFFFF"], ["#E9637F", "#F6A9BC"]];
    const step = m * 0.115;
    for (let row = 0; row < 2; row++) for (let i = 0; i <= w / step + 1; i++) {
      const x = i * step + (row ? step / 2 : 0);
      const tall = m * (0.34 + r() * 0.24);
      const bud = M.lotusBud(c[(i + row) % 3], row ? "#3E8F66" : "#2C7355", 150 + Math.floor(r() * 3) * 40);
      const y = h - tall * (row ? 0.3 : 0.62);
      s.put(bud, x, y, m * 0.13, { anim: "sway", delay: i % 4 });
      s.put(bud, x + step * 0.3, h - y, m * 0.115, { rot: PI, o: 0.95 });
    }
    const big = M.lotus(["#F08FA8", "#F7B6C5", "#FDE3E8", "#A33B58"]);
    const [rx, ry] = [w * s.by(0.44, 0.31, 0.4), h * s.by(0.36, 0.43, 0.4)];
    const plate = s.tall ? ellipse(w / 2, h / 2, rx, ry) : rrect(w / 2 - rx, h / 2 - ry, rx * 2, ry * 2, ry);
    s.fill(plate, "#FBF1DC");
    s.stroke(plate, "#D9A441", m * 0.012);
    const [qx, qy] = [rx - m * 0.028, ry - m * 0.028];
    s.stroke(s.tall ? ellipse(w / 2, h / 2, qx, qy) : rrect(w / 2 - qx, h / 2 - qy, qx * 2, qy * 2, qy), "#D9A441", m * 0.003);
    s.put(big, w / 2, h / 2 + ry - m * 0.01, m * 0.32);
    s.put(big, w / 2, h / 2 - ry + m * 0.01, m * 0.2, { rot: PI });
    return s.done([0.17, 0.21, 0.17, 0.22], [0.27, 0.14, 0.27, 0.16], [0.2, 0.18, 0.2, 0.2]);
  },

  warli: (s) => {
    const { w, h, m } = s;
    const c = "#FFF4E2";
    s.flat("#A3432A");
    const r = seeded(21);
    s.add(...range(140).map((): Shape => ({ d: circle(r() * w, r() * h, m * 0.0016), fill: "#7E2E1B", opacity: 0.7 })));
    const t = m * 0.05;
    for (const [y, up] of [[0, 1], [h, -1]]) { let d = ""; for (let x = 0; x < w; x += t) d += poly([x, y], [x + t, y], [x + t / 2, y + up * t * 0.9]); s.fill(d, c); s.stroke(line([0, y + up * t * 1.25], [w, y + up * t * 1.25]), c, m * 0.004); }
    // The dance: a spiral of linked figures around the drummer.
    const cx = w * 0.5, cy = h * s.by(0.79, 0.8, 0.8), R = m * s.by(0.3, 0.17, 0.17), sq = s.by(0.62, 0.62, 0.62);
    const count = s.by(17, 15, 15);
    const fig = m * s.by(0.1, 0.085, 0.08);
    range(count).forEach((i) => { const a = (PI * 2 * i) / count; s.put(M.dancer(c, i), cx + Math.cos(a) * R * s.by(1.2, 2.4, 1.9), cy + Math.sin(a) * R * sq, fig, { rot: s.tall ? Math.cos(a) * 0.35 : Math.cos(a) * 0.2, anim: "float", delay: (i % 4) * 0.4 }); });
    s.put(M.dancer(c, 0), cx, cy, fig * 1.15);
    const hut = (x: number, y: number, z: number) => { s.stroke(poly([x - z, y], [x, y - z * 0.8], [x + z, y]) + rect(x - z * 0.75, y, z * 1.5, z * 0.9), c, m * 0.0045); let d = ""; for (let k = -3; k <= 3; k++) d += line([x + k * z * 0.24, y - z * 0.02], [x + k * z * 0.04, y - z * 0.74]); s.stroke(d, c, m * 0.002); };
    const tree = (x: number, y: number, z: number) => { s.stroke(line([x, y], [x, y - z]), c, m * 0.005); for (let k = 0; k < 7; k++) for (const f of [-1, 1]) s.stroke(`M${pt(x, y - z * (0.3 + k * 0.1))}q${n(f * z * 0.16)} ${n(-z * 0.02)} ${n(f * z * (0.36 - k * 0.035))} ${n(-z * 0.2)}`, c, m * 0.003); };
    if (s.wide) { hut(w * 0.13, h * 0.56, m * 0.1); tree(w * 0.05, h * 0.7, m * 0.3); tree(w * 0.95, h * 0.7, m * 0.32); hut(w * 0.86, h * 0.6, m * 0.08); }
    s.put(M.sunrays(c, "#A3432A", 28), w * s.by(0.85, 0.88), h * s.by(0.1, 0.17), m * s.by(0.17, 0.17));
    return s.done([0.09, 0.1, 0.09, 0.36], [0.2, 0.1, 0.2, 0.37], [0.12, 0.1, 0.12, 0.38]);
  },

  madhubani: (s) => {
    const { w, h, m } = s;
    s.flat("#FFF8E6");
    const cols = ["#D62828", "#F2A900", "#1B7F5C", "#1D4E9E"];
    const b = m * 0.075;
    s.fill(rect(0, 0, w, h) + rect(b, b, w - 2 * b, h - 2 * b).replace(/h(-?[\d.]+)v(-?[\d.]+)h(-?[\d.]+)Z/, (_x, a, v) => `v${v}h${a}v-${v}Z`), "#1A1A1A");
    const cell = (x: number, y: number, a: number, i: number) => { s.fill(leafAt(x, y, a + (i % 2 ? 0.7 : -0.7), b * 1.05, b * 0.42), cols[i % 4]); s.stroke(leafAt(x, y, a + (i % 2 ? 0.7 : -0.7), b * 0.7, b * 0.24), "#FFF8E6", b * 0.04); s.fill(circle(x, y, b * 0.09), "#FFF8E6"); };
    const nx = Math.round(w / b), ny = Math.round(h / b);
    range(nx).forEach((i) => { const x = ((i + 0.5) * w) / nx; cell(x, b / 2, 0, i); cell(x, h - b / 2, 0, i + 2); });
    range(ny - 2).forEach((i) => { const y = b + ((i + 0.5) * (h - 2 * b)) / (ny - 2); cell(b / 2, y, PI / 2, i + 1); cell(w - b / 2, y, PI / 2, i + 3); });
    s.stroke(rect(b * 1.2, b * 1.2, w - b * 2.4, h - b * 2.4), "#D62828", m * 0.004); s.stroke(rect(b * 1.34, b * 1.34, w - b * 2.68, h - b * 2.68), "#D62828", m * 0.002);
    const y = h * s.by(0.84, 0.8, 0.82), z = m * s.by(0.36, 0.34, 0.3);
    s.put(M.fish(["#D62828", "#F2A900", "#1D4E9E", "#1A1A1A"]), w * s.by(0.29, 0.16, 0.27), y, z, { flip: true, anim: "float" });
    s.put(M.fish(["#1B7F5C", "#F2A900", "#D62828", "#1A1A1A"]), w * s.by(0.71, 0.84, 0.73), y, z, { anim: "float", delay: 1.5 });
    s.put(M.lotus(["#E8618C", "#F7B3C8", "#FFE1EA", "#1A1A1A"]), w / 2, y + m * s.by(-0.01, 0.02), m * 0.2);
    const leafy = (x: number, flip: boolean) => { const g = M.sprig(["#1B7F5C", "#2FA67C"], "long", "#1A1A1A"); s.put(g, x, h * 0.42, m * 0.13, { flip }); for (const k of [0.2, 0.36, 0.52]) s.put(M.flower(["#D62828", "#F2A900", "#1A1A1A", "#FFF8E6"], 8, 22), x, h * k, m * 0.07); };
    if (s.wide) { leafy(w * 0.1, false); leafy(w * 0.9, true); }
    s.put(M.sunrays("#D62828", "#F2A900", 20), w / 2, h * s.by(0.115, 0.17, 0.17), m * s.by(0.17, 0.15, 0.13), { anim: "spin" });
    return s.done([0.13, 0.18, 0.13, 0.25], [0.24, 0.26, 0.24, 0.22], [0.17, 0.25, 0.17, 0.28]);
  },

  blockprint: (s) => {
    const { w, h, m } = s;
    s.flat("#F7F0E1");
    const a = M.buta(["#1F3A78", "#C23B22", "#1F3A78"]), b = M.buta(["#C23B22", "#1F3A78", "#1F3A78"]);
    const g = m * s.by(0.2, 0.17, 0.17);
    const [x, y] = [w * s.by(0.09, 0.22, 0.13), h * s.by(0.09, 0.09, 0.1)];
    for (let r = 0; r * g * 0.95 < h + g; r++) for (let i = 0; i * g < w + g; i++) { const [bx, by] = [i * g + (r % 2 ? g / 2 : 0), r * g * 0.95]; if (Math.abs(bx - w / 2) > w / 2 - x - g * 0.2 || Math.abs(by - h / 2) > h / 2 - y - g * 0.2) s.put((r + i) % 2 ? a : b, bx, by, g * 0.45); }
    const [pw, ph] = [w - 2 * x, h - 2 * y];
    s.fill(rect(x - m * 0.05, y - m * 0.05, pw + m * 0.1, ph + m * 0.1), "#1F3A78");
    const dot = m * 0.034;
    const nx = Math.round((pw + m * 0.05) / dot), ny = Math.round((ph + m * 0.05) / dot);
    const at = (px: number, py: number, i: number) => s.fill(leafAt(px, py, PI / 4, dot * 0.95, dot * 0.24) + leafAt(px, py, -PI / 4, dot * 0.95, dot * 0.24), i % 2 ? "#F7F0E1" : "#E8A13A");
    range(nx + 1).forEach((i) => { const px = x - m * 0.025 + ((pw + m * 0.05) * i) / nx; at(px, y - m * 0.025, i); at(px, y + ph + m * 0.025, i); });
    range(ny - 1).forEach((i) => { const py = y - m * 0.025 + ((ph + m * 0.05) * (i + 1)) / ny; at(x - m * 0.025, py, i + 1); at(x + pw + m * 0.025, py, i + 1); });
    s.fill(rect(x, y, pw, ph), "#FCF8EE"); s.stroke(rect(x + m * 0.015, y + m * 0.015, pw - m * 0.03, ph - m * 0.03), "#C23B22", m * 0.003);
    return s.done([0.15, 0.13, 0.15, 0.13], [0.27, 0.14, 0.27, 0.14], [0.19, 0.16, 0.19, 0.16]);
  },

  ajrakh: (s) => {
    const { w, h, m } = s;
    s.flat("#14213D");
    const med = (x: number, y: number, R: number, spin = 0) => {
      const ring = (k: number, r0: number, r1: number, half: number, c: string, off = 0) => range(k).map((i): Shape => ({ d: petal(x, y, (PI * 2 * (i + off)) / k, R * r0, R * r1, half), fill: c }));
      s.moving("spin", [{ d: circle(x, y, R), fill: "#7A1E1E" }, { d: circle(x, y, R * 0.965), stroke: "#F1E3C6", width: R * 0.012 }, ...ring(32, 0.8, 0.95, 0.075, "#F1E3C6"), { d: circle(x, y, R * 0.77), fill: "#14213D" }, { d: circle(x, y, R * 0.77), stroke: "#F1E3C6", width: R * 0.014 }, ...ring(16, 0.44, 0.75, 0.17, "#B8322A"), ...ring(16, 0.52, 0.72, 0.08, "#F1E3C6"), ...ring(16, 0.52, 0.74, 0.06, "#4F74B5", 0.5), { d: circle(x, y, R * 0.42), fill: "#7A1E1E" }, ...ring(8, 0.08, 0.4, 0.36, "#F1E3C6"), ...ring(8, 0.12, 0.33, 0.24, "#14213D"), { d: circle(x, y, R * 0.075), fill: "#E8A13A" }], spin);
    };
    const g = m * 0.055;
    for (let x = 0; x < w + g; x += g) for (let y = 0; y < h + g; y += g) if ((Math.round(x / g) + Math.round(y / g)) % 2) s.fill(circle(x, y, m * 0.0028), "#4F74B5", 0.8);
    if (s.wide) { med(-w * 0.02, h / 2, h * 0.62); med(w * 1.02, h / 2, h * 0.62, 5); } else { med(w / 2, -h * s.by(0.045, 0, 0.12), m * s.by(0.56, 0, 0.42)); med(w / 2, h * s.by(1.045, 0, 1.12), m * s.by(0.56, 0, 0.42), 5); }
    return s.done([0.1, 0.23, 0.1, 0.23], [0.36, 0.08, 0.36, 0.08], [0.12, 0.27, 0.12, 0.27]);
  },

  kanjivaram: (s) => {
    const { w, h, m } = s;
    s.flat("#4B1560");
    s.add(...range(Math.floor(w / (m * 0.011))).map((i): Shape => ({ d: rect(i * m * 0.011, 0, m * 0.0035, h), fill: "#6A2484", opacity: 0.55 })));
    const bw = m * s.by(0.24, 0.3, 0.24);
    const gold = "#E9BE5A", pink = "#C2185B";
    const g = m * 0.13;
    for (let r = 0; r * g < h + g; r++) for (let i = 0; i * g < w - bw; i++) s.fill(range(6).map((k) => petal(w - i * g - (r % 2 ? g / 2 : 0), r * g, (PI * k) / 3, 0, m * 0.013, 0.42)).join(""), gold, 0.75);
    // The border, with temple points running into the silk.
    s.fill(rect(0, 0, bw, h), pink);
    const t = m * 0.055;
    let d = ""; for (let y = 0; y < h; y += t) d += poly([bw - 1, y], [bw + t * 1.25, y + t / 2], [bw - 1, y + t]); s.fill(d, pink);
    s.fill(rect(bw * 0.05, 0, bw * 0.05, h) + rect(bw * 0.88, 0, bw * 0.035, h) + rect(bw * 0.14, 0, bw * 0.02, h) + rect(bw * 0.82, 0, bw * 0.02, h), gold);
    const u = bw * 0.62;
    for (let y = u * 0.5, i = 0; y < h + u; y += u, i++) {
      s.fill(poly([bw * 0.49, y - u * 0.5], [bw * 0.8, y], [bw * 0.49, y + u * 0.5], [bw * 0.18, y]), gold);
      s.fill(poly([bw * 0.49, y - u * 0.4], [bw * 0.74, y], [bw * 0.49, y + u * 0.4], [bw * 0.24, y]), i % 2 ? pink : "#4B1560");
      s.fill(range(8).map((k) => petal(bw * 0.49, y, (PI * k) / 4, bw * 0.03, bw * 0.17, 0.3)).join(""), gold);
      for (const x of [0.2, 0.78]) s.fill(circle(bw * x, y + u / 2, bw * 0.045), gold);
    }
    return s.done([0.37, 0.1, 0.07, 0.1], [0.3, 0.1, 0.08, 0.1], [0.36, 0.1, 0.07, 0.1]);
  },

  rangoli: (s) => {
    const { w, h, m } = s;
    s.grad(rect(0, 0, w, h), { at: [w / 2, h, h], stops: [[0, "#5A1846"], [1, "#220A2B"]] });
    const R = s.by(w * 1.36, h * 1.25, h * 1.1);
    s.glow(w / 2, h * s.by(1.02, 1.12), R * 0.62, "#FF7A3D", "66");
    s.put(M.rangoli(["#FF4F79", "#FFB400", "#2EC4B6", "#FF7A00", "#8E44EC", "#FFE066", "#FF4F79"]), w / 2, h * s.by(1.02, 1.14, 1.1), R, { anim: "spin" });
    const lamp = (x: number, y: number, z: number, d: number) => { s.glow(x, y - z * 0.5, z * 1.6, "#FFB648", "66"); s.fill(`M${pt(x - z * 0.6, y)}Q${pt(x, y + z * 0.9)} ${pt(x + z * 0.6, y)}Z`, "#C4532A"); s.moving("twinkle", [{ d: `M${pt(x, y - z)}C${pt(x + z * 0.36, y - z * 0.35)} ${pt(x + z * 0.2, y)} ${pt(x, y)}C${pt(x - z * 0.2, y)} ${pt(x - z * 0.36, y - z * 0.35)} ${pt(x, y - z)}Z`, fill: "#FFD98A" }], d); };
    const k = s.by(7, 9, 7);
    range(k).forEach((i) => { const a = PI + ((i + 0.5) * PI) / k; const [x, y] = polar(w / 2, h * s.by(1.02, 1.14, 1.1), R * 0.535, a); if (x > 0 && x < w) lamp(x, y, m * 0.035, i * 0.5); });
    stars(s, 50, "#FFCF8A", h * 0.4, 9);
    return s.done([0.09, 0.07, 0.09, 0.39], [0.22, 0.06, 0.22, 0.52], [0.14, 0.06, 0.14, 0.5]);
  },

  flowercanopy: (s) => {
    const { w, h, m } = s;
    s.sky([0, "#FFE3DC"], [0.5, "#FFF6F1"], [1, "#FBE6E2"]);
    const r = seeded(17);
    const u = m * 0.05;
    const k = Math.round(w / (m * 0.062));
    range(k).forEach((i) => {
      const x = ((i + 0.5) * w) / k;
      const edge = Math.abs(x - w / 2) / (w / 2);
      const len = h * (s.by(0.07, 0.12, 0.1) + edge ** 2.8 * s.by(0.6, 0.72, 0.6) * (0.75 + r() * 0.3) + r() * 0.05);
      const shapes: Shape[] = [{ d: line([x, 0], [x, len]), stroke: "#CFA48F", width: m * 0.0015 }];
      const kind = i % 3;
      for (let y = u * 0.3, j = 0; y < len; y += kind === 1 ? u * 0.95 : u * 0.55, j++) {
        if (kind === 0) shapes.push(...range(5).map((q): Shape => ({ d: petal(x, y, (PI * 2 * q) / 5 + j, 0, u * 0.36, 0.5), fill: "#FFFFFF" })), { d: circle(x, y, u * 0.07), fill: "#F2C36B" });
        else if (kind === 1) shapes.push(...marigold(x, y, u * 0.34, j % 3 ? ["#EE6C8A", "#F593A8", "#FBC2CE"] : MARIGOLD));
        else shapes.push({ d: petal(x, y, PI / 2 + (j % 2 ? 0.7 : -0.7), 0, u * 0.6, 0.3), fill: "#7E9B6C" }, { d: circle(x, y, u * 0.13), fill: "#F9B7C2" });
      }
      shapes.push(...marigold(x, len, u * 0.42, kind === 1 ? ["#D94F70", "#EE6C8A", "#FBC2CE"] : MARIGOLD_YELLOW));
      s.moving("swing", shapes, -(i % 5));
    });
    return s.done([0.16, 0.22, 0.16, 0.08], [0.27, 0.22, 0.27, 0.08], [0.22, 0.18, 0.22, 0.08]);
  },

  festoon: (s) => {
    const { w, h, m } = s;
    s.sky([0, "#0B1F1A"], [0.55, "#1B3B2E"], [1, "#3B5A3C"]);
    stars(s, 50, "#E9F2D9", h * 0.5, 31);
    s.glow(w / 2, h * 0.95, m * 0.8, "#F2B950", "55");
    s.fill(hills(s, h * 0.86, m * 0.05, 4, 6), "#12291F");
    const tree = M.pine("#0A1C15"), mid = M.pine("#15332688");
    for (const [x, z] of [[0.2, 0.2], [0.33, 0.14], [0.68, 0.15], [0.8, 0.22]]) s.put(mid, w * x, h * 0.86 - m * z, m * z);
    for (const [x, z] of [[-0.02, 0.4], [0.11, 0.3], [0.9, 0.32], [1.02, 0.42]]) s.put(tree, w * x, h * 0.94 - m * z * 0.9, m * z);
    const lights = (y0: number, y1: number, sag: number, i: number) => {
      const g = swag(-w * 0.02, y0, w * 1.02, y1, sag, s.by(9, 17, 10));
      s.stroke(g.d, "#0A1510", m * 0.004);
      const half = (odd: number) => g.at.filter((_, k) => k % 2 === odd).flatMap(([x, y]): Shape[] => [{ d: circle(x, y + m * 0.028, m * 0.05), g: { at: [x, y + m * 0.028, m * 0.05], stops: [[0, "#FFD77ACC"], [1, "#FFD77A00"]] } }, { d: rect(x - m * 0.006, y, m * 0.012, m * 0.014), fill: "#0A1510" }, { d: circle(x, y + m * 0.028, m * 0.015), fill: "#FFF1C2" }]);
      s.moving("twinkle", half(0), i); s.moving("twinkle", half(1), i + 1.7);
    };
    lights(h * 0.03, h * 0.08, h * 0.05, 0); lights(h * 0.12, h * 0.03, h * 0.08, 1); lights(h * 0.2, h * s.by(0.17, 0.2), h * s.by(0.02, 0.04), 2);
    s.moving("float", range(26).map((i): Shape => ({ d: circle(((i * 137) % 100) / 100 * w, h * (0.66 + ((i * 61) % 30) / 100), m * 0.004), fill: "#FFE58A", opacity: 0.8 })));
    return s.done([0.1, 0.27, 0.1, 0.16], [0.25, 0.31, 0.25, 0.14], [0.18, 0.31, 0.18, 0.14]);
  },

  fireworks: (s) => {
    const { w, h, m } = s;
    s.sky([0, "#0A0B2A"], [0.6, "#251654"], [1, "#6B2468"]);
    stars(s, 70, "#FFFFFF", h * 0.7, 12);
    const sets = [["#FFD166", "#FFF3C9"], ["#FF5D8F", "#FFC2D6"], ["#4CC9F0", "#D7F5FF"], ["#B794F6", "#EADCFF"], ["#7CE38B", "#E0FFE4"]];
    const at = s.by<number[][]>([[0.2, 0.12, 0.46, 0], [0.82, 0.08, 0.36, 1], [0.92, 0.26, 0.26, 2], [0.05, 0.31, 0.22, 3], [0.14, 0.74, 0.34, 1], [0.84, 0.7, 0.42, 0], [0.5, 0.8, 0.24, 4]], [[0.13, 0.24, 0.52, 0], [0.86, 0.22, 0.48, 1], [0.03, 0.6, 0.3, 3], [0.97, 0.6, 0.34, 2], [0.25, 0.62, 0.26, 1], [0.75, 0.62, 0.28, 4], [0.32, 0.08, 0.2, 2], [0.68, 0.07, 0.2, 3]]);
    at.forEach(([x, y, z, c], i) => { s.glow(w * x, h * y, m * z * 0.5, sets[c][0], "33"); s.put(M.burst(sets[c], 26), w * x, h * y, m * z, { anim: "twinkle", delay: i * 0.7 }); });
    s.put(M.palace("#12082B", "#FFC861", "#1B0D3D", 6), w / 2, h - s.by(w * 0.26, w * 0.075, w * 0.16), s.by(w * 1.3, w * 0.62, w * 0.9));
    s.fill(hills(s, h * 0.985, m * 0.02, 8, 5), "#0D0622");
    return s.done([0.09, 0.19, 0.09, 0.34], [0.26, 0.1, 0.26, 0.34], [0.2, 0.12, 0.2, 0.3]);
  },

  disco: (s) => {
    const { w, h, m } = s;
    s.grad(rect(0, 0, w, h), { to: [0, 0, w, h], stops: [[0, "#3D0C6B"], [0.5, "#A3197C"], [1, "#FF5E62"]] });
    const bx = w * s.by(0.5, 0.17, 0.5), by = h * s.by(0.13, 0.33, 0.14);
    range(16).forEach((i) => { const a = (PI * 2 * i) / 16 + 0.1; s.fill(poly([bx, by], polar(bx, by, h * 1.6, a - 0.06), polar(bx, by, h * 1.6, a + 0.06)), i % 2 ? "#FFD166" : "#FFFFFF", 0.09); });
    const fy = h * s.by(0.84, 0.8, 0.84);
    const vx = w / 2;
    const cols = 14, rows = 5;
    for (let r = 0; r < rows; r++) for (let c = -cols; c < cols; c++) {
      if ((r + c) % 2) continue;
      const y0 = fy + (h - fy) * (r / rows) ** 1.7, y1 = fy + (h - fy) * ((r + 1) / rows) ** 1.7;
      const k = (y: number) => 0.4 + ((y - fy) / (h - fy)) * 1.9;
      const u = w / 9;
      s.fill(poly([vx + c * u * k(y0), y0], [vx + (c + 1) * u * k(y0), y0], [vx + (c + 1) * u * k(y1), y1], [vx + c * u * k(y1), y1]), (r + Math.abs(c)) % 3 ? "#FFD166" : "#37E2D5", 0.6);
    }
    const ball = M.discoBall(["#F7E9FF", "#D9B8F5", "#A78BDA", "#FFB8E0", "#FFFFFF", "#8D6BC9"], "#F7E9FF");
    s.glow(bx, by, m * 0.36, "#FFFFFF", "55");
    s.put(ball, bx, by - m * s.by(0.03, 0, 0.02), m * s.by(0.4, 0.56, 0.3), { anim: "swing" });
    if (s.wide) s.put(ball, w * 0.9, h * 0.13, m * 0.24, { anim: "swing", delay: 1 });
    for (const [x, y, z] of [[0.1, 0.28, 0.06], [0.9, 0.24, 0.08], [0.93, 0.66, 0.05], [0.06, 0.7, 0.07], [0.8, 0.06, 0.05]]) s.put(M.sparkle("#FFFFFF"), w * x, h * y, m * z, { anim: "twinkle", delay: x * 4 });
    return s.done([0.08, 0.3, 0.08, 0.18], [0.35, 0.12, 0.08, 0.22], [0.1, 0.32, 0.1, 0.18]);
  },

  filmposter: (s) => {
    const { w, h, m } = s;
    s.flat("#F9B233");
    const cx = w / 2, cy = h * s.by(0.84, 1.0, 0.92);
    range(18).forEach((i) => { const a = (PI * 2 * i) / 18; s.fill(poly([cx, cy], polar(cx, cy, h * 1.8, a - 0.09), polar(cx, cy, h * 1.8, a + 0.09)), "#F2762E"); });
    s.fill(circle(cx, cy, m * s.by(0.47, 0.52, 0.46)), "#D7263D"); s.stroke(circle(cx, cy, m * s.by(0.5, 0.56, 0.5)), "#FFF3D6", m * 0.01);
    const pal = M.palace("#7A1130", "#F9B233", "#981A3C", 2);
    s.put(pal, cx, cy - m * s.by(0.07, 0.2, 0.1), m * s.by(0.92, 0.85, 0.8));
    s.fill(rect(0, h * s.by(0.885, 0.88, 0.9), w, h), "#1C6E72");
    const rose = M.rose(["#B3123F", "#D7263D", "#F0466B", "#F98BA4"]), y = M.pompom(["#FFC21C", "#FFD54A", "#F2762E"]);
    const by = h * s.by(0.9, 0.89, 0.91);
    range(s.by(5, 11, 7)).forEach((i) => { const x = (w * (i + 0.5)) / s.by(5, 11, 7); s.fill(petal(x, by, -PI / 2 - 0.9, 0, m * 0.15, 0.3) + petal(x, by, -PI / 2 + 0.9, 0, m * 0.15, 0.3), "#0F4C4F"); s.put(i % 2 ? y : rose, x, by, m * (i % 2 ? 0.17 : 0.22)); });
    for (const x of [0.035, 0.965]) s.fill(range(Math.floor(h / (m * 0.07))).map((i) => circle(w * x, i * m * 0.07, m * 0.012)).join(""), "#D7263D");
    return s.done([0.1, 0.06, 0.1, 0.42], [0.2, 0.06, 0.2, 0.46], [0.14, 0.05, 0.14, 0.46]);
  },

  vinyl: (s) => {
    const { w, h, m } = s;
    s.flat("#F4E3C1");
    const cols = ["#E4572E", "#F3A712", "#2E7F7A", "#1F3A47"];
    const cx = w * s.by(0.98, 0.82, 0.96), cy = h * s.by(0.87, 0.56, 0.86), R = m * s.by(0.48, 0.36, 0.3), t = m * 0.045;
    // Stripes come in from the edge and bend round the record.
    cols.forEach((c, i) => { const r = R + t * (3.7 - i); s.stroke(s.wide ? `M${pt(cx - r, -20)}V${n(cy)}A${n(r)} ${n(r)} 0 0 0 ${pt(cx, cy + r)}H${n(w + 20)}` : `M-20 ${n(cy - r)}H${n(w + 20)}`, c, t, 1, false); });
    s.put(M.vinyl("#E4572E", "#F4E3C1"), cx, cy, R * 2, { anim: "spin" });
    if (!s.tall) s.text(`${s.info.g[0] ?? ""}${s.info.b[0] ?? ""}`, w * s.by(0, 0.06, 0.08), h * s.by(0, 0.93, 0.94), m * 0.07, `"Righteous", sans-serif`, "#1F3A47", { anchor: "start" });
    return s.done([0.09, 0.07, 0.09, 0.5], [0.06, 0.1, 0.55, 0.16], [0.08, 0.05, 0.08, 0.62]);
  },

  boardingpass: (s) => {
    const { w, h, m } = s;
    s.sky([0, "#8FD0EE"], [0.6, "#D5F0F8"], [1, "#FFF1D9"]);
    const c = M.cloud("#FFFFFF", 0.95);
    for (const [x, y, z, d] of [[0.1, 0.09, 0.5, 0], [0.88, 0.04, 0.38, 3], [0.95, 0.94, 0.62, 1], [0.12, 0.965, 0.55, 5], [0.55, 1.0, 0.6, 2]]) s.put(c, w * x, h * y, m * z, { anim: "drift", delay: d });
    const [x, y] = [w * s.by(0.07, 0.18, 0.1), h * s.by(0.13, 0.13, 0.13)];
    const [pw, ph] = [w - 2 * x, h - 2 * y];
    const q = m * 0.026, cut = s.wide ? 0.74 : 0.8;
    const notch = s.wide ? [[x + pw * cut, y], [x + pw * cut, y + ph]] : [[x, y + ph * cut], [x + pw, y + ph * cut]];
    s.fill(rrect(x + m * 0.012, y + m * 0.016, pw, ph, m * 0.035), "#2C6E8A", 0.18);
    s.fill(rrect(x, y, pw, ph, m * 0.035), "#FFFFFF");
    s.fill(`M${pt(x, y + m * 0.1)}V${n(y + m * 0.035)}a${n(m * 0.035)} ${n(m * 0.035)} 0 0 1 ${n(m * 0.035)} ${n(-m * 0.035)}H${n(x + pw - m * 0.035)}a${n(m * 0.035)} ${n(m * 0.035)} 0 0 1 ${n(m * 0.035)} ${n(m * 0.035)}V${n(y + m * 0.1)}Z`, "#E4572E");
    s.put(M.plane("#FFFFFF"), x + m * 0.09, y + m * 0.05, m * 0.075);
    s.text(`${s.info.day} ${s.info.month} ${s.info.year}`, x + pw - m * 0.05, y + m * 0.064, m * 0.036, `"Bricolage Grotesque", "Mukta", sans-serif`, "#FFFFFF", { anchor: "end" });
    notch.forEach(([a, b]) => s.fill(circle(a, b, q), s.wide ? (b < h / 2 ? "#A9DBF1" : "#E6F1EC") : "#C5E9F5"));
    s.add({ d: s.wide ? line([x + pw * cut, y + q * 1.6], [x + pw * cut, y + ph - q * 1.6]) : line([x + q * 1.6, y + ph * cut], [x + pw - q * 1.6, y + ph * cut]), stroke: "#9FB9C4", width: m * 0.004, dash: [m * 0.014, m * 0.012] });
    const r = seeded(77);
    const bar = (bx: number, by: number, len: number, wide: number, down: boolean) => { let d = ""; for (let p = 0; p < len;) { const t = m * (0.003 + r() * 0.008); d += down ? rect(bx, by + p, wide, t) : rect(bx + p, by, t, wide); p += t + m * (0.003 + r() * 0.006); } s.fill(d, "#15394A"); };
    const code = (v: string) => Array.from(v).slice(0, 3).join("").toUpperCase();
    const f = `"Bricolage Grotesque", "Mukta", sans-serif`;
    if (s.wide) {
      const px = x + pw * (cut + (1 - cut) / 2);
      s.text(code(s.info.g), px, y + ph * 0.32, m * 0.085, f, "#15394A"); s.put(M.plane("#E4572E"), px, y + ph * 0.41, m * 0.075, { rot: PI / 2, anim: "float" }); s.text(code(s.info.b), px, y + ph * 0.56, m * 0.085, f, "#15394A");
      bar(px - pw * (1 - cut) * 0.34, y + ph * 0.7, pw * (1 - cut) * 0.68, ph * 0.17, false);
    } else {
      const py = y + ph * (cut + (1 - cut) / 2);
      s.text(code(s.info.g), x + pw * 0.2, py - ph * 0.005, m * 0.095, f, "#15394A"); s.put(M.plane("#E4572E"), w / 2, py - ph * 0.02, m * 0.1, { anim: "float" }); s.text(code(s.info.b), x + pw * 0.8, py - ph * 0.005, m * 0.095, f, "#15394A");
      bar(x + pw * 0.12, py + ph * 0.025, pw * 0.76, ph * 0.045, false);
    }
    return s.done([0.13, 0.21, 0.13, 0.29], [0.21, 0.26, 0.37, 0.16], [0.15, 0.25, 0.15, 0.3]);
  },

  mountains: (s) => {
    const { w, h, m } = s;
    s.sky([0, "#F9D9C6"], [0.45, "#F7C3B2"], [0.7, "#E9A7A2"], [1, "#C98B98"]);
    s.fill(circle(w * s.by(0.72, 0.76), h * s.by(0.54, 0.5), m * s.by(0.17, 0.17)), "#FFF3E2");
    ["#C99AAA", "#9E7F9B", "#6F6A8C", "#465476", "#263C58"].forEach((c, i) => {
      const y = h * s.by(0.64 + i * 0.07, 0.62 + i * 0.075);
      s.fill(ridge(s, y, h * (0.13 - i * 0.016), s.by(6, 10) + i * 2, i * 7 + 3), c);
      s.grad(rect(0, y - h * 0.01, w, h * 0.09), { to: [0, y - h * 0.01, 0, y + h * 0.08], stops: [[0, "#FFFFFF00"], [1, "#FFE6DC55"]] });
    });
    const p = M.pine("#14263B"), q = M.pine("#1D3450");
    const r = seeded(41);
    range(s.by(13, 26, 15)).forEach((i) => { const z = m * (0.07 + r() * 0.06); s.put(q, (w * (i + r())) / s.by(13, 26, 15), h * 0.97 - z * 0.9, z); });
    range(s.by(9, 18, 11)).forEach((i) => { const x = (i + r() * 0.6) / s.by(9, 18, 11); const z = m * (0.1 + Math.abs(x - 0.5) * 0.24); s.put(p, w * x, h * 1.03 - z * 0.9, z); });
    for (const [x, y, z] of [[0.22, 0.47, 0.07], [0.3, 0.45, 0.05], [0.16, 0.44, 0.04]]) s.put(M.bird("#6F6A8C"), w * x, h * y, m * z, { anim: "float" });
    return s.done([0.09, 0.08, 0.09, 0.42], [0.2, 0.08, 0.2, 0.44], [0.12, 0.07, 0.12, 0.42]);
  },

  desert: (s) => {
    const { w, h, m } = s;
    s.sky([0, "#1E1B4B"], [0.4, "#5B2A6E"], [0.65, "#D65A5A"], [0.82, "#F6A25C"]);
    stars(s, 90, "#FFEFD2", h * 0.5, 15);
    s.put(crescent("#FFE7B3"), w * s.by(0.83, 0.86), h * s.by(0.09, 0.16), m * s.by(0.24, 0.24), { anim: "float" });
    const y = h * s.by(0.7, 0.68);
    s.fill(hills(s, y, h * 0.05, 3, 4), "#C65D45");
    s.fill(hills(s, y + h * 0.07, h * 0.05, 2.5, 9), "#A3432F");
    const tent = (x: number, by: number, z: number) => {
      s.glow(x, by - z * 0.2, z * 1.2, "#FFC861", "77");
      s.fill(`M${pt(x, by - z * 1.15)}C${pt(x + z * 0.16, by - z * 0.8)} ${pt(x + z * 0.5, by - z * 0.65)} ${pt(x + z * 0.72, by - z * 0.58)}L${pt(x + z * 0.62, by)}H${n(x - z * 0.62)}L${pt(x - z * 0.72, by - z * 0.58)}C${pt(x - z * 0.5, by - z * 0.65)} ${pt(x - z * 0.16, by - z * 0.8)} ${pt(x, by - z * 1.15)}Z`, "#FFF1D6");
      for (const k of [-0.42, 0, 0.42]) s.fill(`M${pt(x + k * z * 0.12, by - z * 1.08)}L${pt(x + k * z - z * 0.09, by - z * 0.62)}H${n(x + k * z + z * 0.09)}Z`, "#C2185B");
      s.fill(range(9).map((i) => `M${pt(x - z * 0.72 + i * z * 0.16, by - z * 0.59)}h${n(z * 0.16)}l${n(-z * 0.08)} ${n(z * 0.13)}Z`).join(""), "#C2185B");
      s.fill(`M${pt(x, by - z * 0.46)}Q${pt(x + z * 0.05, by - z * 0.1)} ${pt(x + z * 0.24, by)}H${n(x - z * 0.24)}Q${pt(x - z * 0.05, by - z * 0.1)} ${pt(x, by - z * 0.46)}Z`, "#FFB545");
      s.fill(poly([x, by - z * 1.36], [x + z * 0.2, by - z * 1.29], [x, by - z * 1.22]), "#FFC861"); s.stroke(line([x, by - z * 1.36], [x, by - z * 1.1]), "#FFF1D6", m * 0.004);
    };
    tent(w * s.by(0.79, 0.78), y + h * 0.045, m * 0.16); tent(w * s.by(0.24, 0.24), y + h * 0.07, m * s.by(0.24, 0.21, 0.2)); tent(w * s.by(0.54, 0.6), y + h * 0.105, m * s.by(0.2, 0.2));
    s.fill(hills(s, y + h * 0.15, h * 0.04, 2.2, 14), "#7C2A2A"); s.fill(hills(s, y + h * 0.24, h * 0.03, 3, 18), "#541C28");
    s.moving("twinkle", range(22).map((i): Shape => ({ d: circle((w * (i + 0.5)) / 22, y + h * 0.165 + Math.sin(i) * h * 0.008, m * 0.006), fill: "#FFD98A" })));
    return s.done([0.08, 0.08, 0.08, 0.44], [0.22, 0.07, 0.22, 0.52], [0.12, 0.05, 0.12, 0.54]);
  },

  kites: (s) => {
    const { w, h, m } = s;
    s.sky([0, "#2A9DD6"], [0.6, "#8FD6F2"], [1, "#FFF2C7"]);
    for (const [x, y, z] of [[0.14, 0.5, 0.4], [0.9, 0.4, 0.44], [0.6, 0.88, 0.5]]) s.put(M.cloud("#FFFFFF", 0.75), w * x, h * y, m * z, { anim: "drift", delay: x * 5 });
    const sets = [["#E63946", "#FFFFFF", "#F4B400"], ["#F4B400", "#E4572E", "#FFFFFF"], ["#7B2CBF", "#F72585", "#FFE066"], ["#0B8457", "#E0F26B", "#FFFFFF"], ["#FF6B35", "#1D3557", "#F4B400"], ["#F72585", "#FFD166", "#3A0CA3"]];
    const at = s.by<number[][]>([[0.15, 0.13, 0.27, -0.35, 0], [0.8, 0.08, 0.2, 0.3, 1], [0.91, 0.27, 0.15, 0.45, 3], [0.07, 0.36, 0.13, -0.3, 4], [0.86, 0.75, 0.25, 0.35, 2], [0.2, 0.79, 0.2, -0.25, 5]], [[0.09, 0.27, 0.27, -0.35, 0], [0.24, 0.13, 0.17, -0.2, 3], [0.9, 0.2, 0.28, 0.35, 1], [0.76, 0.1, 0.14, 0.25, 5], [0.93, 0.66, 0.2, 0.4, 2], [0.14, 0.76, 0.2, -0.3, 4]]);
    at.forEach(([x, y], i) => { s.stroke(`M${pt(w * x, h * y)}Q${pt(w * (0.5 + (x - 0.5) * 0.7), h * (y + 0.5))} ${pt(w * (0.3 + i * 0.08), h * 1.02)}`, "#FFFFFF", m * 0.0016, 0.6); });
    at.forEach(([x, y, z, rot, c], i) => s.put(M.kite(sets[c], sets[c][2]), w * x, h * y + m * z * 0.6, m * z, { rot, anim: "sway", delay: i * 0.8 }));
    const roof = h * s.by(0.93, 0.92);
    s.fill(range(8).map((i) => rect((w * i) / 8, roof + ((i * 37) % 5) * h * 0.008, w / 8 + 1, h)).join(""), "#B5543A");
    s.fill(range(8).map((i) => rrect((w * (i + 0.35)) / 8, roof + h * 0.05, w * 0.035, h * 0.03, 4)).join(""), "#FFD98A");
    return s.done([0.1, 0.2, 0.1, 0.24], [0.27, 0.12, 0.27, 0.14], [0.22, 0.14, 0.22, 0.16]);
  },

  monsoon: (s) => {
    const { w, h, m } = s;
    s.sky([0, "#3E5C6B"], [0.5, "#6E94A0"], [1, "#A9C6C4"]);
    for (const [x, y, z, c, d] of [[0.2, 0.03, 0.8, "#2F4957", 0], [0.8, 0.02, 0.9, "#38545F", 3], [0.5, -0.01, 1, "#4A6A77", 1]] as const) s.put(M.cloud(c), w * x, h * y, s.by(m * z, w * z * 0.42), { anim: "drift", delay: d });
    const r = seeded(33);
    const rain = range(70).map((): Shape => { const x = r() * w * 1.1, y = r() * h; const l = m * (0.03 + r() * 0.05); return { d: line([x, y], [x - l * 0.25, y + l]), stroke: "#E4F1F0", width: m * 0.0026, opacity: 0.25 + r() * 0.4, round: true }; });
    s.moving("float", rain.slice(0, 35)); s.moving("float", rain.slice(35), 1.5);
    const g = h * s.by(0.9, 0.88);
    s.fill(rect(0, g, w, h - g), "#35525E");
    s.moving("float", range(12).map((i): Shape => ({ d: ellipse(w * ((i * 0.29) % 1), g + (h - g) * (0.2 + ((i * 0.37) % 0.7)), m * (0.03 + (i % 3) * 0.02), m * 0.007), stroke: "#A9C6C4", width: m * 0.0025, opacity: 0.8 })));
    const y = M.umbrella(["#FFC93C", "#FFB000", "#FFC93C", "#FFB000"], "#4A2A1A"), p = M.umbrella(["#F0466B", "#D92B57", "#F0466B", "#D92B57"], "#4A2A1A");
    const z = m * s.by(0.46, 0.44, 0.36);
    s.put(p, w * s.by(0.68, s.wide ? 0.83 : 0.68), g - z * 0.42, z * 0.92, { rot: 0.16, anim: "sway" }); s.put(y, w * s.by(0.33, s.wide ? 0.15 : 0.33), g - z * 0.44, z, { rot: -0.14, flip: true, anim: "sway", delay: 1 });
    const leaf = M.monstera("#1F6F5C", "#7FB79B");
    s.put(leaf, 0, h * 0.99, m * 0.4, { rot: 0.6 }); s.put(leaf, w, h * 0.99, m * 0.42, { rot: -0.6, flip: true });
    return s.done([0.09, 0.14, 0.09, 0.4], [0.27, 0.14, 0.27, 0.16], [0.14, 0.14, 0.14, 0.42]);
  },

  sageline: (s) => {
    const { w, h, m } = s;
    s.flat("#8FA28B");
    const b = M.lineBranch("#F6F1E4", 2.2);
    s.fill(circle(w * s.by(0.92, 0.8, 0.86), h * s.by(0.2, 0.42, 0.3), m * s.by(0.42, 0.46, 0.36)), "#A9B9A4");
    s.put(b, w * s.by(0.86, 0.74, 0.86), h * s.by(0.24, 0.5, 0.42), m * s.by(0.52, 0.42, 0.36), { rot: s.by(0.35, 0.22), anim: "sway" });
    s.put(b, w * s.by(1.0, 0.9, 1), h * s.by(0.4, 0.66, 0.7), m * s.by(0.42, 0.36, 0.3), { rot: s.by(-0.2, 0.5), anim: "sway", delay: 2 });
    if (s.wide) s.put(b, w * 0.6, h * 0.86, m * 0.26, { rot: -0.7, anim: "sway", delay: 1 });
    s.stroke(rect(m * 0.05, m * 0.05, w - m * 0.1, h - m * 0.1), "#F6F1E4", m * 0.0022, 0.8, false);
    return s.done([0.11, 0.4, 0.11, 0.09], [0.08, 0.1, 0.42, 0.12], [0.11, 0.1, 0.3, 0.1]);
  },

  eucalyptus: (s) => {
    const { w, h, m } = s;
    s.flat("#FFFFFF");
    const washes = [["#A8C3B0", "#8FB09B"], ["#C4D6C4", "#AFC7B4"], ["#7E9F8C", "#6D9180"]];
    s.grad(rect(0, 0, w, h), { at: [w / 2, h / 2, Math.max(w, h) * 0.7], stops: [[0, "#FFFFFF"], [0.6, "#FBFCF9"], [1, "#EAF1E9"]] });
    const euc = washes.map((c) => M.sprig(c, "round", "#8A9A86", 0.72)), long = washes.map((c) => M.sprig(c, "long", "#8A9A86", 0.66));
    const r = seeded(29);
    const hang = (k: number, base: number, dir: 1 | -1) => range(k).forEach((i) => {
      const t = (i + 0.5) / k, edge = Math.abs(t - 0.5) * 2;
      const z = m * (0.12 + edge * 0.07 + r() * 0.03) * s.by(1, 0.62, 0.62);
      s.put((i % 2 ? euc : long)[i % 3], w * t, base + dir * z * (0.75 + edge * 0.9), z, { rot: (dir > 0 ? PI : 0) + (t - 0.5) * (dir > 0 ? 0.9 : -0.9) + (r() - 0.5) * 0.5, anim: "sway", delay: i % 4 });
    });
    const k = s.by(9, 25, 15);
    hang(k, 0, 1); hang(k, h, -1);
    const f = M.blossom(["#FFFDF8", "#F6EFE4", "#D9B36A"]);
    for (const [x, y, z] of [[0.08, 0.05, 0.17], [0.24, 0.02, 0.12], [0.93, 0.06, 0.15], [0.9, 0.96, 0.19], [0.72, 0.985, 0.13], [0.06, 0.95, 0.14]]) s.put(f, w * x, h * y, m * z * s.by(1, 1.1), { rot: x * 5 });
    s.stroke(rect(w * s.by(0.09, 0.2, 0.12), h * s.by(0.15, 0.17, 0.17), w * s.by(0.82, 0.6, 0.76), h * s.by(0.7, 0.66, 0.66)), "#C9A45C", m * 0.0024, 0.9, false);
    return s.done([0.14, 0.19, 0.14, 0.19], [0.25, 0.2, 0.25, 0.2], [0.17, 0.2, 0.17, 0.2]);
  },

  bohoarch: (s) => {
    const { w, h, m } = s;
    s.flat("#F6E7D8");
    s.fill(circle(w * s.by(0.78, 0.82), h * s.by(0.12, 0.2), m * s.by(0.11, 0.12)), "#E8A15B");
    const cx = w * s.by(0.5, 0.5), base = h * 1.0, R = m * s.by(0.5, 0.4, 0.36);
    ["#C9714E", "#F6E7D8", "#DDA07A", "#F6E7D8", "#8C4A35", "#F6E7D8", "#E8BC94"].forEach((c, i) => { const r = R * (1 - i * 0.115); s.fill(`M${pt(cx - r, base)}V${n(base - r * 0.35)}A${n(r)} ${n(r)} 0 0 1 ${pt(cx + r, base - r * 0.35)}V${n(base)}Z`, c); });
    s.fill(hills(s, h * 0.965, m * 0.02, 3, 3), "#B8603F");
    const p = M.pampas(["#E9CFAE", "#D9B58C", "#F3E2CB"], "#A97C50");
    for (const [x, z, rot, d] of [[0.03, 0.34, -0.16, 0], [0.15, 0.27, 0.1, 1], [0.97, 0.36, 0.18, 2], [0.86, 0.26, -0.06, 0.5], [-0.04, 0.26, -0.4, 1.5]]) s.put(p, w * s.by(x, 0.5 + (x - 0.5) * 1.04, x), h - m * z * s.by(1, 0.75, 0.75) * 1.45, m * z * s.by(1, 0.75, 0.75), { rot, anim: "sway", delay: d });
    for (const [x, y, z] of [[0.12, 0.05, 0.05], [0.24, 0.035, 0.035], [0.9, 0.29, 0.04]]) s.put(M.bird("#8C4A35"), w * x, h * (y + 0.04), m * z * 1.6, { anim: "float" });
    return s.done([0.1, 0.08, 0.1, 0.36], [0.24, 0.07, 0.24, 0.52], [0.16, 0.05, 0.16, 0.5]);
  },

  papercut: (s) => {
    const { w, h, m } = s;
    s.flat("#FFF9EF");
    // Cut-paper fronds: one stem with rounded fingers.
    const frond = (x: number, y: number, z: number, a: number, c: string, anim = true) => {
      const shapes: Shape[] = [];
      const at = (f: number, q: number) => [x + Math.cos(a) * f - Math.sin(a) * q, y + Math.sin(a) * f + Math.cos(a) * q] as const;
      shapes.push({ d: `M${pt(...at(0, 0))}Q${pt(...at(z * 0.5, z * 0.08))} ${pt(...at(z, 0))}`, stroke: c, width: z * 0.11, round: true });
      for (let i = 0; i < 6; i++) for (const k of [-1, 1]) { const f = z * (0.14 + i * 0.145); const l = z * (0.36 - Math.abs(i - 2) * 0.045); shapes.push({ d: `M${pt(...at(f, 0))}Q${pt(...at(f + l * 0.25, k * l * 0.75))} ${pt(...at(f + l * 0.85, k * l))}`, stroke: c, width: z * 0.095, round: true }); }
      if (anim) s.moving("sway", shapes, z % 3); else s.add(...shapes);
    };
    const blob = (x: number, y: number, z: number, c: string, seed: number) => { const r = seeded(seed); const p = range(7).map((i) => polar(x, y, z * (0.75 + r() * 0.45), (PI * 2 * i) / 7)); let d = `M${pt((p[6][0] + p[0][0]) / 2, (p[6][1] + p[0][1]) / 2)}`; p.forEach((q, i) => { const e = p[(i + 1) % 7]; d += `Q${pt(...q)} ${pt((q[0] + e[0]) / 2, (q[1] + e[1]) / 2)}`; }); s.fill(d + "Z", c); };
    const [X, Y] = [w, h];
    blob(X * 0.02, Y * 0.06, m * 0.36, "#FFC93C", 3); blob(X * 1.0, Y * s.by(0.12, 0.2), m * 0.3, "#F78FB3", 9); blob(X * s.by(0.98, 0.94), Y * 0.98, m * 0.42, "#1D5FBF", 5); blob(X * 0.04, Y * s.by(0.93, 0.92), m * 0.34, "#E4432D", 7); blob(X * 0.5, Y * s.by(1.02, 1.1), m * 0.28, "#8ED1B2", 4);
    frond(X * 0.02, Y * s.by(0.16, 0.3), m * 0.34, -0.9, "#1D5FBF"); frond(X * 0.98, Y * s.by(0.2, 0.36), m * 0.32, -2.2, "#E4432D"); frond(X * 0.96, Y * 0.99, m * 0.36, -2.1, "#FFF9EF"); frond(X * 0.05, Y * 0.985, m * 0.32, -1.0, "#FFC93C"); frond(X * 0.5, Y * s.by(1.0, 1.02), m * 0.2, -PI / 2, "#0F7B5F");
    s.put(M.sunrays("#1B1B1B", "#FFC93C", 12), X * s.by(0.52, 0.34), Y * s.by(0.06, 0.1), m * 0.13, { anim: "spin" });
    return s.done([0.1, 0.24, 0.1, 0.21], [0.23, 0.14, 0.23, 0.16], [0.18, 0.2, 0.18, 0.2]);
  },

  terrazzo: (s) => {
    const { w, h, m } = s;
    s.flat("#F7EDE6");
    const r = seeded(51);
    const cols = ["#E08E79", "#F0C27B", "#7FB7A6", "#4B6F87", "#F2B5A7", "#2F4858", "#FFFFFF"];
    const chips: Shape[] = [];
    const g = m * 0.075;
    for (let y = 0; y < h + g; y += g) for (let x = 0; x < w + g; x += g) {
      const [cx, cy] = [x + r() * g * 0.6, y + r() * g * 0.6];
      const k = 4 + Math.floor(r() * 3), z = g * (0.12 + r() * 0.36), a0 = r() * 6;
      chips.push({ d: poly(...range(k).map((i) => polar(cx, cy, z * (0.65 + r() * 0.5), a0 + (PI * 2 * i) / k))), fill: cols[Math.floor(r() * cols.length)] });
    }
    s.add(...chips);
    const [x, y] = [w * s.by(0.1, 0.24, 0.14), h * s.by(0.1, 0.1, 0.11)];
    const arch = s.tall ? `M${pt(x, h - y)}V${n(y + (w / 2 - x))}A${n(w / 2 - x)} ${n(w / 2 - x)} 0 0 1 ${pt(w - x, y + (w / 2 - x))}V${n(h - y)}Z` : rrect(x, y, w - 2 * x, h - 2 * y, m * 0.06);
    s.fill(arch, "#FFFDFA"); s.stroke(arch, "#2F4858", m * 0.005);
    return s.done([0.17, 0.17, 0.17, 0.14], [0.3, 0.15, 0.3, 0.15], [0.2, 0.17, 0.2, 0.17]);
  },

  bauhaus: (s) => {
    const { w, h } = s;
    s.flat("#F3EDE0");
    const cols = ["#E03C31", "#F6B90A", "#1B4FA0", "#141414", "#F3EDE0"];
    const g = s.by(w / 5, h / 5, w / 6);
    const r = seeded(24);
    const tile = (x: number, y: number) => {
      const bg = cols[Math.floor(r() * 5)]; let fg = cols[Math.floor(r() * 5)]; if (fg === bg) fg = cols[(cols.indexOf(bg) + 2) % 5];
      s.fill(rect(x, y, g + 0.5, g + 0.5), bg);
      const k = Math.floor(r() * 6);
      if (k === 0) s.fill(circle(x + g / 2, y + g / 2, g * 0.38), fg);
      if (k === 1) s.fill(`M${pt(x, y)}H${n(x + g)}A${n(g)} ${n(g)} 0 0 1 ${pt(x, y + g)}Z`, fg);
      if (k === 2) s.fill(`M${pt(x + g, y + g)}H${n(x)}A${n(g)} ${n(g)} 0 0 1 ${pt(x + g, y)}Z`, fg);
      if (k === 3) s.fill(poly([x, y + g], [x + g, y + g], [x + g, y]), fg);
      if (k === 4) { s.fill(`M${pt(x, y + g / 2)}A${n(g / 2)} ${n(g / 2)} 0 0 1 ${pt(x + g, y + g / 2)}Z`, fg); s.fill(`M${pt(x, y + g)}A${n(g / 2)} ${n(g / 2)} 0 0 1 ${pt(x + g, y + g)}Z`, fg); }
      if (k === 5) { s.fill(circle(x + g / 2, y + g / 2, g * 0.46), fg); s.fill(circle(x + g / 2, y + g / 2, g * 0.24), bg); }
    };
    if (s.wide) for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) tile(w - g * (4 - i), j * g);
    else { const rows = s.tall ? 2 : 1; for (let j = 0; j < rows; j++) for (let i = 0; i < 6; i++) { tile(i * g, h - g * (rows - j)); } for (let i = 0; i < 6; i++) tile(i * g, 0); }
    return s.done([0.08, 0.15, 0.08, 0.23], [0.05, 0.08, 0.54, 0.1], [0.08, 0.2, 0.08, 0.2]);
  },

  bigtype: (s) => {
    const { w, h, m, info } = s;
    s.flat("#FF4B2B");
    const f = `"Anton", "Mukta", sans-serif`;
    const [a, b] = [Array.from(info.g)[0] ?? "", Array.from(info.b)[0] ?? ""];
    const z = s.by(w * 1.25, h * 1.15, h * 0.85);
    s.text(a.toUpperCase(), w * s.by(0.2, 0.72, 0.3), h * s.by(0.36, 0.86, 0.62), z, f, "#FF6A4D");
    s.text(b.toUpperCase(), w * s.by(0.78, 0.93, 0.8), h * s.by(1.02, 1.1, 1.08), z, f, "#E63A1C");
    s.fill(rect(m * 0.06, m * 0.06, m * 0.1, m * 0.018) + circle(w - m * 0.09, m * 0.09, m * 0.03), "#FFF6E9");
    return s.done([0.07, 0.12, 0.07, 0.09], [0.05, 0.12, 0.32, 0.09], [0.07, 0.12, 0.07, 0.08]);
  },

  magazine: (s) => {
    const { w, h, m, info } = s;
    if (!info.cover) {
    s.grad(rect(0, 0, w, h), { to: [0, 0, w, h], stops: [[0, "#D8C7B8"], [1, "#A98F7E"]] });
    s.fill(circle(w * s.by(0.6, 0.72), h * s.by(0.42, 0.55), m * s.by(0.42, 0.44)), "#C2452D", 0.92);
    s.put(M.lineBranch("#F7EFE6", 3), w * s.by(0.62, 0.72), h * s.by(0.47, 0.56), m * s.by(0.4, 0.36), { rot: 0.3, anim: "sway", o: 0.55 });
    }
    mast(s, "#FFFFFF");
    s.text(`${info.month} ${info.year}`, w * 0.94, h * s.by(0.222, 0.405, 0.335), m * 0.034, `"Tenor Sans", "Mukta", sans-serif`, "#FFFFFF", { anchor: "end" });
    return s.done([0.07, 0.42, 0.07, 0.07], [0.05, 0.42, 0.45, 0.07], [0.07, 0.42, 0.3, 0.07]);
  },

  newspaper: (s) => {
    const { w, h, m, info } = s;
    const ink = "#1D1A16";
    s.flat("#F3ECDC");
    const r = seeded(63);
    s.add(...range(90).map((): Shape => ({ d: circle(r() * w, r() * h, m * (0.002 + r() * 0.004)), fill: "#D9CBAE", opacity: 0.5 })));
    const x = m * 0.055, top = h * s.by(0.045, 0.06, 0.05), z = Math.min(m * s.by(0.125, 0.12, 0.11), ((w - 2 * x) / Math.max(8, info.headline.length)) * 1.9);
    s.fill(rect(x, top, w - 2 * x, m * 0.008) + rect(x, top + m * 0.012, w - 2 * x, m * 0.002), ink);
    s.text(info.headline, w / 2, top + m * 0.03 + z * 0.85, z, `"UnifrakturCook", "Yatra One", serif`, ink);
    const y2 = top + m * 0.05 + z * 1.12;
    s.fill(rect(x, y2, w - 2 * x, m * 0.002) + rect(x, y2 + m * 0.05, w - 2 * x, m * 0.002), ink);
    s.text(info.city, x, y2 + m * 0.036, m * 0.028, `"EB Garamond", "Mukta", serif`, ink, { anchor: "start" });
    s.text(`${info.day} ${info.month} ${info.year}`, w - x, y2 + m * 0.036, m * 0.028, `"EB Garamond", "Mukta", serif`, ink, { anchor: "end" });
    // Columns of set type, drawn as grey lines.
    const col = (cx: number, cy: number, cw: number, rows: number) => { let d = ""; for (let i = 0; i < rows; i++) d += rect(cx, cy + i * m * 0.018, cw * (i % 7 === 6 ? 0.55 : 0.94 + r() * 0.06), m * 0.0055); s.fill(d, ink, 0.32); };
    if (s.wide) {
      const cw = w * 0.17;
      for (const cx of [x, w - x - cw]) { col(cx, y2 + m * 0.42, cw, 24); s.stroke(line([cx < w / 2 ? cx + cw + m * 0.03 : cx - m * 0.03, y2 + m * 0.08], [cx < w / 2 ? cx + cw + m * 0.03 : cx - m * 0.03, h * 0.94]), ink, m * 0.0016, 0.6, false); s.fill(rect(cx, y2 + m * 0.09, cw, m * 0.29), "#D9CBAE"); }
      s.put(M.rose(["#8C857A", "#6E675D", "#4A443C", "#1D1A16"]), x + cw / 2, y2 + m * 0.235, m * 0.25); s.put(M.palace("#4A443C", "#F3ECDC", "#6E675D", 3), w - x - cw / 2, y2 + m * 0.3, cw * 0.96);
    } else {
      const y = h * s.by(0.845, 0, 0.86), cw = (w - 2 * x) / 3;
      s.fill(rect(x, y - m * 0.03, w - 2 * x, m * 0.003), ink);
      range(3).forEach((i) => { col(x + i * cw + (i ? m * 0.012 : 0), y, cw - m * 0.024, s.by(12, 0, 6)); if (i) s.stroke(line([x + i * cw, y], [x + i * cw, h * 0.96]), ink, m * 0.0015, 0.5, false); });
    }
    return s.done([0.09, 0.25, 0.09, 0.19], [0.27, 0.32, 0.27, 0.07], [0.12, 0.28, 0.12, 0.18]);
  },

  marquee: (s) => {
    const { w, h, m } = s;
    s.flat("#2A0610");
    const k = Math.round(w / (m * 0.09));
    range(k).forEach((i) => s.grad(rect((w * i) / k, 0, w / k + 1, h), { to: [(w * i) / k, 0, (w * (i + 1)) / k, 0], stops: [[0, "#4A0716"], [0.45, "#B3203E"], [1, "#4A0716"]] }));
    s.grad(rect(0, h * 0.85, w, h * 0.15), { to: [0, h * 0.85, 0, h], stops: [[0, "#1A040A00"], [1, "#1A040AEE"]] });
    const [x, y] = [w * s.by(0.07, 0.19, 0.1), h * s.by(0.12, 0.14, 0.14)];
    const [pw, ph] = [w - 2 * x, h - 2 * y];
    // A stepped sign, wider at the shoulders, with bulbs all the way round.
    s.fill(rrect(x - m * 0.012, y - m * 0.012, pw + m * 0.024, ph + m * 0.024, m * 0.05), "#8A5A1E");
    s.fill(rrect(x, y, pw, ph, m * 0.042), "#E5A93B"); s.fill(rrect(x + m * 0.05, y + m * 0.05, pw - m * 0.1, ph - m * 0.1, m * 0.02), "#FFF6DF"); s.stroke(rrect(x + m * 0.064, y + m * 0.064, pw - m * 0.128, ph - m * 0.128, m * 0.014), "#B3203E", m * 0.004);
    const bulbs: (readonly [number, number])[] = [];
    const nx = Math.round(pw / (m * 0.06)), ny = Math.round(ph / (m * 0.06));
    range(nx).forEach((i) => { const px = x + m * 0.025 + ((pw - m * 0.05) * i) / (nx - 1); bulbs.push([px, y + m * 0.025], [px, y + ph - m * 0.025]); });
    range(ny - 2).forEach((i) => { const py = y + m * 0.025 + ((ph - m * 0.05) * (i + 1)) / (ny - 1); bulbs.push([x + m * 0.025, py], [x + pw - m * 0.025, py]); });
    const lit = (o: number) => bulbs.filter((_, i) => (i >> 1) % 2 === o).flatMap(([a, b]): Shape[] => [{ d: circle(a, b, m * 0.026), g: { at: [a, b, m * 0.026], stops: [[0, "#FFF6CFDD"], [1, "#FFF6CF00"]] } }, { d: circle(a, b, m * 0.0125), fill: "#FFFBE6" }]);
    s.moving("twinkle", lit(0)); s.moving("twinkle", lit(1), 1.2);
    const star = (px: number, py: number, z: number) => s.fill(poly(...range(10).map((i) => polar(px, py, i % 2 ? z * 0.42 : z, -PI / 2 + (PI * i) / 5))), "#FFD56B");
    star(w / 2, y - m * 0.055, m * 0.05); star(w / 2 - m * 0.12, y - m * 0.045, m * 0.03); star(w / 2 + m * 0.12, y - m * 0.045, m * 0.03);
    return s.done([0.17, 0.18, 0.17, 0.18], [0.27, 0.24, 0.27, 0.24], [0.2, 0.23, 0.2, 0.23]);
  },

  neon: (s) => {
    const { w, h, m } = s;
    s.flat("#170B22");
    const [bw, bh] = [m * 0.115, m * 0.05];
    let d = ""; for (let r = 0; r * bh < h; r++) for (let i = -1; i * bw < w; i++) if ((r * 7 + i * 13) % 5) d += rrect(i * bw + (r % 2 ? bw / 2 : 0) + m * 0.003, r * bh + m * 0.003, bw - m * 0.006, bh - m * 0.006, m * 0.004);
    s.fill(d, "#221233");
    const tube = (p: string, c: string, anim = false, delay = 0) => { const g: Shape[] = [[0.05, 0.09], [0.03, 0.18], [0.016, 0.4]].map(([k, o]) => ({ d: p, stroke: c, width: m * k, opacity: o, round: true })); g.push({ d: p, stroke: c, width: m * 0.0075, round: true }, { d: p, stroke: "#FFFFFF", width: m * 0.003, opacity: 0.9, round: true }); if (anim) s.moving("twinkle", g, delay); else s.add(...g); };
    s.glow(w / 2, h * 0.5, Math.max(w, h) * 0.55, "#FF2E93", "3A"); s.glow(w * 0.1, h * 0.95, m * 0.7, "#22E3FF", "33");
    const cx = w / 2, cy = h * s.by(0.47, 0.5), z = s.by(w * 0.4, h * 0.42, h * 0.42);
    if (s.tall) { const A = (k: number) => `M${pt(cx - z * k, h * 0.9)}V${n(h * 0.1 + z * k)}A${n(z * k)} ${n(z * k)} 0 0 1 ${pt(cx + z * k, h * 0.1 + z * k)}V${n(h * 0.9)}`; tube(A(1.1), "#FF2E93"); tube(A(1), "#22E3FF"); }
    else { tube(rrect(w * s.by(0, 0.15, 0.08), h * 0.09, w * s.by(0, 0.7, 0.84), h * 0.82, m * 0.12), "#FF2E93"); tube(rrect(w * s.by(0, 0.15, 0.08) + m * 0.04, h * 0.09 + m * 0.04, w * s.by(0, 0.7, 0.84) - m * 0.08, h * 0.82 - m * 0.08, m * 0.09), "#22E3FF"); }
    tube(M.heartPath(w * s.by(0.12, 0.08, 0.1), h * s.by(0.07, 0.8, 0.88), m * 0.055), "#FF5C5C", true); tube(M.heartPath(w * s.by(0.88, 0.92, 0.9), h * s.by(0.06, 0.2, 0.12), m * 0.045), "#FFD23F", true, 1.4);
    if (s.tall) tube(`M${pt(cx - z * 0.7, cy + h * 0.4)}H${n(cx + z * 0.7)}`, "#FFD23F", true, 2);
    return s.done([0.17, 0.17, 0.17, 0.15], [0.25, 0.19, 0.25, 0.18], [0.17, 0.19, 0.17, 0.18]);
  },

  aurora: (s) => {
    const { w, h } = s;
    s.flat("#EADCF8");
    const R = Math.max(w, h);
    const spots: [number, number, number, string][] = [[0.05, 0.05, 0.62, "#FF9EC4"], [0.95, 0.1, 0.6, "#8EC5FF"], [0.1, 0.62, 0.6, "#FFC98B"], [0.92, 0.6, 0.62, "#B79CFF"], [0.5, 1, 0.6, "#7DE3D1"], [0.55, 0.38, 0.4, "#FFF3F8"]];
    spots.forEach(([x, y, r, c], i) => s.moving("drift", [{ d: circle(w * x, h * y, R * r), g: { at: [w * x, h * y, R * r], stops: [[0, c], [0.45, c + "AA"], [1, c + "00"]] } }], i * 2));
    return s.done([0.12, 0.14, 0.12, 0.14], [0.27, 0.12, 0.27, 0.12], [0.18, 0.13, 0.18, 0.13]);
  },

  marble: (s) => {
    const { w, h, m } = s;
    s.flat("#F7F5F2");
    const r = seeded(88);
    const vein = (c: string, wd: number, o: number) => { let [x, y] = [r() * w * 1.2 - w * 0.1, -m * 0.05]; let a = PI / 2 + (r() - 0.5) * 1.4; let d = `M${pt(x, y)}`; while (y < h * 1.05 && x > -w * 0.3 && x < w * 1.3) { a += (r() - 0.5) * 0.9; a = Math.max(0.35, Math.min(PI - 0.35, a)); const l = m * (0.05 + r() * 0.09); const [qx, qy] = polar(x, y, l * 0.55, a + (r() - 0.5)); [x, y] = polar(x, y, l, a); d += `Q${pt(qx, qy)} ${pt(x, y)}`; } s.add({ d, stroke: c, width: wd, opacity: o, round: true }); };
    range(5).forEach(() => vein("#BDB9B8", m * 0.05, 0.13)); range(9).forEach(() => vein("#9C9A9E", m * 0.011, 0.22)); range(12).forEach(() => vein("#7F7E86", m * 0.0024, 0.45)); range(4).forEach(() => vein("#C79A3E", m * 0.006, 0.95)); range(5).forEach(() => vein("#E3C274", m * 0.0025, 0.95));
    const [x, y] = [w * s.by(0.09, 0.23, 0.13), h * s.by(0.09, 0.1, 0.11)];
    const c = m * 0.07, box = (i: number) => poly([x + c, y + i], [w - x - c, y + i], [w - x - i, y + c], [w - x - i, h - y - c], [w - x - c, h - y - i], [x + c, h - y - i], [x + i, h - y - c], [x + i, y + c]);
    s.fill(box(0), "#FFFFFF", 0.86); s.stroke(box(0), "#C79A3E", m * 0.006, 1, false); s.stroke(box(m * 0.016), "#C79A3E", m * 0.002, 1, false);
    return s.done([0.16, 0.14, 0.16, 0.14], [0.29, 0.15, 0.29, 0.15], [0.2, 0.17, 0.2, 0.17]);
  },

  contour: (s) => {
    const { w, h, m } = s;
    s.grad(rect(0, 0, w, h), { to: [0, 0, w, h], stops: [[0, "#1B2A26"], [1, "#0E1715"]] });
    const field = (cx: number, cy: number, rings: number, R: number, seed: number, o: number) => {
      const r = seeded(seed), ph = range(4).map(() => r() * 6.28);
      range(rings).forEach((i) => {
        const q = R * ((i + 1) / rings);
        const pts = range(60).map((k) => { const a = (PI * 2 * k) / 60; return polar(cx, cy, q * (1 + 0.16 * Math.sin(a * 2 + ph[0]) + 0.1 * Math.sin(a * 3 + ph[1] + i * 0.13) + 0.045 * Math.sin(a * 5 + ph[2] + i * 0.2)), a); });
        s.stroke("M" + pts.map((p) => pt(...p)).join("L") + "Z", i % 5 ? "#C9A35C" : "#F0D493", m * (i % 5 ? 0.0016 : 0.0032), o, false);
      });
    };
    field(w * s.by(0.92, 0.9), h * s.by(0.06, 0.2), 26, m * s.by(0.78, 0.98), 3, 0.7);
    field(w * s.by(0.02, 0.04), h * s.by(0.98, 0.96), 26, m * s.by(0.78, 0.9), 11, 0.7);
    s.grad(circle(w / 2, h / 2, s.by(h * 0.36, w * 0.36, w * 0.52)), { at: [w / 2, h / 2, s.by(h * 0.36, w * 0.36, w * 0.52)], stops: [[0, "#14201D"], [0.62, "#14201DF2"], [1, "#14201D00"]] });
    s.fill(circle(w * s.by(0.92, 0.9), h * s.by(0.06, 0.2), m * 0.018) + circle(w * s.by(0.02, 0.04), h * s.by(0.98, 0.96), m * 0.018), "#F0D493");
    return s.done([0.1, 0.22, 0.1, 0.2], [0.26, 0.12, 0.26, 0.12], [0.17, 0.2, 0.17, 0.2]);
  },

  origami: (s) => {
    const { w, h, m } = s;
    s.sky([0, "#E9E4F0"], [1, "#FBF3EE"]);
    const r = seeded(19);
    // Folded paper ground
    for (let i = 0; i < s.by(6, 11, 7); i++) { const u = w / s.by(5, 10, 6); const y = h * s.by(0.87, 0.84); s.fill(poly([i * u - u / 2, h], [i * u, y - r() * h * 0.05], [i * u + u / 2, h]), "#D9CFE6"); s.fill(poly([i * u, y], [i * u + u / 2, h], [i * u, h]), "#C6B9D9"); }
    const sets = [["#F2747A", "#D9545F", "#F9A5A5"], ["#4FA3A5", "#37868A", "#8CCACB"], ["#F2B84B", "#D99A2B", "#F9D98C"], ["#7C6FB0", "#5E528F", "#A89DD1"], ["#EDEDF5", "#CFCDE0", "#FFFFFF"]];
    const at = s.by<number[][]>([[0.13, 0.16, 0.24, 0], [0.84, 0.1, 0.27, 1], [0.66, 0.045, 0.14, 2], [0.36, 0.06, 0.17, 3], [0.94, 0.27, 0.16, 4], [0.05, 0.33, 0.13, 2], [0.95, 0.7, 0.17, 0], [0.06, 0.74, 0.2, 1]], [[0.08, 0.26, 0.26, 0], [0.2, 0.52, 0.22, 1], [0.27, 0.13, 0.15, 2], [0.92, 0.22, 0.28, 3], [0.8, 0.5, 0.22, 2], [0.72, 0.1, 0.14, 0], [0.94, 0.66, 0.16, 4], [0.05, 0.72, 0.17, 3]]);
    at.forEach(([x, y, z, c], i) => { const art = M.crane(sets[c]); const q = z * s.by(1, 1, 0.75); const k = 260 / (m * q); s.put({ w: art.w, h: art.h, shapes: [{ d: `M130 112V${n(-h * y * k)}`, stroke: "#A89DB5", width: 1.6 }, ...art.shapes] }, w * x, h * y, m * q, { flip: x > 0.5, anim: "swing", delay: -i }); });
    return s.done([0.11, 0.24, 0.11, 0.15], [0.29, 0.18, 0.29, 0.14], [0.2, 0.22, 0.2, 0.14]);
  },

  celestial: (s) => {
    const { w, h, m } = s;
    const gold = "#E9C46A";
    s.grad(rect(0, 0, w, h), { at: [w / 2, h * 0.3, h], stops: [[0, "#27345F"], [1, "#0B1026"]] });
    stars(s, 90, "#F7E7B8", h, 71);
    const a = m * 0.045;
    const frame = (i: number) => { const q = m * 0.07; return `M${pt(a + i + q, a + i)}H${n(w - a - i - q)}A${n(q)} ${n(q)} 0 0 0 ${pt(w - a - i, a + i + q)}V${n(h - a - i - q)}A${n(q)} ${n(q)} 0 0 0 ${pt(w - a - i - q, h - a - i)}H${n(a + i + q)}A${n(q)} ${n(q)} 0 0 0 ${pt(a + i, h - a - i - q)}V${n(a + i + q)}A${n(q)} ${n(q)} 0 0 0 ${pt(a + i + q, a + i)}Z`; };
    s.stroke(frame(0), gold, m * 0.005, 1, false); s.stroke(frame(m * 0.014), gold, m * 0.0018, 1, false);
    const cx = w * s.by(0.5, 0.18, 0.5), cy = h * s.by(0.16, 0.5, 0.18), z = m * s.by(0.42, 0.52, 0.28);
    s.put(M.sunrays(gold, "#F6DE9A", 32), cx, cy, z, { anim: "spin" });
    s.fill(`M${pt(cx + z * 0.03, cy - z * 0.23)}A${n(z * 0.235)} ${n(z * 0.235)} 0 1 0 ${pt(cx + z * 0.03, cy + z * 0.23)}A${n(z * 0.3)} ${n(z * 0.3)} 0 0 1 ${pt(cx + z * 0.03, cy - z * 0.23)}Z`, "#27345F");
    s.stroke(circle(cx, cy, z * 0.235), gold, m * 0.004);
    const con = (pts: number[][], ox: number, oy: number, k: number) => { const p = pts.map(([x, y]) => [ox + x * k, oy + y * k] as const); s.stroke(line(...p), gold, m * 0.0018, 0.6); p.forEach(([x, y], i) => s.put(M.sparkle("#FFF3CF"), x, y, m * (i % 2 ? 0.02 : 0.034), { anim: "twinkle", delay: i })); };
    con([[0, 0.1], [0.2, 0], [0.42, 0.12], [0.6, 0.06], [0.82, 0.2]], w * s.by(0.12, 0.66, 0.1), h * s.by(0.865, 0.78, 0.83), m * s.by(0.6, 0.42, 0.42));
    if (!s.wide) con([[0, 0], [0.16, 0.12], [0.34, 0.05]], w * 0.62, h * s.by(0.925, 0, 0.9), m * 0.6); else con([[0, 0.2], [0.14, 0], [0.36, 0.08], [0.5, 0.26]], w * 0.72, h * 0.1, m * 0.4);
    return s.done([0.13, 0.28, 0.13, 0.17], [0.34, 0.14, 0.12, 0.16], [0.15, 0.34, 0.15, 0.17]);
  },

  postcard: (s) => {
    const { w, h, m, info } = s;
    s.flat("#C9A27A");
    const [x, y] = [m * 0.045, m * 0.045];
    const u = m * 0.045;
    // Airmail border: slanted red and blue bars, clipped by the paper laid on top.
    let red = "", blue = ""; const L = w + h;
    for (let i = 0, p = -h; p < L; p += u, i++) { const q = poly([p, 0], [p + u * 0.6, 0], [p + u * 0.6 + h * 0.6, h], [p + h * 0.6, h]); if (i % 2) red += q; else blue += q; }
    s.flat("#FFFBF2"); s.fill(red, "#C8372D"); s.fill(blue, "#2B5A9E");
    s.fill(rect(x, y, w - 2 * x, h - 2 * y), "#FBF4E4");
    const stamp = (sx: number, sy: number, z: number, bg: string, rot: number, art: () => void) => {
      const t = z * 1.24, k = 9; let d = rect(sx - z / 2, sy - t / 2, z, t); s.fill(d, "#FFFFFF"); d = "";
      range(k + 1).forEach((i) => { d += circle(sx - z / 2 + (z * i) / k, sy - t / 2, z * 0.034) + circle(sx - z / 2 + (z * i) / k, sy + t / 2, z * 0.034); }); range(k + 3).forEach((i) => { d += circle(sx - z / 2, sy - t / 2 + (t * i) / (k + 2), z * 0.034) + circle(sx + z / 2, sy - t / 2 + (t * i) / (k + 2), z * 0.034); });
      s.fill(d, "#FBF4E4"); s.fill(rect(sx - z * 0.4, sy - t * 0.42, z * 0.8, t * 0.84), bg); art();
    };
    const z = m * s.by(0.23, 0.24, 0.19), sx = w - x - z * 0.72, sy = y + z * 0.8;
    stamp(sx, sy, z, "#E9637F", 0, () => { s.put(M.palace("#7A1E3A", "#FFD98A", "#98284B", 5), sx, sy + z * 0.2, z * 0.78); s.fill(circle(sx + z * 0.2, sy - z * 0.26, z * 0.09), "#FFE2A8"); });
    stamp(sx - z * 1.12, sy, z, "#2E7F7A", 0, () => s.put(M.lotus(["#F6A9BC", "#F9C6D1", "#FDE3E8", "#C9587A"]), sx - z * 1.12, sy + z * 0.05, z * 0.7));
    const px = sx - z * 1.75, py = sy + z * 0.34, R = z * 0.52;
    s.stroke(circle(px, py, R) + circle(px, py, R * 0.7), "#3A3A4A", m * 0.0035, 0.75);
    s.stroke(range(4).map((i) => `M${pt(px + R * 0.95, py - R * 0.45 + i * R * 0.3)}q${n(R * 0.3)} ${n(-R * 0.16)} ${n(R * 0.6)} 0t${n(R * 0.6)} 0t${n(R * 0.6)} 0`).join(""), "#3A3A4A", m * 0.0035, 0.7);
    s.text(`${info.day} ${info.month.slice(0, 3)}`, px, py + R * 0.02, R * 0.34, `"Special Elite", "Mukta", monospace`, "#3A3A4A", { opacity: 0.85 }); s.text(info.year, px, py + R * 0.36, R * 0.28, `"Special Elite", "Mukta", monospace`, "#3A3A4A", { opacity: 0.85 });
    const by = h - y - m * 0.035;
    s.stroke(range(s.by(3, 4, 2)).map((i) => line([s.wide ? w * 0.63 : x + m * 0.05, by - i * m * 0.065], [w - x - m * 0.05, by - i * m * 0.065])).join(""), "#B9A98C", m * 0.0025, 0.9);
    if (s.wide) s.stroke(line([w * 0.6, h * 0.16], [w * 0.6, h * 0.86]), "#B9A98C", m * 0.003);
    s.put(M.sprig(["#7E9B6C", "#5F7F56"], "long", "#6B7F55"), w * s.by(0.13, 0.86, 0.1), h * s.by(0.12, 0.62, 0.13), m * s.by(0.12, 0.13, 0.1), { rot: s.by(-0.5, 0.4) }); s.put(M.rose(["#B4506C", "#D0728A", "#E9A0B2", "#F6C9D3"]), w * s.by(0.12, 0.83, 0.1), h * s.by(0.165, 0.7, 0.19), m * s.by(0.13, 0.16, 0.1));
    return s.done([0.1, 0.23, 0.1, 0.15], [0.06, 0.1, 0.5, 0.1], [0.12, 0.28, 0.12, 0.13]);
  },

  scrapbook: (s) => {
    const { w, h, m } = s;
    s.flat("#C8A27C");
    const r = seeded(45);
    s.add(...range(260).map((): Shape => ({ d: line([r() * w, r() * h], [0, 0]).split("L")[0] + `l${n(m * 0.01 * (r() - 0.5))} ${n(m * 0.012 * r())}`, stroke: r() > 0.5 ? "#B48A62" : "#DDBE9C", width: m * 0.0015 })));
    const paper = (x: number, y: number, pw: number, ph: number, rot: number, c: string) => { s.put({ w: pw, h: ph, shapes: [{ d: rect(6, 8, pw, ph), fill: "#000000", opacity: 0.14 }, { d: rect(0, 0, pw, ph), fill: c }] }, x, y, pw, { rot }); };
    paper(w * 0.5, h * s.by(0.5, 0.5), w * s.by(0.9, 0.66, 0.84), h * s.by(0.84, 0.84), -0.045, "#F2D7D0");
    paper(w * 0.5, h * 0.5, w * s.by(0.86, 0.62, 0.8), h * s.by(0.8, 0.8), 0.018, "#FFFDF6");
    const X0 = w * s.by(0.07, 0.19, 0.1), X1 = w - X0;
    const y0 = h * 0.11, lines = Math.floor((h * 0.78) / (m * 0.055));
    s.stroke(range(lines).map((i) => line([X0 + m * 0.03, y0 + (i + 1) * m * 0.055], [X1 - m * 0.03, y0 + (i + 1) * m * 0.055])).join(""), "#BFD8E6", m * 0.0018, 0.8, false);
    const tape = (x: number, y: number, rot: number, c: string) => s.put({ w: 200, h: 56, shapes: [{ d: "M4 0L0 8L6 16L0 24L6 32L0 40L4 56H196L200 48L194 40L200 32L194 24L200 16L194 8L198 0Z", fill: c, opacity: 0.88 }, ...range(6).map((i): Shape => ({ d: rect(18 + i * 30, 0, 12, 56), fill: "#FFFFFF", opacity: 0.35 }))] }, x, y, m * 0.24, { rot });
    tape(X0 + m * 0.03, y0 + m * 0.01, -0.7, "#F2B84B"); tape(X1 - m * 0.03, y0 + m * 0.01, 0.7, "#7FB7A6"); tape(X1 - m * 0.05, h * 0.89, -0.6, "#E9637F");
    const pol = (x: number, y: number, z: number, rot: number, c1: string, c2: string, i: number) => s.put({ w: 200, h: 240, shapes: [{ d: rect(5, 6, 200, 240), fill: "#000000", opacity: 0.16 }, { d: rect(0, 0, 200, 240), fill: "#FFFFFF" }, { d: rect(14, 14, 172, 172), fill: c1 }, i ? { d: M.heartPath(100, 96, 46), fill: c2 } : { d: circle(136, 62, 22), fill: "#FFE2A8" }, ...(i ? [] : [{ d: "M14 186V140L70 92L112 136L140 112L186 150V186Z", fill: c2 }])] }, x, y, z, { rot, anim: "float", delay: i });
    if (s.wide) { pol(w * 0.1, h * 0.3, m * 0.3, -0.16, "#F5B7A5", "#C2452D", 0); pol(w * 0.91, h * 0.64, m * 0.3, 0.14, "#BFE0D8", "#E4572E", 1); }
    else { pol(w * s.by(0.84, 0, 0.92), h * s.by(0.9, 0, 0.88), m * s.by(0.25, 0, 0.17), 0.16, "#BFE0D8", "#E4572E", 1); pol(w * s.by(0.13, 0, 0.08), h * s.by(0.92, 0, 0.88), m * s.by(0.24, 0, 0.17), -0.15, "#F5B7A5", "#C2452D", 0); }
    const f = M.flower(["#E9637F", "#F9C6D1", "#F2B84B", "#FFFFFF"], 6, 34), l = M.sprig(["#6F9169", "#8FAF86"], "fern", "#6F9169");
    s.put(l, w * s.by(0.9, 0.78, 0.88), h * s.by(0.1, 0.14, 0.12), m * 0.1, { rot: 0.6 }); s.put(f, w * s.by(0.5, 0.5), h * s.by(0.085, 0.09, 0.09), m * 0.11, { anim: "spin" });
    return s.done([0.14, 0.17, 0.14, 0.2], [0.25, 0.17, 0.25, 0.16], [0.19, 0.18, 0.19, 0.2]);
  },

  stainedglass: (s) => {
    const { w, h, m } = s;
    s.flat("#1B1423");
    const cols = ["#C8372D", "#E98A2B", "#F3C53C", "#2E8B6F", "#2C6FB5", "#6B3FA0", "#D85C8A", "#3FA7C4"];
    const r = seeded(56);
    const lead = m * 0.009;
    const cx = w / 2, cy = h * s.by(0.47, 0.5);
    // Rings of panes around a clear centre.
    const inner = s.by([w * 0.4, h * 0.335], [w * 0.27, h * 0.4], [w * 0.36, h * 0.37]) as number[];
    const at = (a: number, k: number): [number, number] => { const e = 2.6; const c = Math.cos(a), q = Math.sin(a); const f = (Math.abs(c) ** e + Math.abs(q) ** e) ** (-1 / e); return [cx + c * f * inner[0] * k, cy + q * f * inner[1] * k]; };
    const arc = (a0: number, a1: number, k: number) => range(7).map((i) => at(a0 + ((a1 - a0) * i) / 6, k));
    [[1, 1.16, 26], [1.16, 1.5, 18], [1.5, 1.95, 22], [1.95, 2.7, 16]].forEach(([k0, k1, count], ring) => range(count).forEach((i) => {
      const [a0, a1] = [(PI * 2 * (i + (ring % 2) * 0.5)) / count, (PI * 2 * (i + 1 + (ring % 2) * 0.5)) / count];
      const d = poly(...arc(a0, a1, k0), ...arc(a1, a0, k1));
      const c = cols[(i * 3 + ring * 2 + Math.floor(r() * 2)) % cols.length];
      s.fill(d, c, 0.92); s.stroke(d, "#1B1423", lead, 1);
      if (ring === 1) { const mid = (a0 + a1) / 2; const p = at(mid, 1.33); const dd = leafAt(p[0], p[1], Math.atan2(p[1] - cy, p[0] - cx), m * 0.085, m * 0.034); s.fill(dd, "#FFF3C9", 0.9); s.stroke(dd, "#1B1423", lead * 0.7); }
    }));
    const pane = poly(...range(80).map((i) => at((PI * 2 * i) / 80, 1)));
    s.grad(pane, { at: [cx, cy, Math.max(...inner)], stops: [[0, "#FFFDF4"], [1, "#FBEBC4"]] }); s.stroke(pane, "#1B1423", lead * 1.6);
    return s.done([0.17, 0.19, 0.17, 0.25], [0.28, 0.16, 0.28, 0.16], [0.21, 0.19, 0.21, 0.19]);
  },

  santorini: (s) => {
    const { w, h, m } = s;
    s.sky([0, "#5FB4E5"], [0.6, "#CDEBF7"], [1, "#FFFFFF"]);
    const sea = h * s.by(0.7, 0.62);
    s.grad(rect(0, sea, w, h - sea), { to: [0, sea, 0, h], stops: [[0, "#2C8FC4"], [1, "#17618F"]] });
    s.fill(hills(s, sea + 2, h * 0.02, 3, 2, sea + 2), "#8FBAD3");
    s.moving("drift", range(14).map((i): Shape => ({ d: `M${pt(w * ((i * 0.31) % 1), sea + h * (0.015 + ((i * 0.13) % 0.12)))}h${n(m * 0.08)}`, stroke: "#FFFFFF", width: m * 0.003, opacity: 0.6, round: true })));
    const house = (x: number, y: number, hw: number, blue: boolean, win = 1) => {
      s.fill(rect(x, y, hw, h - y), "#FFFFFF"); s.fill(rect(x + hw * 0.72, y, hw * 0.28, h - y), "#DCEAF3");
      if (blue) { s.fill(`M${pt(x + hw * 0.12, y + 1)}A${n(hw * 0.38)} ${n(hw * 0.38)} 0 0 1 ${pt(x + hw * 0.88, y + 1)}Z`, "#1F6FC4"); s.fill(`M${pt(x + hw * 0.6, y + 1)}A${n(hw * 0.38)} ${n(hw * 0.38)} 0 0 0 ${pt(x + hw * 0.5, y - hw * 0.38)}A${n(hw * 0.38)} ${n(hw * 0.38)} 0 0 1 ${pt(x + hw * 0.88, y + 1)}Z`, "#1859A3"); s.fill(rect(x + hw * 0.485, y - hw * 0.56, hw * 0.03, hw * 0.2) + rect(x + hw * 0.44, y - hw * 0.52, hw * 0.12, hw * 0.03), "#FFFFFF"); }
      for (let i = 0; i < win; i++) { const q = x + hw * (0.2 + i * 0.28); s.fill(`M${pt(q, y + hw * 0.55)}V${n(y + hw * 0.27)}a${n(hw * 0.07)} ${n(hw * 0.07)} 0 0 1 ${n(hw * 0.14)} 0V${n(y + hw * 0.55)}Z`, "#1F6FC4"); }
    };
    const U = s.by(m, m * 0.95, m * 0.8), R = w - U;
    house(R + U * 0.5, h * s.by(0.72, 0.6), U * 0.3, true); house(R + U * 0.76, h * s.by(0.69, 0.54), U * 0.32, false, 2); house(R + U * 0.24, h * s.by(0.79, 0.72), U * 0.34, false, 2); house(R + U * 0.58, h * s.by(0.83, 0.78), U * 0.44, true, 2); house(R + U * -0.02, h * s.by(0.87, 0.85), U * 0.36, true); house(R + U * 0.32, h * s.by(0.92, 0.92), U * 0.36, false, 2);
    if (s.wide) { house(w * 0.0, h * 0.8, U * 0.3, false, 2); house(w * 0.12, h * 0.88, U * 0.26, true); }
    const pk = M.flower(["#E0348B", "#F277B5", "#FFFFFF"], 5, 44), lf = M.sprig(["#3E8F5A", "#2C7346"], "long", "#6B4A2A");
    const vines = s.by<number[][]>([[0.05, 0.03, 0.2], [0.17, 0.02, 0.17], [0.3, 0.015, 0.13], [0.02, 0.1, 0.16], [0.12, 0.075, 0.14], [0.03, 0.17, 0.12], [0.42, 0.005, 0.1], [0.22, 0.065, 0.1]], [[0.02, 0.06, 0.24], [0.08, 0.04, 0.2], [0.15, 0.03, 0.16], [0.01, 0.2, 0.18], [0.06, 0.16, 0.16], [0.02, 0.33, 0.14], [0.21, 0.02, 0.12], [0.11, 0.13, 0.12]]);
    vines.forEach(([x, y], i) => s.put(lf, w * x, h * y, m * 0.11, { rot: 2 + i * 0.7 })); vines.forEach(([x, y, z], i) => s.put(pk, w * x, h * y, m * z, { rot: i, anim: "float", delay: i * 0.4 }));
    return s.done([0.1, 0.16, 0.1, 0.35], [0.27, 0.07, 0.27, 0.42], [0.18, 0.08, 0.18, 0.42]);
  },

  lemongrove: (s) => {
    const { w, h, m } = s;
    s.flat("#FFFDF4");
    const u = s.by(w / 6, w / 14, w / 9);
    const tile = (x: number, y: number) => {
      s.fill(rect(x, y, u, u), "#FFFFFF"); s.stroke(rect(x, y, u, u), "#C9DAEE", m * 0.002, 1, false);
      const c = [x + u / 2, y + u / 2] as const;
      s.fill(range(4).map((i) => petal(c[0], c[1], (PI * i) / 2, u * 0.06, u * 0.44, 0.34)).join(""), "#2457A6"); s.fill(range(4).map((i) => petal(c[0], c[1], (PI * i) / 2 + PI / 4, u * 0.06, u * 0.36, 0.22)).join(""), "#F6C324"); s.fill(circle(c[0], c[1], u * 0.07), "#2457A6");
      s.fill([[0, 0, 1, 1], [1, 0, -1, 1], [0, 1, 1, -1], [1, 1, -1, -1]].map(([a, b, dx, dy]) => `M${pt(x + a * u, y + b * u)}h${n(dx * u * 0.24)}A${n(u * 0.24)} ${n(u * 0.24)} 0 0 ${dx * dy > 0 ? 1 : 0} ${pt(x + a * u, y + b * u + dy * u * 0.24)}Z`).join(""), "#2457A6");
    };
    for (let i = 0; i * u < w; i++) { tile(i * u, 0); tile(i * u, h - u); }
    s.fill(rect(0, u, w, m * 0.008) + rect(0, h - u - m * 0.008, w, m * 0.008), "#F6C324");
    const L = M.lemon(["#FFD93B", "#F6C324"], ["#3E7B45", "#5C9A56"]), leaf = M.sprig(["#3E7B45", "#5C9A56"], "long", "#6B5A2A"), fl = M.blossom(["#FFFFFF", "#FBF6E6", "#F2B84B"]);
    const at = s.by<number[][]>([[0.07, 0.15, 0.36, 0.3], [0.3, 0.115, 0.24, -0.3], [0.94, 0.14, 0.3, -0.5], [0.74, 0.12, 0.2, 0.4], [0.94, 0.84, 0.38, 2.8], [0.7, 0.88, 0.25, 3.3], [0.06, 0.86, 0.32, 3.6], [0.28, 0.885, 0.2, 2.9]], [[0.05, 0.27, 0.4, 0.3], [0.17, 0.18, 0.28, -0.3], [0.03, 0.55, 0.28, 0.6], [0.95, 0.28, 0.38, -0.5], [0.84, 0.18, 0.26, 0.4], [0.96, 0.72, 0.42, 2.8], [0.85, 0.83, 0.28, 3.3], [0.06, 0.8, 0.36, 3.6], [0.17, 0.84, 0.24, 2.9]]);
    at.forEach(([x, y, z, a], i) => { s.put(leaf, w * x, h * y, m * z * 0.36, { rot: a + 1.4 }); s.put(leaf, w * x, h * y, m * z * 0.34, { rot: a - 1.3 }); if (i % 2) s.put(fl, w * x + m * z * 0.36, h * y + m * 0.03, m * 0.09); });
    at.forEach(([x, y, z, a], i) => s.put(L, w * x, h * y, m * z, { rot: a, anim: "swing", delay: -i }));
    return s.done([0.12, 0.25, 0.12, 0.25], [0.26, 0.19, 0.26, 0.19], [0.2, 0.22, 0.2, 0.22]);
  },

  sakura: (s) => {
    const { w, h, m } = s;
    s.sky([0, "#FFF7F5"], [1, "#FBE3E6"]);
    s.fill(circle(w * s.by(0.7, 0.76), h * s.by(0.21, 0.42), m * s.by(0.34, 0.34)), "#F7A8B4", 0.75);
    const br = (d: string, wd: number) => s.stroke(d, "#5B3A37", wd);
    const P = (x: number, y: number) => pt(w * x, h * y);
    const spots: number[][] = [];
    if (s.wide) { br(`M${P(1.02, 0.12)}C${P(0.9, 0.16)} ${P(0.86, 0.3)} ${P(0.74, 0.3)}S${P(0.62, 0.44)} ${P(0.52, 0.4)}`, m * 0.022); br(`M${P(0.87, 0.24)}C${P(0.84, 0.44)} ${P(0.78, 0.5)} ${P(0.72, 0.62)}`, m * 0.012); br(`M${P(0.76, 0.3)}C${P(0.7, 0.2)} ${P(0.66, 0.16)} ${P(0.58, 0.14)}`, m * 0.01); spots.push([0.95, 0.12, 0.13], [0.88, 0.2, 0.15], [0.82, 0.27, 0.12], [0.75, 0.29, 0.15], [0.68, 0.35, 0.11], [0.6, 0.42, 0.12], [0.53, 0.4, 0.08], [0.85, 0.4, 0.12], [0.79, 0.5, 0.1], [0.73, 0.6, 0.12], [0.68, 0.18, 0.1], [0.59, 0.14, 0.09], [0.98, 0.24, 0.1], [0.92, 0.06, 0.1]); }
    else { br(`M${P(1.02, 0.05)}C${P(0.8, 0.06)} ${P(0.76, 0.14)} ${P(0.56, 0.13)}S${P(0.3, 0.21)} ${P(0.12, 0.17)}`, m * 0.024); br(`M${P(0.78, 0.1)}C${P(0.8, 0.2)} ${P(0.72, 0.25)} ${P(0.66, 0.31)}`, m * 0.013); br(`M${P(0.52, 0.13)}C${P(0.42, 0.07)} ${P(0.36, 0.05)} ${P(0.24, 0.05)}`, m * 0.011); spots.push([0.92, 0.055, 0.17], [0.8, 0.085, 0.19], [0.68, 0.13, 0.15], [0.56, 0.13, 0.18], [0.43, 0.165, 0.14], [0.3, 0.19, 0.16], [0.14, 0.17, 0.12], [0.8, 0.18, 0.14], [0.73, 0.25, 0.13], [0.66, 0.31, 0.15], [0.4, 0.07, 0.12], [0.25, 0.05, 0.12], [0.98, 0.12, 0.13]); }
    const a = M.blossom(["#FFFFFF", "#FFE9EC", "#D9708A"]), b = M.blossom(["#F9B8C4", "#F7A0B0", "#B33B5B"]);
    spots.forEach(([x, y, z], i) => s.put(i % 3 ? a : b, w * x, h * y, m * z, { rot: i * 1.1, anim: "float", delay: i * 0.3 }));
    const r = seeded(9);
    s.moving("float", range(18).map((): Shape => ({ d: petal(r() * w, h * (0.35 + r() * 0.62), r() * 6, 0, m * 0.032, 0.42), fill: "#F7A0B0", opacity: 0.7 })));
    ["#F3C9CF", "#EBB3BC"].forEach((c, i) => s.fill(hills(s, h * (0.93 + i * 0.035), h * 0.03, 3, 4 + i), c));
    return s.done([0.09, 0.37, 0.09, 0.09], [0.07, 0.12, 0.5, 0.12], [0.1, 0.32, 0.1, 0.1]);
  },

  meadow: (s) => {
    const { w, h, m } = s;
    s.sky([0, "#FFFAEB"], [0.7, "#FDF1D2"], [1, "#E6E7B8"]);
    const r = seeded(37);
    const kinds: [number, string[], string][] = [[0, ["#E4572E", "#F2845C", "#2B1B17"], "#5F7F3E"], [1, ["#FFFFFF", "#F6B90A"], "#6E8F47"], [2, ["#8E7CC3", "#6A56A5"], "#5F7F3E"], [3, ["#F2A0B5", "#E4708D"], "#6E8F47"], [4, ["#C8A55B"], "#8A8F4A"], [1, ["#F6C945", "#B5651D"], "#5F7F3E"], [0, ["#F2B0A0", "#F9D3C5", "#8C4A35"], "#6E8F47"]];
    const arts = kinds.map((k) => M.wildflower(...k));
    const g1 = M.sprig(["#8DA35A", "#A9BA74"], "fern", "#8DA35A");
    const row = (count: number, base: number, lo: number, hi: number, o: number) => range(count).forEach((i) => {
      const t = (i + r() * 0.8) / count, edge = Math.abs(t - 0.5) * 2;
      const z = m * (lo + (hi - lo) * (0.35 * r() + 0.65 * edge));
      s.put(i % 4 === 3 ? g1 : arts[Math.floor(r() * arts.length)], w * t, base - z * 1.45, z, { rot: (r() - 0.5) * 0.24, o, anim: "sway", delay: r() * 4 });
    });
    row(s.by(11, 22, 13), h * 1.03, 0.1, s.by(0.19, 0.17, 0.15), 0.55); row(s.by(12, 24, 14), h * 1.05, 0.1, s.by(0.2, 0.18, 0.15), 1);
    for (const [x, y, z, c] of [[0.13, 0.1, 0.13, 0], [0.86, 0.16, 0.1, 1], [0.8, 0.055, 0.075, 2]] as const) s.put(M.butterfly([["#F2845C", "#F6B90A", "#FFF3D6", "#3B2B20"], ["#8E7CC3", "#C3B7E6", "#FFFFFF", "#3B2B20"], ["#6FB7C9", "#A9DCE6", "#FFFFFF", "#3B2B20"]][c], ), w * x, h * y, m * z, { rot: c - 0.6, anim: "float", delay: c });
    return s.done([0.1, 0.08, 0.1, 0.3], [0.24, 0.07, 0.24, 0.34], [0.18, 0.05, 0.18, 0.33]);
  },

  tropical: (s) => {
    const { w, h, m } = s;
    s.flat("#FF8FA3");
    s.grad(rect(0, 0, w, h), { at: [w / 2, h / 2, Math.max(w, h) * 0.65], stops: [[0, "#FFC2C7"], [0.7, "#FF9FAE"], [1, "#F27D93"]] });
    const mo = [M.monstera("#0F5C4A", "#5FA98C"), M.monstera("#1B7F62", "#8CCFB0"), M.monstera("#0A4539", "#3F8C74")], pl = [M.palmLeaf(["#176B55", "#0F5C4A"]), M.palmLeaf(["#2E9A76", "#1F8566"])];
    const set = (x: number, y: number, z: number, rot: number, k: number, i: number) => s.put(k < 3 ? mo[k] : pl[k - 3], w * x, h * y, m * z * s.by(1, 1, 0.7), { rot, anim: "sway", delay: i % 4 });
    const at = s.by<number[][]>([[0.02, 0.1, 0.4, 2.4, 3], [0.98, 0.1, 0.4, -2.4, 3], [0.5, -0.02, 0.34, 3.1, 4], [0.0, 0.03, 0.55, 2.5, 0], [0.95, 0.02, 0.6, -2.6, 1], [0.28, 0.0, 0.34, 2.9, 2], [0.02, 0.9, 0.42, 0.7, 4], [0.98, 0.9, 0.42, -0.7, 3], [0.5, 1.01, 0.34, 0, 3], [0.02, 0.98, 0.62, 0.6, 1], [0.98, 0.97, 0.66, -0.6, 0], [0.66, 1.02, 0.38, -0.1, 2]], [[0.0, 0.3, 0.44, 2, 3], [0.98, 0.32, 0.44, -2, 3], [0.18, 0.02, 0.4, 2.7, 4], [0.84, 0.0, 0.4, -2.7, 4], [0.02, 0.06, 0.62, 2.3, 0], [0.98, 0.05, 0.62, -2.3, 1], [0.0, 0.72, 0.44, 1, 4], [1.0, 0.72, 0.44, -1, 4], [0.03, 0.96, 0.66, 0.7, 1], [0.97, 0.96, 0.66, -0.7, 0], [0.2, 1.02, 0.4, 0.3, 2], [0.8, 1.02, 0.4, -0.3, 2]]);
    at.forEach(([x, y, z, rot, k], i) => set(x, y, z, rot, k, i));
    const hib = M.flower(["#FF3D6E", "#C9184A", "#FFD166", "#FFF3D6"], 5, 46), wh = M.flower(["#FFFFFF", "#FFE066", "#FFB703"], 5, 34);
    for (const [x, y, z, k] of s.by<number[][]>([[0.12, 0.15, 0.24, 0], [0.86, 0.16, 0.16, 1], [0.86, 0.85, 0.27, 0], [0.14, 0.86, 0.17, 1], [0.66, 0.9, 0.14, 1]], [[0.12, 0.2, 0.26, 0], [0.89, 0.24, 0.18, 1], [0.88, 0.8, 0.28, 0], [0.12, 0.78, 0.19, 1], [0.22, 0.88, 0.15, 1]])) s.put(k ? wh : hib, w * x, h * y, m * z, { rot: x * 3, anim: "float", delay: y * 4 });
    return s.done([0.12, 0.22, 0.12, 0.23], [0.26, 0.14, 0.26, 0.14], [0.21, 0.2, 0.21, 0.2]);
  },

  elephants: (s) => {
    const { w, h, m } = s;
    s.sky([0, "#FFD36B"], [0.6, "#FFB347"], [1, "#FF8F5A"]);
    const g = h * s.by(0.9, 0.88);
    s.put(mandala("#FFFFFF"), w / 2, h * s.by(0.34, 0.4), m * 1.25, { o: 0.32, anim: "spin" });
    s.put(M.palace("#F2795A", "#FFE2A8", "#F58F66", 7), w / 2, g - s.by(w * 0.27, w * 0.1, w * 0.16), s.by(w * 1.3, w * 0.5, w * 0.8));
    s.fill(rect(0, g, w, h - g), "#8C1D4A");
    s.fill(range(Math.ceil(w / (m * 0.06))).map((i) => `M${pt(i * m * 0.06, g)}h${n(m * 0.06)}l${n(-m * 0.03)} ${n(m * 0.045)}Z`).join(""), "#FFC93C"); s.fill(rect(0, g - m * 0.008, w, m * 0.008), "#FFC93C");
    const e = M.elephant(["#7C6A86", "#5F4F6B", "#D81E5B", "#FFC93C", "#1B998B"]), e2 = M.elephant(["#7C6A86", "#5F4F6B", "#1B998B", "#FFC93C", "#D81E5B"]);
    const z = m * s.by(0.6, 0.44, 0.38);
    const xs = s.by([0.27, 0.86], [0.1, 0.36, 0.63, 0.9], [0.16, 0.52, 0.88]);
    xs.forEach((x, i) => s.put(i % 2 ? e2 : e, w * x, g - z * 0.366 + (i % 2 && s.tall ? m * 0.005 : 0), z, { flip: x > 0.5 && !s.tall ? true : false, anim: "float", delay: i }));
    const swags = s.by(3, 6, 4), sw = w / swags;
    range(swags).forEach((i) => swag(i * sw, 0, (i + 1) * sw, 0, m * 0.06, 9).at.forEach(([x, y], k) => s.add(...marigold(x, y, m * 0.017, k % 2 ? ["#D81E5B", "#F0588A", "#FFC2D6"] : MARIGOLD_YELLOW))));
    range(swags + 1).forEach((i) => range(4).forEach((k) => s.add(...marigold(i * sw, m * (0.01 + k * 0.032), m * 0.018, k % 2 ? MARIGOLD_YELLOW : ["#D81E5B", "#F0588A", "#FFC2D6"]))));
    return s.done([0.09, 0.12, 0.09, 0.42], [0.24, 0.12, 0.24, 0.5], [0.16, 0.12, 0.16, 0.48]);
  },

  balloons: (s) => {
    const { w, h, m } = s;
    s.sky([0, "#BFD9F2"], [0.45, "#FAD9DE"], [0.75, "#FFE8C9"], [1, "#FFD9A8"]);
    const sets = [["#E4572E", "#F6B24B", "#E4572E", "#FFF1D6"], ["#2E8B8B", "#A8DADC", "#2E8B8B", "#FFE8C9"], ["#D64576", "#F7B1C6", "#D64576", "#FFF1D6"], ["#6A5ACD", "#C3BBF2", "#6A5ACD", "#FFE066"], ["#F6B24B", "#FFF1D6", "#F6B24B", "#D64576"]];
    const at = s.by<number[][]>([[0.2, 0.14, 0.36, 0], [0.83, 0.09, 0.22, 1], [0.93, 0.25, 0.14, 3], [0.6, 0.055, 0.12, 4], [0.05, 0.33, 0.12, 2], [0.86, 0.77, 0.3, 2], [0.17, 0.8, 0.2, 3]], [[0.12, 0.32, 0.5, 0], [0.27, 0.14, 0.18, 1], [0.9, 0.24, 0.36, 2], [0.76, 0.12, 0.16, 4], [0.8, 0.6, 0.24, 1], [0.24, 0.66, 0.18, 3], [0.96, 0.66, 0.16, 0]]);
    for (const [x, y, z] of [[0.1, 0.45, 0.4], [0.92, 0.5, 0.46], [0.72, 0.2, 0.3]]) s.put(M.cloud("#FFFFFF", 0.7), w * x, h * y, m * z, { anim: "drift", delay: y * 6 });
    ["#E9B9A6", "#D99C86", "#B97763"].forEach((c, i) => s.fill(hills(s, h * (0.89 + i * 0.04), h * 0.045, s.by(5, 10) - i, i + 21), c));
    at.forEach(([x, y, z, c], i) => s.put(M.balloon(sets[c]), w * x, h * y, m * z * s.by(1, 1, 0.72), { anim: "float", delay: i * 0.9 }));
    for (const [x, y, z] of [[0.1, 0.98, 0.5], [0.5, 1.0, 0.7], [0.92, 0.98, 0.55]]) s.put(M.cloud("#FFFFFF", 0.85), w * x, h * y, m * z, { anim: "drift" });
    return s.done([0.1, 0.24, 0.1, 0.22], [0.3, 0.1, 0.3, 0.16], [0.22, 0.13, 0.22, 0.14]);
  },

  rosegold: (s) => {
    const { w, h, m } = s;
    const r = seeded(73);
    const tones = ["#F7DAD5", "#EFC4BC", "#E3AAA1", "#D69489", "#F9E7E2", "#C98579", "#FCF1ED"];
    const g = m * s.by(0.24, 0.2, 0.2);
    const cols = Math.ceil(w / g) + 2, rows = Math.ceil(h / g) + 2;
    const P = range(rows * cols).map((k) => [((k % cols) - 0.5 + (Math.floor(k / cols) % 2 ? 0.5 : 0)) * g + (r() - 0.5) * g * 0.5, (Math.floor(k / cols) - 0.5) * g + (r() - 0.5) * g * 0.5] as const);
    const edge: string[] = [];
    for (let y = 0; y < rows - 1; y++) for (let x = 0; x < cols - 1; x++) {
      const [a, b, c, d] = [P[y * cols + x], P[y * cols + x + 1], P[(y + 1) * cols + x], P[(y + 1) * cols + x + 1]];
      for (const t of y % 2 ? [[a, b, d], [a, d, c]] : [[a, b, c], [b, d, c]]) { const dd = poly(...t); s.add({ d: dd, fill: tones[Math.floor(r() * tones.length)], stroke: "#FFFFFF", width: m * 0.001 }); if (r() > 0.72) edge.push(dd); }
    }
    s.stroke(edge.join(""), "#B8735F", m * 0.0025, 0.8, false);
    const [cx, cy] = [w / 2, h / 2], [rx, ry] = [w * s.by(0.43, 0.29, 0.39), h * s.by(0.41, 0.42, 0.41)];
    const hex = (k: number) => poly([cx, cy - ry * k], [cx + rx * k, cy - ry * k * 0.66], [cx + rx * k, cy + ry * k * 0.66], [cx, cy + ry * k], [cx - rx * k, cy + ry * k * 0.66], [cx - rx * k, cy - ry * k * 0.66]);
    s.fill(hex(1), "#FFFAF8", 0.95); s.stroke(hex(1), "#B8735F", m * 0.007, 1, false); s.stroke(hex(1.05), "#B8735F", m * 0.002, 1, false);
    return s.done([0.14, 0.21, 0.14, 0.21], [0.26, 0.2, 0.26, 0.2], [0.18, 0.23, 0.18, 0.23]);
  },

  velvetrose: (s) => {
    const { w, h, m } = s;
    s.grad(rect(0, 0, w, h), { at: [w / 2, h / 2, Math.max(w, h) * 0.7], stops: [[0, "#2C1320"], [1, "#0F060C"]] });
    const wine = M.rose(["#4A0D22", "#6B1530", "#8C2142", "#B53A5A", "#D86A80"]), peach = M.rose(["#B5654A", "#D08262", "#E8A585", "#F6C9AE", "#FFE5D3"]), plum = M.rose(["#2F1030", "#4A1C4A", "#6B2F66", "#8F4C86", "#B57AAA"]);
    const lf = [M.sprig(["#24402F", "#3A5A40"], "long", "#24402F"), M.sprig(["#4F6B4A", "#6F8A63"], "round", "#4F6B4A", 0.85)];
    const cluster = (x: number, y: number, k: number, rot: number) => {
      const p = (dx: number, dy: number) => [w * x + (dx * Math.cos(rot) - dy * Math.sin(rot)) * m * k, h * y + (dx * Math.sin(rot) + dy * Math.cos(rot)) * m * k] as const;
      ([[0.34, -0.02, 1.5], [0.28, 0.16, 2], [0.16, 0.3, 2.6], [-0.02, 0.36, 3.2], [0.4, 0.08, 1.8], [0.06, 0.42, 2.9]] as const).forEach(([a, b, q], i) => s.put(lf[i % 2], ...p(a, b), m * k * 0.15, { rot: rot + q, anim: "sway", delay: i % 3 }));
      s.put(plum, ...p(0.24, 0.02), m * k * 0.26); s.put(plum, ...p(0.0, 0.25), m * k * 0.28); s.put(peach, ...p(0.2, 0.2), m * k * 0.27); s.put(wine, ...p(0.04, 0.04), m * k * 0.46); s.put(peach, ...p(-0.14, 0.16), m * k * 0.2); s.put(wine, ...p(0.36, 0.1), m * k * 0.15); s.put(wine, ...p(0.1, 0.38), m * k * 0.14);
    };
    const k = s.by(1.05, 1.0, 0.8);
    cluster(s.by(0.04, 0.03), s.by(0.03, 0.05), k, 0); cluster(s.by(0.96, 0.97), s.by(0.97, 0.95), k, PI);
    cluster(s.by(0.99, 0.985), s.by(0.02, 0.03), k * 0.55, PI / 2); cluster(s.by(0.01, 0.015), s.by(0.985, 0.97), k * 0.55, -PI / 2);
    s.moving("twinkle", range(30).map((i): Shape => ({ d: circle(w * ((i * 0.377) % 1), h * ((i * 0.619) % 1), m * 0.0022), fill: "#E8B98A" })));
    return s.done([0.11, 0.24, 0.11, 0.24], [0.27, 0.13, 0.27, 0.13], [0.2, 0.22, 0.2, 0.22]);
  },

  chikankari: (s) => {
    const { w, h, m } = s;
    s.flat("#BFDDD6");
    const g = m * 0.135;
    for (let r = 0; r * g * 0.87 < h + g; r++) for (let i = 0; i * g < w + g; i++) {
      const [x, y] = [i * g + (r % 2 ? g / 2 : 0), r * g * 0.87];
      if (Math.abs(x - w / 2) < w * s.by(0.36, 0.23, 0.33) && Math.abs(y - h / 2) < h * 0.36) continue; // behind the panel
      s.stroke(`M${pt(x - g / 2, y)}Q${pt(x, y - g * 0.42)} ${pt(x + g / 2, y)}Q${pt(x, y + g * 0.42)} ${pt(x - g / 2, y)}Z`, "#FFFFFF", m * 0.0022, 0.55);
      s.fill(range(6).map((k) => petal(x, y, (PI * k) / 3, 0, g * 0.15, 0.36)).join(""), "#FFFFFF", 0.8);
    }
    const [px, py] = [w * s.by(0.1, 0.23, 0.13), h * s.by(0.09, 0.1, 0.1)];
    const [pw, ph] = [w - 2 * px, h - 2 * py];
    const nx = Math.round(pw / (m * 0.07)), ny = Math.round(ph / (m * 0.07)), ux = pw / nx, uy = ph / ny;
    let d = rect(px, py, pw, ph); range(nx).forEach((i) => { for (const y of [py, py + ph]) d += circle(px + ux * (i + 0.5), y, ux / 2); }); range(ny).forEach((i) => { for (const x of [px, px + pw]) d += circle(x, py + uy * (i + 0.5), uy / 2); });
    s.fill(d, "#FFFFFF");
    const eye: string[] = []; range(nx).forEach((i) => { for (const y of [py - ux * 0.08, py + ph + ux * 0.08]) eye.push(circle(px + ux * (i + 0.5), y, ux * 0.13)); }); range(ny).forEach((i) => { for (const x of [px - uy * 0.08, px + pw + uy * 0.08]) eye.push(circle(x, py + uy * (i + 0.5), uy * 0.13)); }); s.fill(eye.join(""), "#BFDDD6");
    s.add({ d: rect(px + m * 0.035, py + m * 0.035, pw - m * 0.07, ph - m * 0.07), stroke: "#7FB3A7", width: m * 0.003, dash: [m * 0.012, m * 0.008] });
    const sp = M.sprig(["#A9D0C6", "#C9E3DC"], "long", "#8FBFB3"), f = M.flower(["#D9EDE8", "#A9D0C6", "#FFFFFF"], 8, 24);
    for (const [x, y, rot] of [[px + m * 0.13, py + m * 0.13, 2.36], [w - px - m * 0.13, py + m * 0.13, -2.36], [px + m * 0.13, h - py - m * 0.13, 0.78], [w - px - m * 0.13, h - py - m * 0.13, -0.78]]) { s.put(sp, x, y, m * 0.07, { rot: rot + 0.8 }); s.put(sp, x, y, m * 0.07, { rot: rot - 0.8 }); s.put(f, x, y, m * 0.1, { rot }); }
    return s.done([0.19, 0.17, 0.19, 0.17], [0.31, 0.17, 0.31, 0.17], [0.22, 0.19, 0.22, 0.19]);
  },

  henna: (s) => {
    const { w, h, m } = s;
    s.flat("#F4E2C8");
    s.grad(rect(0, 0, w, h), { at: [w / 2, h / 2, Math.max(w, h) * 0.7], stops: [[0, "#FBF0DE"], [1, "#EBCFA8"]] });
    const c = "#7B3416";
    const pa = M.paisley(c, "#EBCFA8"), man = mandala(c);
    const corner = (x: number, y: number, a: number, k: number) => {
      const p = (r: number, q: number) => polar(w * x, h * y, m * r * k, a + q);
      s.put(man, w * x, h * y, m * 0.78 * k, { anim: "spin" });
      ([[0.52, -0.62, 0.24], [0.56, 0, 0.27], [0.52, 0.62, 0.24]] as const).forEach(([r, q, z], i) => s.put(pa, ...p(r, q), m * z * k, { rot: a + q + PI / 2 + 0.25, flip: i === 2 }));
      for (const q of [-0.33, 0.33]) { const v = M.sprig([c], "fern", c); s.put(v, ...p(0.62, q), m * 0.09 * k, { rot: a + q + PI / 2 }); }
      s.fill(range(17).map((i) => circle(...p(0.45, -0.8 + i * 0.1), m * 0.006 * k)).join(""), c);
    };
    const k = s.by(0.92, 0.8, 0.68);
    corner(0, 0, PI / 4 + s.by(0.1, -0.1), k); corner(1, 1, -PI * 0.75 + s.by(0.1, -0.1), k);
    if (s.wide) { corner(1, 0, PI * 0.75 + 0.1, 0.55); corner(0, 1, -PI / 4 + 0.1, 0.55); }
    return s.done([0.12, 0.25, 0.12, 0.25], [0.3, 0.12, 0.3, 0.12], [0.2, 0.24, 0.2, 0.24]);
  },

  popart: (s) => {
    const { w, h, m } = s;
    s.flat("#FFE24B");
    const cx = w / 2, cy = h * s.by(0.45, 0.5);
    range(20).forEach((i) => { const a = (PI * 2 * i) / 20; s.fill(poly([cx, cy], polar(cx, cy, h * 1.4, a - 0.08), polar(cx, cy, h * 1.4, a + 0.08)), "#FFC400"); });
    const dots = (x0: number, y0: number, dir: [number, number], c: string) => { let d = ""; const g = m * 0.034; for (let i = 0; i < 17; i++) for (let j = 0; j < 17; j++) { const q = 1 - (i + j) / 17; if (q > 0.05) d += circle(x0 + dir[0] * (i * g + (j % 2) * g * 0.5), y0 + dir[1] * j * g, g * 0.62 * q); } s.fill(d, c); };
    dots(0, 0, [1, 1], "#FF3D7F"); dots(w, h, [-1, -1], "#00B2E3"); 
    const boom = (rx: number, ry: number, k: number, c: string, st: string) => { const p = range(k * 2).map((i) => { const a = (PI * i) / k; const q = i % 2 ? 0.86 : 1 + ((i * 7) % 5) * 0.022; const e = 3.2; const f = (Math.abs(Math.cos(a)) ** e + Math.abs(Math.sin(a)) ** e) ** (-1 / e); return [cx + Math.cos(a) * f * rx * q, cy + Math.sin(a) * f * ry * q] as const; }); s.add({ d: poly(...p.map(([x, y]) => [x + m * 0.018, y + m * 0.02] as const)), fill: "#151515" }, { d: poly(...p), fill: c, stroke: st, width: m * 0.011 }); };
    boom(w * s.by(0.47, 0.35, 0.44), h * s.by(0.39, 0.44, 0.42), s.by(16, 20, 16), "#FFFFFF", "#151515");
    const star = (x: number, y: number, z: number, c: string) => s.put({ w: 200, h: 200, shapes: [{ d: poly(...range(10).map((i) => polar(100, 100, i % 2 ? 42 : 94, -PI / 2 + (PI * i) / 5))), fill: c, stroke: "#151515", width: 9 }] }, x, y, z, { rot: x, anim: "float", delay: z % 3 });
    star(w * s.by(0.87, 0.9), h * s.by(0.09, 0.18), m * 0.16, "#00B2E3"); star(w * s.by(0.12, 0.1), h * s.by(0.88, 0.8), m * 0.18, "#FF3D7F"); star(w * s.by(0.3, 0.2), h * s.by(0.95, 0.92), m * 0.09, "#FFFFFF");
    s.put({ w: 200, h: 200, shapes: [{ d: M.heartPath(100, 96, 84), fill: "#FF3D3D", stroke: "#151515", width: 9 }, { d: "M52 66C56 50 66 44 76 46", stroke: "#FFFFFF", width: 10, round: true }] }, w * s.by(0.86, 0.9), h * s.by(0.9, 0.8), m * 0.22, { rot: 0.2, anim: "float" });
    return s.done([0.14, 0.17, 0.14, 0.21], [0.24, 0.16, 0.24, 0.16], [0.18, 0.2, 0.18, 0.2]);
  },

  pixel: (s) => {
    const { w, h, m } = s;
    const u = m * s.by(0.0205, 0.0165, 0.0165);
    ["#1B1340", "#2A1B5E", "#4B2A86", "#8A3F9E", "#E0689C", "#FFB07C"].forEach((c, i, all) => s.fill(rect(0, (h * i) / all.length, w, h / all.length + 1), c));
    const r = seeded(14);
    s.moving("twinkle", range(26).map((): Shape => ({ d: rect(Math.floor((r() * w) / u) * u, Math.floor((r() * h * 0.5) / u) * u, u * 0.7, u * 0.7), fill: "#FFFFFF" }))); 
    const moon = M.pixels(["..####..", ".######.", "###o####", "########", "#####o##", "########", ".######.", "..####.."], { "#": "#FFF3C4", o: "#F0D58A" });
    s.put(moon, w * s.by(0.84, 0.86), h * s.by(0.07, 0.14), u * 8);
    const heart = (a: string, b: string) => M.pixels([".##...##.", "####.####", "#o#######", "#o#######", "#########", ".#######.", "..#####..", "...###...", "....#...."], { "#": a, o: b });
    s.put(heart("#FF3D6E", "#FFC2D6"), w * s.by(0.12, 0.1), h * s.by(0.09, 0.2), u * 9, { anim: "float" }); s.put(heart("#FF8FB3", "#FFFFFF"), w * s.by(0.93, 0.93), h * s.by(0.24, 0.42), u * 5, { anim: "float", delay: 1 });
    const step = (y: number, amp: number, c: string, seed: number, k: number) => { const q = seeded(seed); let d = "", yy = y; for (let x = 0; x < w; x += u * k) { yy = Math.max(y - amp, Math.min(y + amp, yy + (q() > 0.5 ? u : -u) * 2)); d += rect(x, Math.round(yy / u) * u, u * k + 1, h); } s.fill(d, c); };
    step(h * s.by(0.8, 0.76), h * 0.04, "#5B2C7D", 5, 4); step(h * s.by(0.86, 0.84), h * 0.02, "#3A7D5C", 8, 5);
    const castle = M.pixels(["..r.....rr.....r..", ".rrr...rrrr...rrr.", "rrrrr.rrrrrr.rrrrr", ".www...wwww...www.", ".wyw...wyyw...wyw.", ".wwwwwwwwwwwwwwww.", ".wwwwwwwwwwwwwwww.", ".wywwyww..wwywwyw.", ".wwwwww.bb.wwwwww.", ".wwwwww.bb.wwwwww.", ".wwwwww.bb.wwwwww."].map((q) => q), { r: "#E63E6D", w: "#F4E4FF", y: "#FFC93C", b: "#5B2C7D" });
    s.put(castle, w * s.by(0.5, 0.5), h * s.by(0.845, 0.8), u * 18);
    const tree = M.pixels(["..gg..", ".gggg.", "gggggg", "gGgggg", "ggggGg", ".gggg.", "..bb..", "..bb.."], { g: "#54B374", G: "#8CE0A0", b: "#7A4A2B" });
    for (const [x, y] of s.by([[0.1, 0.885], [0.24, 0.905], [0.78, 0.9], [0.92, 0.88]], [[0.06, 0.82], [0.15, 0.86], [0.27, 0.85], [0.73, 0.85], [0.85, 0.86], [0.94, 0.82]])) s.put(tree, w * x, h * y, u * 6);
    s.fill(rect(0, h * 0.945, w, h), "#54B374"); s.fill(range(Math.ceil(w / (u * 3))).map((i) => rect(i * u * 3, h * 0.945, u * 1.5, u) + rect(i * u * 3 + u, h * 0.975, u, u)).join(""), "#2F8A55");
    return s.done([0.07, 0.15, 0.07, 0.27], [0.2, 0.1, 0.2, 0.36], [0.12, 0.12, 0.12, 0.34]);
  },
} satisfies Record<string, Draw>;

export type SceneId = keyof typeof draw;
export const isScene = (id: string): id is SceneId => id in draw;

/** The couple's initials set as a magazine's masthead. */
export function mast(s: Stage, c: string) {
  const { w, h, m, info } = s;
  const t = `${Array.from(info.g)[0] ?? ""}&${Array.from(info.b)[0] ?? ""}`.toUpperCase();
  s.text(t, w * s.by(0.5, 0.05, 0.5), h * s.by(0.19, 0.36, 0.29), m * s.by(0.36, 0.38, 0.3), `"Bodoni Moda", "Yatra One", serif`, c, { anchor: s.wide ? "start" : "middle" });
  const r = seeded(5); let d = ""; const [bx, by] = [w - m * s.by(0.25, 0.24, 0.24), h - m * 0.15];
  s.fill(rect(bx - m * 0.015, by - m * 0.015, m * 0.2, m * 0.11), "#FFFFFF");
  for (let p = 0; p < m * 0.165;) { const q = m * (0.002 + r() * 0.006); d += rect(bx + p, by, q, m * 0.08); p += q + m * (0.002 + r() * 0.005); }
  s.fill(d, "#1D1A16");
}

const EMPTY: SceneInfo = { g: "", b: "", day: "", month: "", year: "", city: "", headline: "" };
export function drawScene(id: SceneId, w: number, h: number, info: SceneInfo = EMPTY): Scene {
  return draw[id](new Stage(w, h, info));
}
