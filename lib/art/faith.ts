import { hills, PI, range, stars, swag } from "./kit";
import * as M from "./motifs";
import { bananaLeaves, circle, crescent, lantern, mandala, marigold, MARIGOLD, MARIGOLD_YELLOW, n, petal, polar, pt, starLattice, type Art, type Shape } from "./shapes";
import type { Scene, Stage } from "./stage";

/**
 * Scenes that borrow the places and objects of a tradition: its buildings,
 * flowers, lamps and cloth. A faith's own symbol is drawn only through
 * `symbol`, so a couple can leave it out.
 */
const { rect, rrect, poly, line, ellipse, dome, seeded } = M;
type Draw = (s: Stage) => Scene;
const symbol = (s: Stage, art: Art, x: number, y: number, width: number) => { if (!s.info.plain) s.put(art, x, y, width); };

/* ---------- symbols and objects ---------- */

export function khanda(c: string): Art {
  const side = (k: number) => `M${100 + k * 12} 178C${100 + k * 62} 168 ${100 + k * 92} 118 ${100 + k * 74} 52C${100 + k * 72} 100 ${100 + k * 56} 138 ${100 + k * 8} 160Z`;
  return { w: 200, h: 220, shapes: [
    { d: circle(100, 92, 42), stroke: c, width: 9 }, { d: side(1) + side(-1), fill: c },
    { d: "M100 4C116 26 112 44 107 56L111 150H89L93 56C88 44 84 26 100 4Z", fill: c }, { d: rect(78, 150, 44, 8) + rect(95, 156, 10, 34) + circle(100, 196, 9), fill: c },
    { d: line([100, 24], [100, 146]), stroke: "#FFFFFF", width: 2, opacity: 0.6 },
  ] };
}
export function starOfDavid(c: string, width = 9): Art {
  const t = (a: number) => poly(...range(3).map((i) => polar(100, 100, 88, a + (PI * 2 * i) / 3)));
  return { w: 200, h: 200, shapes: [{ d: t(-PI / 2), stroke: c, width }, { d: t(PI / 2), stroke: c, width }] };
}
export function dharmaWheel(c: string): Art {
  const s: Shape[] = [{ d: circle(100, 100, 78), stroke: c, width: 12 }, { d: circle(100, 100, 62), stroke: c, width: 3 }, { d: circle(100, 100, 20), stroke: c, width: 8 }, { d: circle(100, 100, 7), fill: c }];
  for (let i = 0; i < 8; i++) { const a = (PI * i) / 4; s.push({ d: line(polar(100, 100, 22, a), polar(100, 100, 74, a)), stroke: c, width: 7 }, { d: circle(...polar(100, 100, 90, a), 7), fill: c }); }
  return { w: 200, h: 200, shapes: s };
}
/** The open palm of ahimsa with its wheel. */
export function ahimsaHand(c: string, ground: string): Art {
  const s: Shape[] = [[58, 40, 74], [80, 22, 92], [102, 26, 88], [124, 46, 70]].map(([x, y, h]): Shape => ({ d: rrect(x, y, 19, h + 20, 9.5), fill: c }));
  s.push({ d: "M58 104C58 96 143 96 143 104V150C143 186 124 200 101 200C78 200 58 184 58 150Z", fill: c }, { d: "M60 150C44 140 34 122 28 106C24 94 40 90 46 100L62 124Z", fill: c }, { d: circle(101, 146, 27), stroke: ground, width: 4 });
  for (let i = 0; i < 12; i++) s.push({ d: line([101, 146], polar(101, 146, 26, (PI * i) / 6)), stroke: ground, width: 2 });
  return { w: 200, h: 210, shapes: s };
}
export function cross(c: string): Art {
  return { w: 120, h: 180, shapes: [{ d: rrect(50, 4, 20, 172, 3) + rrect(12, 48, 96, 20, 3), fill: c }] };
}
export function bell(c = "#D99A2B", dark = "#A86E16"): Art {
  return { w: 120, h: 170, shapes: [{ d: "M60 0V26", stroke: dark, width: 4 }, { d: circle(60, 30, 9), stroke: dark, width: 5 }, { d: "M60 38C88 40 92 74 94 104C95 120 104 126 110 136H10C16 126 25 120 26 104C28 74 32 40 60 38Z", fill: c }, { d: "M60 38C88 40 92 74 94 104C95 120 104 126 110 136H78C80 100 78 60 60 38Z", fill: dark, opacity: 0.5 }, { d: rect(24, 100, 72, 5), fill: dark }, { d: rrect(6, 134, 108, 10, 5), fill: dark }, { d: circle(60, 152, 11), fill: dark }] };
}
/** Brass pot with coconut and mango leaves. */
export function kalash(c = ["#E2A02C", "#B87614", "#C4342B"], mark = ""): Art {
  const s: Shape[] = [];
  for (const a of [-1.15, -0.75, -0.38, 0.38, 0.75, 1.15]) s.push({ d: petal(120, 112, -PI / 2 + a, 0, 92, 0.24), fill: Math.abs(a) > 0.7 ? "#3F7D3A" : "#5A9B48" });
  s.push({ d: "M120 10C146 28 154 66 146 104H94C86 66 94 28 120 10Z", fill: "#8A5A2B" }, { d: "M120 10C132 40 132 70 128 104H112C108 70 108 40 120 10Z", fill: "#A9743C" });
  s.push({ d: "M78 104H162L152 126H88Z", fill: c[0] }, { d: "M88 126H152C210 140 222 204 178 246C164 258 76 258 62 246C18 204 30 140 88 126Z", fill: c[0] }, { d: "M152 126C210 140 222 204 178 246C172 252 150 255 130 255C186 226 184 156 134 126Z", fill: c[1], opacity: 0.55 });
  s.push({ d: "M36 176C80 192 160 192 204 176L206 190C160 206 80 206 34 190Z", fill: c[2] }, { d: "M80 254H160L172 274H68Z", fill: c[1] }, { d: ellipse(70, 160, 9, 20), fill: "#FFFFFF", opacity: 0.4 });
  for (let i = 0; i < 9; i++) s.push({ d: circle(48 + i * 18, 186 + Math.sin((i / 8) * PI) * 8, 3.4), fill: "#FFF2C9" });
  if (mark) s.push({ d: "", fill: c[2], text: { s: mark, x: 120, y: 240, size: 38, font: `"Yatra One", serif` } });
  return { w: 240, h: 280, shapes: s };
}
/** Curved temple spire on a pillared hall; base at the bottom of the box. */
export function shikhara(c: string[], flag: string): Art {
  const s: Shape[] = [];
  const tower = (x: number, y: number, w: number, h: number, fill: string, rib: string) => {
    const side = (k: number) => `C${pt(x + k * w * 0.5, y - h * 0.45)} ${pt(x + k * w * 0.3, y - h * 0.8)}`;
    s.push({ d: `M${pt(x - w / 2, y)}${side(-1)} ${pt(x - w * 0.12, y - h)}H${n(x + w * 0.12)}C${pt(x + w * 0.3, y - h * 0.8)} ${pt(x + w * 0.5, y - h * 0.45)} ${pt(x + w / 2, y)}Z`, fill });
    for (let i = 1; i < 9; i++) { const t = i / 9; const q = w * (0.5 - 0.36 * t ** 2.1); s.push({ d: line([x - q, y - h * t], [x + q, y - h * t]), stroke: rib, width: 2.4 }); }
    s.push({ d: `M${pt(x - w * 0.12, y)}C${pt(x - w * 0.12, y - h * 0.5)} ${pt(x - w * 0.07, y - h * 0.8)} ${pt(x - w * 0.04, y - h)}H${n(x + w * 0.04)}C${pt(x + w * 0.07, y - h * 0.8)} ${pt(x + w * 0.12, y - h * 0.5)} ${pt(x + w * 0.12, y)}Z`, fill: rib, opacity: 0.55 });
    s.push({ d: ellipse(x, y - h - w * 0.03, w * 0.19, w * 0.06), fill: rib }, { d: `M${pt(x - w * 0.07, y - h - w * 0.08)}Q${pt(x, y - h - w * 0.36)} ${pt(x + w * 0.07, y - h - w * 0.08)}Z`, fill: "#F2B632" });
  };
  tower(150, 330, 120, 150, c[1], c[2]); tower(450, 330, 120, 150, c[1], c[2]); tower(300, 330, 200, 270, c[0], c[2]);
  s.push({ d: "M300 34V-26", stroke: c[2], width: 4 }, { d: "M302 -26L356 -12L302 4Z", fill: flag });
  s.push({ d: rect(70, 328, 460, 18), fill: c[2] }, { d: rect(84, 346, 432, 94), fill: c[1] });
  for (let i = 0; i < 7; i++) s.push({ d: rect(92 + i * 66, 346, 20, 94), fill: c[0] }, { d: rect(87 + i * 66, 346, 30, 8), fill: c[2] });
  s.push({ d: "M268 440V390C268 366 332 366 332 390V440Z", fill: "#FFD27A" }, { d: rect(54, 440, 492, 12) + rect(38, 452, 524, 12), fill: c[2] });
  return { w: 600, h: 464, shapes: s };
}
function minaret(x: number, base: number, h: number, q: number): string {
  return rect(x - q * 0.5, base - h, q, h) + rect(x - q * 0.85, base - h * 0.62, q * 1.7, q * 0.32) + rect(x - q * 0.9, base - h, q * 1.8, q * 0.35) + rect(x - q * 0.42, base - h - q * 1.1, q * 0.84, q * 1.1) + dome(x, base - h - q * 1.05, q * 0.62);
}
const candle = (s: Stage, x: number, y: number, z: number, d: number) => {
  s.glow(x, y - z * 1.25, z * 1.1, "#FFC45E", "77");
  s.fill(rect(x - z * 0.13, y - z, z * 0.26, z), "#FFF6E3"); s.fill(rect(x + z * 0.03, y - z, z * 0.1, z), "#EBD8B6");
  s.moving("twinkle", [{ d: `M${pt(x, y - z * 1.62)}C${pt(x + z * 0.2, y - z * 1.25)} ${pt(x + z * 0.12, y - z * 1.04)} ${pt(x, y - z * 1.04)}C${pt(x - z * 0.12, y - z * 1.04)} ${pt(x - z * 0.2, y - z * 1.25)} ${pt(x, y - z * 1.62)}Z`, fill: "#FFB93D" }], d);
};
const lampAt = (s: Stage, x: number, y: number, z: number, d: number) => {
  s.glow(x, y - z * 0.5, z * 1.6, "#FFB648", "66");
  s.fill(`M${pt(x - z * 0.62, y)}Q${pt(x, y + z * 0.95)} ${pt(x + z * 0.62, y)}Z`, "#B5482A"); s.fill(ellipse(x, y, z * 0.62, z * 0.12), "#E07A3F");
  s.moving("twinkle", [{ d: `M${pt(x, y - z)}C${pt(x + z * 0.34, y - z * 0.4)} ${pt(x + z * 0.2, y)} ${pt(x, y)}C${pt(x - z * 0.2, y)} ${pt(x - z * 0.34, y - z * 0.4)} ${pt(x, y - z)}Z`, fill: "#FFD98A" }], d);
};
/** Marigold rope with drops, along the top edge. */
function rope(s: Stage, y: number, count: number, sag: number, bead: number, tones = [MARIGOLD, MARIGOLD_YELLOW]) {
  const u = s.w / count;
  range(count).forEach((i) => swag(i * u, y, (i + 1) * u, y, sag, Math.round(u / (bead * 1.5))).at.forEach(([x, q], k) => s.add(...marigold(x, q, bead, tones[k % 2]))));
  range(count + 1).forEach((i) => range(4).forEach((k) => s.add(...marigold(i * u, y + k * bead * 1.8, bead * 1.05, tones[(k + 1) % 2]))));
}
function dove(c: string): Art {
  return { w: 200, h: 140, shapes: [{ d: "M12 78C40 70 58 60 74 62C70 34 84 12 112 2C108 24 116 42 126 56C140 50 156 52 166 62L190 66L168 76C160 100 132 114 104 108C86 104 76 96 66 90C48 98 28 96 12 78Z", fill: c }, { d: "M112 2C108 24 116 42 126 56C116 70 98 74 84 70C92 52 98 24 112 2Z", fill: "#DCE6EE", opacity: 0.8 }, { d: circle(158, 64, 3), fill: "#33475A" }] };
}
export function lily(c: string[], leaf: string): Art {
  const s: Shape[] = [{ d: "M100 380C96 300 104 220 100 130", stroke: leaf, width: 6 }, { d: petal(100, 330, -1.1, 0, 120, 0.14), fill: leaf }, { d: petal(100, 290, -2.1, 0, 130, 0.14), fill: leaf }];
  for (const a of [-1.15, 1.15, -0.62, 0.62, 0]) s.push({ d: petal(100, 142, -PI / 2 + a, 0, a ? 116 : 124, 0.25), fill: Math.abs(a) > 1 ? c[1] : c[0] }, { d: line([100, 142], polar(100, 142, 92, -PI / 2 + a)), stroke: c[1], width: 2 });
  for (const a of [-0.4, -0.14, 0.14, 0.4]) { const p = polar(100, 142, 66, -PI / 2 + a); s.push({ d: line([100, 140], p), stroke: "#B9C27A", width: 2.4 }, { d: ellipse(p[0], p[1], 5, 3.4), fill: "#E09A2B" }); }
  return { w: 200, h: 380, shapes: s };
}
export function bodhiLeaf(c: string, vein: string): Art {
  const s: Shape[] = [{ d: "M100 0V44", stroke: vein, width: 4 }, { d: "M100 48C132 20 186 50 178 110C172 156 122 176 104 214C102 226 101 240 100 262C99 240 98 226 96 214C78 176 28 156 22 110C14 50 68 20 100 48Z", fill: c }, { d: "M100 48V236", stroke: vein, width: 2.6 }];
  for (let i = 0; i < 5; i++) for (const k of [-1, 1]) s.push({ d: `M100 ${84 + i * 24}Q${100 + k * 30} ${74 + i * 24} ${100 + k * (62 - i * 9)} ${60 + i * 26}`, stroke: vein, width: 1.6 });
  return { w: 200, h: 264, shapes: s };
}
export function pomegranate(c = ["#C1272D", "#8E1A22", "#F4A6A0"]): Art {
  const s: Shape[] = [{ d: "M78 40L70 8L88 24L100 2L112 24L130 8L122 40Z", fill: c[1] }, { d: circle(100, 116, 80), fill: c[0] }, { d: "M100 36A80 80 0 0 1 100 196C150 170 150 66 100 36Z", fill: c[1], opacity: 0.55 }, { d: "M62 92C80 70 120 74 134 98C146 130 124 162 98 160C68 158 48 122 62 92Z", fill: "#FBE3C8" }];
  for (const [x, y] of [[80, 98], [98, 90], [116, 100], [74, 118], [92, 112], [110, 118], [126, 118], [84, 136], [102, 132], [118, 138], [96, 150]]) s.push({ d: ellipse(x, y, 8, 9), fill: c[0] }, { d: circle(x - 2, y - 3, 2), fill: c[2] });
  return { w: 200, h: 200, shapes: s };
}
export function olive(leaf: string[], fruit: string): Art {
  const g = M.sprig(leaf, "long", "#6B6A45");
  return { ...g, shapes: [...g.shapes, ...[[36, 330], [88, 270], [34, 220], [84, 160]].flatMap(([x, y]): Shape[] => [{ d: ellipse(x, y, 9, 13), fill: fruit }, { d: ellipse(x - 3, y - 4, 2.4, 4), fill: "#FFFFFF", opacity: 0.5 }])] };
}
/** Silver fire urn on its stand. */
export function fireUrn(metal: string[], hot = ["#F0672B", "#FFB52E", "#FFE9A0"]): Art {
  const flame = (k: number, fill: string): Shape => ({ d: `M100 ${132 - 122 * k}C${100 + 14 * k} ${132 - 84 * k} ${100 + 50 * k} ${132 - 66 * k} ${100 + 40 * k} ${132 - 26 * k}C${100 + 34 * k} 134 ${100 - 34 * k} 134 ${100 - 40 * k} ${132 - 26 * k}C${100 - 50 * k} ${132 - 60 * k} ${100 - 16 * k} ${132 - 70 * k} 100 ${132 - 122 * k}Z`, fill });
  return { w: 200, h: 290, shapes: [flame(1, hot[0]), flame(0.7, hot[1]), flame(0.4, hot[2]), { d: rrect(28, 128, 144, 14, 6), fill: metal[1] }, { d: "M38 142H162C160 188 134 206 116 212H84C66 206 40 188 38 142Z", fill: metal[0] }, { d: "M130 142H162C160 188 134 206 116 212H104C126 196 132 170 130 142Z", fill: metal[1], opacity: 0.6 }, { d: rect(90, 210, 20, 34) + ellipse(100, 226, 18, 6), fill: metal[1] }, { d: "M60 262C66 244 134 244 140 262L150 280H50Z", fill: metal[0] }, ...range(7).map((i): Shape => ({ d: circle(52 + i * 16, 158, 3.4), fill: metal[1] }))] };
}

/* ---------- scenes ---------- */

export const faith = {
  templebells: (s) => {
    const { w, h, m } = s;
    s.sky([0, "#FBB25A"], [0.5, "#FFD997"], [1, "#FFF1CF"]);
    const g = h * s.by(0.93, 0.92), tw = Math.min(m * s.by(1.02, 0.6, 0.56), h * s.by(0.42, 0.46, 0.44)), top = g - tw * 0.773;
    s.glow(w / 2, top + tw * 0.3, m * 0.62, "#FFFFFF", "BB"); s.fill(circle(w / 2, top + tw * 0.3, tw * 0.37), "#F4703A", 0.9);
    if (s.wide) { s.put(M.palmLeaf(["#7A8F45", "#93A859"]), w * 0.08, h * 0.72, m * 0.24, { anim: "sway" }); s.put(M.palmLeaf(["#7A8F45", "#93A859"]), w * 0.92, h * 0.72, m * 0.24, { flip: true, anim: "sway" }); }
    s.put(shikhara(["#C9512E", "#B24325", "#8A2C1A"], "#F28C1E"), w / 2, g - tw * 0.386, tw);
    if (!s.info.plain) s.text("ॐ", w / 2, h * s.by(0.1, 0.12, 0.1), m * s.by(0.13, 0.1, 0.075), `"Yatra One", serif`, "#A32A14");
    s.fill(rect(0, g, w, h - g), "#7A2417");
    range(s.by(7, 15, 9)).forEach((i, _k, a) => lampAt(s, (w * (i + 0.5)) / a.length, g + (h - g) * 0.5, m * 0.03, i * 0.4));
    s.fill(rect(0, 0, w, m * 0.014), "#8A2C1A");
    const b = bell(); const xs = s.by([0.08, 0.2, 0.8, 0.92], [0.05, 0.12, 0.19, 0.81, 0.88, 0.95], [0.07, 0.17, 0.83, 0.93]);
    xs.forEach((x, i) => { const z = m * s.by(0.105, 0.1, 0.085), y = h * (0.045 + ((i * 2) % 3) * 0.035); s.stroke(line([w * x, 0], [w * x, y]), "#8A2C1A", m * 0.003); s.put(b, w * x, y + z * 0.7, z, { anim: "swing", delay: -i }); });
    return s.done([0.12, 0.13, 0.12, 0.43], [0.24, s.info.plain ? 0.06 : 0.14, 0.24, 0.5], [0.2, s.info.plain ? 0.05 : 0.12, 0.2, 0.5]);
  },
  kalash: (s) => {
    const { w, h, m } = s;
    s.grad(rect(0, 0, w, h), { at: [w / 2, h * 0.45, Math.max(w, h) * 0.7], stops: [[0, "#FFE58A"], [1, "#F7B92B"]] });
    s.put(mandala("#C4342B"), w / 2, h * s.by(0.46, 0.5), m * s.by(1.2, 1.05), { o: 0.12, anim: "spin" });
    const u = w / s.by(8, 20, 11);
    range(Math.ceil(w / u)).forEach((i) => { const x = (i + 0.5) * u; s.moving("swing", [0, -0.35, 0.35].map((a): Shape => ({ d: petal(x, 0, PI / 2 + a, 0, u * 1.35, 0.2), fill: a ? "#3F7D3A" : "#5A9B48" })), -(i % 4)); });
    rope(s, 0, s.by(4, 8, 5), m * 0.05, m * 0.016);
    const g = h * s.by(0.93, 0.93);
    if (!s.tall) for (const f of [false, true]) s.put(bananaLeaves(), f ? w * 0.94 : w * 0.06, h * 0.42, m * 0.42, { flip: f, o: 0.95 });
    s.fill(rect(0, g, w, h - g), "#C4342B"); s.fill(range(Math.ceil(w / (m * 0.05))).map((i) => circle(i * m * 0.05, g, m * 0.012)).join(""), "#FFF2C9");
    const k = kalash(undefined, s.info.plain ? "" : "श्री"), z = m * s.by(0.36, 0.34, 0.28);
    s.put(k, w * s.by(0.5, 0.13, 0.5), g - z * 0.56, z); if (s.wide) s.put(k, w * 0.87, g - z * 0.56, z);
    const xs = s.by([0.1, 0.24, 0.76, 0.9], [0.32, 0.44, 0.56, 0.68], [0.1, 0.26, 0.74, 0.9]);
    xs.forEach((x, i) => { lampAt(s, w * x, g - m * 0.02, m * 0.05, i); });
    return s.done([0.1, 0.18, 0.1, 0.34], [0.28, 0.19, 0.28, 0.17], [0.16, 0.18, 0.16, 0.42]);
  },
  minaret: (s) => {
    const { w, h, m } = s;
    s.sky([0, "#071F3A"], [0.5, "#0F4C5C"], [0.8, "#2A9D8F"], [1, "#E9D8A6"]);
    stars(s, 70, "#FFF6DA", h * 0.55, 23);
    const g = h * s.by(0.92, 0.9), z = Math.min(m * s.by(1, 0.62, 0.62), h * 0.48), cx = w / 2;
    symbol(s, crescent("#FFE7B3"), w * s.by(0.8, 0.84), h * s.by(0.1, 0.17), m * s.by(0.2, 0.2));
    s.glow(cx, g - z * 0.2, z * 0.7, "#FFE7B3", "55");
    const far = "#13616A", near = "#06283A";
    s.fill(minaret(cx - z * 0.72, g, z * 0.42, z * 0.045) + minaret(cx + z * 0.72, g, z * 0.42, z * 0.045) + dome(cx - z * 0.52, g - z * 0.12, z * 0.12) + dome(cx + z * 0.52, g - z * 0.12, z * 0.12) + rect(cx - z * 0.75, g - z * 0.13, z * 1.5, z * 0.13), far);
    s.fill(minaret(cx - z * 0.42, g, z * 0.56, z * 0.055) + minaret(cx + z * 0.42, g, z * 0.56, z * 0.055) + dome(cx, g - z * 0.26, z * 0.19) + dome(cx - z * 0.25, g - z * 0.2, z * 0.085) + dome(cx + z * 0.25, g - z * 0.2, z * 0.085) + rect(cx - z * 0.4, g - z * 0.21, z * 0.8, z * 0.21) + rect(cx - z * 0.16, g - z * 0.27, z * 0.32, z * 0.1), near);
    range(5).forEach((i) => { const x = cx + (i - 2) * z * 0.145, q = i === 2 ? z * 0.055 : z * 0.042, t = i === 2 ? z * 0.16 : z * 0.12; s.fill(`M${pt(x - q, g)}V${n(g - t * 0.6)}C${pt(x - q, g - t * 0.85)} ${pt(x, g - t * 0.9)} ${pt(x, g - t)}C${pt(x, g - t * 0.9)} ${pt(x + q, g - t * 0.85)} ${pt(x + q, g - t * 0.6)}V${n(g)}Z`, "#FFD98A"); });
    s.fill(rect(0, g, w, h - g), "#06283A"); s.moving("drift", range(14).map((i): Shape => ({ d: `M${pt(w * ((i * 0.37) % 0.9), g + (h - g) * (0.15 + ((i * 0.29) % 0.8)))}h${n(m * 0.1)}`, stroke: "#E9D8A6", width: m * 0.003, opacity: 0.5, round: true })));
    const l = lantern("#E9C46A");
    for (const [x, len, k] of s.by<number[][]>([[0.08, 0.2, 0.12], [0.22, 0.09, 0.09], [0.93, 0.3, 0.1]], [[0.07, 0.34, 0.16], [0.16, 0.18, 0.12], [0.94, 0.46, 0.14]])) { s.stroke(line([w * x, 0], [w * x, h * len]), "#E9C46A", m * 0.0025); s.glow(w * x, h * len + m * k * 0.9, m * k, "#FFD98A", "66"); s.put(l, w * x, h * len + (m * k * l.h) / l.w / 2, m * k, { anim: "float", delay: x * 5 }); }
    return s.done([0.12, 0.13, 0.12, 0.43], [0.24, 0.07, 0.24, 0.5], [0.2, 0.06, 0.2, 0.5]);
  },
  noorgeometry: (s) => {
    const { w, h, m } = s;
    s.flat("#0F5257");
    const u = m * s.by(1.1, 0.95), q = starLattice("#E9C46A"), v = (u * q.h) / q.w;
    for (let y = v / 2; y < h + v / 2; y += v) for (let x = u / 2; x < w + u / 2; x += u) s.put(q, x, y, u);
    const bw = w * s.by(0.84, 0.54, 0.76), y = h * s.by(0.11, 0.09);
    // The arch keeps its curve; only its legs stretch.
    const arch = (i: number) => { const a = bw / 2 - i, t = y + i * 1.2, sh = t + a * s.by(0.72, 0.5, 0.5); return `M${pt(w / 2 - a, h - i)}V${n(sh)}C${pt(w / 2 - a, sh - a * 0.34)} ${pt(w / 2 - a * 0.35, sh - a * 0.4)} ${pt(w / 2, t)}C${pt(w / 2 + a * 0.35, sh - a * 0.4)} ${pt(w / 2 + a, sh - a * 0.34)} ${pt(w / 2 + a, sh)}V${n(h - i)}Z`; };
    s.fill(arch(-m * 0.02), "#E9C46A"); s.fill(arch(0), "#FBF6E9"); s.stroke(arch(m * 0.022), "#C99B3B", m * 0.003, 1, false);
    symbol(s, crescent("#C99B3B"), w / 2, y + m * s.by(0.13, 0.1), m * 0.07);
    const l = lantern("#C99B3B"); for (const f of [-1, 1]) { const lx = w / 2 + f * bw * 0.36, ly = y + bw * s.by(0.3, 0.2, 0.22); s.stroke(line([lx, ly], [lx, ly + m * 0.04]), "#C99B3B", m * 0.0025); s.put(l, lx, ly + m * 0.04 + (m * 0.08 * l.h) / l.w / 2, m * 0.08, { anim: "swing", delay: f }); }
    const r = M.rose(["#1D7A74", "#2A9D8F", "#7CC6BC", "#CDEAE4"]), sp = M.sprig(["#2A9D8F", "#0F5257"], "long", "#0F5257");
    for (const f of [-1, 1]) { const bx = w / 2 + f * bw * 0.4; s.put(sp, bx - f * m * 0.05, h - m * 0.17, m * 0.07, { rot: -f * 0.6 }); s.put(sp, bx, h - m * 0.2, m * 0.07, { rot: f * 0.1 }); s.put(r, bx, h - m * 0.05, m * 0.17); s.put(r, bx - f * m * 0.12, h - m * 0.02, m * 0.11); }
    return s.done([0.17, 0.27, 0.17, 0.15], [0.31, 0.27, 0.31, 0.15], [0.23, 0.25, 0.23, 0.14]);
  },
  goldenwater: (s) => {
    const { w, h, m } = s;
    s.sky([0, "#1A1440"], [0.45, "#5B2C6F"], [0.75, "#E07A3F"], [1, "#FBC15E"]);
    stars(s, 60, "#FFF1D0", h * 0.4, 44);
    const g = h * s.by(0.8, 0.83, 0.82), z = Math.min(m * s.by(0.86, 0.6, 0.56), h * s.by(0.385, 0.4)), cx = w / 2;
    symbol(s, khanda("#FFD66B"), cx, h * s.by(0.09, 0.1, 0.08), m * s.by(0.12, 0.1, 0.08));
    s.glow(cx, g - z * 0.2, z * 0.8, "#FFD66B", "88");
    // Long low colonnade behind, then the golden hall on its island.
    let far = rect(0, g - z * 0.12, w, z * 0.12); for (let x = z * 0.1; x < w; x += z * 0.26) far += dome(x, g - z * 0.12, z * 0.035); s.fill(far, "#F3D9B1", 0.9);
    s.fill(range(Math.ceil(w / (z * 0.075))).map((i) => { const x = i * z * 0.075; return `M${pt(x, g)}V${n(g - z * 0.05)}a${n(z * 0.02)} ${n(z * 0.02)} 0 0 1 ${n(z * 0.04)} 0V${n(g)}Z`; }).join(""), "#9C5B4A", 0.7);
    const hall = (k: number) => { const y = (v: number) => g - k * z * v; const G = "#F2B632", D = "#C98312"; s.fill(rect(cx - z * 0.3, Math.min(y(0.2), y(0)), z * 0.6, z * 0.2), G); s.fill(rect(cx - z * 0.24, Math.min(y(0.34), y(0.2)), z * 0.48, z * 0.14), "#FFCE57"); s.fill([0.2, 0.34].map((v) => rect(cx - z * (v > 0.3 ? 0.27 : 0.33), Math.min(y(v), y(v + 0.018)), z * (v > 0.3 ? 0.54 : 0.66), z * 0.018)).join(""), D); s.fill(range(5).map((i) => rrect(cx - z * 0.26 + i * z * 0.112, Math.min(y(0.15), y(0.01)), z * 0.07, z * 0.14, z * 0.035)).join("") + range(5).map((i) => rrect(cx - z * 0.2 + i * z * 0.086, Math.min(y(0.31), y(0.22)), z * 0.05, z * 0.09, z * 0.02)).join(""), "#8A3F1D"); };
    hall(1);
    s.fill(dome(cx, g - z * 0.36, z * 0.13), "#FFCE57"); s.fill([-0.22, 0.22].map((v) => dome(cx + v * z, g - z * 0.36, z * 0.045)).join("") + [-0.29, 0.29].map((v) => dome(cx + v * z, g - z * 0.22, z * 0.035)).join(""), "#F2B632");
    s.grad(rect(0, g, w, h - g), { to: [0, g, 0, h], stops: [[0, "#C76A43"], [0.5, "#5B2C6F"], [1, "#1A1440"]] });
    const mark = s.groups.length; s.groups.push({ shapes: [], o: 1 }); hall(-0.8); s.groups.splice(mark).forEach((q) => s.groups.push({ ...q, o: 0.35 }));
    s.fill(rect(cx - z * 0.42, g - z * 0.012, z * 0.84, z * 0.035), "#FFF1D6");
    const r = seeded(12); s.moving("drift", range(34).map((): Shape => ({ d: `M${pt(r() * w, g + (0.08 + r() * 0.9) * (h - g))}h${n(m * (0.04 + r() * 0.12))}`, stroke: "#FFD98A", width: m * 0.004, opacity: 0.25 + r() * 0.4, round: true })));
    range(s.by(5, 9, 6)).forEach((i, _k, a) => lampAt(s, (w * (i + 0.5)) / a.length, h * (0.93 + (i % 2) * 0.03), m * 0.03, i * 0.6));
    return s.done([0.1, 0.2, 0.1, 0.52].map((v, i) => (i === 1 && s.info.plain ? 0.1 : i === 3 ? 0.47 : v)) as [number, number, number, number], [0.24, 0.19, 0.24, 0.46], [0.18, 0.16, 0.18, 0.46]);
  },
  kesri: (s) => {
    const { w, h, m } = s;
    s.sky([0, "#CDE8F6"], [0.6, "#FFF3D6"], [1, "#FFE08A"]);
    s.fill(circle(w * s.by(0.5, 0.5), h * s.by(0.74, 0.78), m * s.by(0.26, 0.28)), "#FFC94D");
    const y = h * s.by(0.76, 0.76);
    ["#E9C531", "#D9AC1E", "#7E9A3B"].forEach((c, i) => s.fill(hills(s, y + (h - y) * i * 0.3, m * 0.03, 3, i + 5), c));
    const r = seeded(61); const st = M.sprig(["#6E8F3A", "#87A84B"], "fern", "#6E8F3A");
    range(s.by(15, 34, 19)).forEach((i, _k, a) => { const x = (w * (i + r())) / a.length, z = m * (0.05 + r() * 0.03), b = h * (0.99 + r() * 0.05); s.put(st, x, b - z * 1.7, z, { anim: "sway", delay: r() * 4 }); s.add(...range(9).map((): Shape => ({ d: circle(x + (r() - 0.5) * z * 1.3, b - z * (2.6 + r() * 1.3), z * 0.16), fill: r() > 0.4 ? "#FFD21F" : "#F7B500" }))); });
    const pole = (x: number, top: number, z: number, f: number, d: number) => {
      s.stroke(line([w * x, h * top], [w * x, h * 0.95]), "#E07A1E", m * 0.012); s.stroke(line([w * x, h * top], [w * x, h * 0.95]), "#F59B3A", m * 0.005); s.fill(circle(w * x, h * top, m * 0.012), "#C99B3B");
      const [X, Y] = [w * x, h * top + m * 0.02];
      s.moving("sway", [{ d: `M${pt(X, Y)}C${pt(X + f * z * 0.4, Y - z * 0.05)} ${pt(X + f * z * 0.6, Y + z * 0.34)} ${pt(X + f * z, Y + z * 0.36)}C${pt(X + f * z * 0.6, Y + z * 0.46)} ${pt(X + f * z * 0.4, Y + z * 0.62)} ${pt(X, Y + z * 0.7)}Z`, fill: "#F28C1E" }, { d: `M${pt(X, Y + z * 0.5)}C${pt(X + f * z * 0.4, Y + z * 0.42)} ${pt(X + f * z * 0.6, Y + z * 0.4)} ${pt(X + f * z, Y + z * 0.36)}C${pt(X + f * z * 0.6, Y + z * 0.46)} ${pt(X + f * z * 0.4, Y + z * 0.62)} ${pt(X, Y + z * 0.7)}Z`, fill: "#D9720E" }], d);
      symbol(s, khanda("#1F3E7A"), X + f * z * 0.27, Y + z * 0.32, z * 0.28);
    };
    pole(s.by(0.08, 0.1, 0.07), s.by(0.07, 0.12), m * s.by(0.27, 0.3, 0.18), 1, 0); pole(s.by(0.93, 0.9, 0.93), s.by(0.63, 0.22, 0.4), m * s.by(0.2, 0.26, 0.17), -1, 2);
    for (const [x, b, z] of [[0.7, 0.06, 0.07], [0.8, 0.09, 0.05], [0.62, 0.1, 0.04]]) s.put(M.bird("#6B7F93"), w * x, h * b, m * z, { anim: "float" });
    return s.done([0.13, 0.22, 0.13, 0.28], [0.32, 0.08, 0.3, 0.32], [0.26, 0.1, 0.26, 0.28]);
  },
  whitechapel: (s) => {
    const { w, h, m } = s;
    s.sky([0, "#BFD8E6"], [0.6, "#EAF3F3"], [1, "#FBF4E6"]);
    for (const [x, y, z] of [[0.12, 0.12, 0.4], [0.9, 0.2, 0.44], [0.75, 0.5, 0.34]]) s.put(M.cloud("#FFFFFF", 0.85), w * x, h * y, m * z, { anim: "drift", delay: x * 6 });
    const g = h * s.by(0.84, 0.82), z = Math.min(m * s.by(0.5, 0.42, 0.36), h * s.by(0.19, 0.2)), cx = w * s.by(0.5, 0.5);
    s.fill(hills(s, h * s.by(0.76, 0.72), h * 0.04, 3, 8), "#C3D3BC"); s.fill(`M0 ${n(h)}V${n(g + h * 0.03)}Q${pt(cx, g - h * 0.05)} ${pt(w, g + h * 0.03)}V${n(h)}Z`, "#9DB693");
    s.fill(poly([cx - z * 0.44, g], [cx - z * 0.44, g - z * 0.42], [cx, g - z * 0.74], [cx + z * 0.44, g - z * 0.42], [cx + z * 0.44, g]), "#FFFFFF"); s.fill(poly([cx - z * 0.52, g - z * 0.37], [cx, g - z * 0.8], [cx + z * 0.52, g - z * 0.37], [cx + z * 0.46, g - z * 0.34], [cx, g - z * 0.7], [cx - z * 0.46, g - z * 0.34]), "#6C8598");
    s.fill(rect(cx - z * 0.13, g - z * 1.05, z * 0.26, z * 0.42), "#FFFFFF"); s.fill(rect(cx + z * 0.05, g - z * 1.05, z * 0.08, z * 0.34), "#DFE8EC"); s.fill(poly([cx - z * 0.17, g - z * 1.05], [cx, g - z * 1.5], [cx + z * 0.17, g - z * 1.05]), "#6C8598");
    const win = (x: number, y: number, a: number, t: number, c: string) => s.fill(`M${pt(x - a, y)}V${n(y - t * 0.6)}Q${pt(x - a, y - t * 0.85)} ${pt(x, y - t)}Q${pt(x + a, y - t * 0.85)} ${pt(x + a, y - t * 0.6)}V${n(y)}Z`, c);
    win(cx, g - z * 0.82, z * 0.05, z * 0.15, "#6C8598"); win(cx, g, z * 0.1, z * 0.32, "#8A5A3C"); for (const f of [-1, 1]) win(cx + f * z * 0.28, g - z * 0.1, z * 0.055, z * 0.24, "#F6C76B"); s.stroke(circle(cx, g - z * 0.48, z * 0.06), "#6C8598", m * 0.005);
    symbol(s, cross("#C99B3B"), cx, g - z * 1.58, z * 0.12);
    s.fill(`M${pt(cx - z * 0.08, g)}C${pt(cx - z * 0.3, g + (h - g) * 0.5)} ${pt(cx + z * 0.1, g + (h - g) * 0.7)} ${pt(cx - z * 0.5, h)}H${n(cx + z * 0.4)}C${pt(cx + z * 0.5, g + (h - g) * 0.6)} ${pt(cx, g + (h - g) * 0.4)} ${pt(cx + z * 0.08, g)}Z`, "#F3E8D2");
    const l = lily(["#FFFFFF", "#F1E3D3"], "#5E8558");
    for (const [x, k, rot] of s.by<number[][]>([[0.05, 0.22, -0.1], [0.19, 0.17, 0.12], [0.31, 0.12, 0], [0.95, 0.23, 0.1], [0.81, 0.17, -0.12], [0.7, 0.12, 0]], [[0.05, 0.28, -0.1], [0.13, 0.22, 0.1], [0.21, 0.17, 0], [0.95, 0.28, 0.1], [0.87, 0.22, -0.1], [0.79, 0.17, 0]])) s.put(l, w * x, h * 1.01 - m * k * 0.9, m * k, { rot, anim: "sway", delay: x * 5 });
    s.put(dove("#FFFFFF"), w * s.by(0.16, 0.2), h * s.by(0.47, 0.36, 0.5), m * 0.13, { anim: "float" }); s.put(dove("#FFFFFF"), w * s.by(0.84, 0.8), h * s.by(0.52, 0.44, 0.44), m * 0.1, { flip: true, anim: "float", delay: 2 });
    return s.done([0.09, 0.07, 0.09, 0.5], [0.22, 0.05, 0.22, 0.54], [0.16, 0.04, 0.16, 0.54]);
  },
  candlelit: (s) => {
    const { w, h, m } = s;
    s.flat("#2B1B2E");
    const cols = ["#3A2540", "#4A3050", "#5E4060", "#7A5872", "#A2808C", "#F5E6D3"];
    const gothic = (a: number, top: number, b: number) => `M${pt(w / 2 - a, b)}V${n(top + a * 1.2)}C${pt(w / 2 - a, top + a * 0.6)} ${pt(w / 2 - a * 0.45, top + a * 0.18)} ${pt(w / 2, top)}C${pt(w / 2 + a * 0.45, top + a * 0.18)} ${pt(w / 2 + a, top + a * 0.6)} ${pt(w / 2 + a, top + a * 1.2)}V${n(b)}Z`;
    cols.forEach((c, i) => { const t = i / 5; const a = w * s.by(0.62 - t * 0.22, 0.52 - t * 0.25, 0.6 - t * 0.24), top = h * (-0.08 + t * s.by(0.14, 0.12)); const d = gothic(a, top, h); s.fill(d, c); s.stroke(d, i === 5 ? "#C99B3B" : "#C9A0A0", m * (i === 5 ? 0.006 : 0.0025), i === 5 ? 1 : 0.5, false); });
    symbol(s, cross("#C99B3B"), w / 2, h * s.by(0.15, 0.17), m * s.by(0.055, 0.05));
    const z = m * s.by(0.13, 0.13, 0.1);
    for (const f of [-1, 1]) range(s.by(3, 5, 3)).forEach((i) => candle(s, w / 2 + f * (w * s.by(0.46, 0.46) - i * z * 0.55), h * 0.985 - (i % 2) * z * 0.08, z * (1.25 - i * 0.2), i + (f > 0 ? 0.7 : 0)));
    const ro = M.rose(["#E9C9C0", "#F3DCD3", "#FBEDE6", "#FFFFFF"]), lf = M.sprig(["#7E9A7C", "#A3B89B"], "round", "#7E9A7C");
    for (const f of [-1, 1]) for (const [x, y, k] of [[0.47, 0.04, 0.22], [0.36, 0.015, 0.15], [0.5, 0.12, 0.14]]) { s.put(lf, w / 2 + f * w * (x - 0.05), h * (y + 0.04), m * 0.07, { rot: PI - f * 0.6 }); s.put(ro, w / 2 + f * w * x, h * y, m * k); }
    return s.done([0.18, 0.24, 0.18, 0.16], [0.3, 0.26, 0.3, 0.15], [0.21, 0.25, 0.21, 0.15]);
  },
  marbletemple: (s) => {
    const { w, h, m } = s;
    s.grad(rect(0, 0, w, h), { to: [0, 0, 0, h], stops: [[0, "#F4EFE6"], [1, "#E6DCCB"]] });
    const A = "#FFFFFF", B = "#CDBFA8", C = "#B39B78";
    s.put(mandala(C), w / 2, h * s.by(0.03, 0.02), m * s.by(1.2, 0.88), { o: 0.5, anim: "spin" });
    const pw = m * s.by(0.13, 0.15, 0.11);
    const pillar = (x: number) => {
      s.fill(rect(x - pw * 0.36, 0, pw * 0.72, h), A); s.fill(rect(x + pw * 0.12, 0, pw * 0.24, h), B, 0.45);
      for (let y = h * 0.13, i = 0; y < h * 0.95; y += pw * 0.95, i++) { s.fill(rect(x - pw * 0.5, y, pw, pw * 0.13), A); s.stroke(rect(x - pw * 0.5, y, pw, pw * 0.13), C, m * 0.0014, 1, false); if (i % 2) s.fill(range(8).map((k) => petal(x, y + pw * 0.54, (PI * k) / 4, 0, pw * 0.3, 0.3)).join(""), B); else { s.stroke(poly([x, y + pw * 0.22], [x + pw * 0.3, y + pw * 0.54], [x, y + pw * 0.86], [x - pw * 0.3, y + pw * 0.54]), C, m * 0.002, 1, false); s.fill(circle(x, y + pw * 0.54, pw * 0.09), C); } }
      s.fill(rect(x - pw * 0.7, h - pw * 0.7, pw * 1.4, pw * 0.7), A); s.stroke(rect(x - pw * 0.7, h - pw * 0.7, pw * 1.4, pw * 0.7), C, m * 0.002, 1, false);
    };
    const L = pw * 0.75, R = w - L, y0 = h * s.by(0.12, 0.13);
    pillar(L); pillar(R); if (s.wide) { pillar(L + pw * 1.6); pillar(R - pw * 1.6); }
    // Carved wave arch between the pillars.
    const [a, b] = s.wide ? [L + pw * 2, R - pw * 2] : [L + pw * 0.36, R - pw * 0.36], k = s.by(7, 13, 9), u = (b - a) / k;
    let d = `M${pt(a, 0)}V${n(y0)}`; range(k).forEach((i) => { const mid = Math.abs(i + 0.5 - k / 2) / (k / 2); const yy = (v: number) => y0 - (1 - v ** 2) * h * 0.075; d += `Q${pt(a + (i + 0.5) * u, yy(mid) + u * 0.62)} ${pt(a + (i + 1) * u, i === k - 1 ? y0 : yy(Math.abs(i + 1 - k / 2) / (k / 2)))}`; }); d += `V0Z`;
    s.fill(d, A); s.stroke(d, C, m * 0.003, 1, false);
    s.fill(range(k).map((i) => range(6).map((q) => petal(a + (i + 0.5) * u, h * 0.03, (PI * q) / 3, 0, u * 0.2, 0.34)).join("")).join(""), B);
    symbol(s, ahimsaHand("#B5822E", "#F4EFE6"), w / 2, h * s.by(0.2, 0.23, 0.22), m * s.by(0.12, 0.1, 0.08));
    const lo = M.lotus(["#F3C9CF", "#F9DEE1", "#FFFFFF", "#C98A96"]); for (const [x, q] of s.by<number[][]>([[0.5, 0.3], [0.3, 0.19], [0.7, 0.19]], [[0.5, 0.26], [0.39, 0.17], [0.61, 0.17]])) s.put(lo, w * x, h - m * q * 0.33, m * q, { anim: "float", delay: x * 5 });
    return s.done([0.19, s.info.plain ? 0.18 : 0.27, 0.19, 0.15], [0.28, s.info.plain ? 0.2 : 0.31, 0.28, 0.16], [0.2, s.info.plain ? 0.18 : 0.29, 0.2, 0.15]);
  },
  auspicious: (s) => {
    const { w, h, m } = s;
    s.flat("#F6D9A8");
    const med = m * s.by(0.17, 0.15, 0.14), e = med * 0.72;
    const arts: ((x: number, y: number) => void)[] = [
      (x, y) => s.put(kalash(["#E2A02C", "#B87614", "#A32638"]), x, y, med * 0.56),
      (x, y) => { const f = M.fish(["#D8752A", "#A32638", "#F2C14E", "#5A1420"]); s.put(f, x, y - med * 0.13, med * 0.62); s.put(f, x, y + med * 0.17, med * 0.62, { flip: true }); },
      (x, y) => { s.fill(ellipse(x, y - med * 0.1, med * 0.24, med * 0.28), "#C98312"); s.fill(ellipse(x, y - med * 0.1, med * 0.18, med * 0.22), "#CFE6EA"); s.fill(rrect(x - med * 0.035, y + med * 0.17, med * 0.07, med * 0.2, med * 0.03), "#C98312"); s.stroke(line([x - med * 0.08, y - med * 0.02], [x + med * 0.06, y - med * 0.22]), "#FFFFFF", med * 0.03); },
      (x, y) => s.put(M.lotus(["#E9637F", "#F6A9BC", "#FDE3E8", "#A32638"]), x, y, med * 0.66),
    ];
    s.fill(rect(0, 0, w, h), "#A32638"); const [ix, iy] = [e * 1.42, e * 1.42]; s.fill(rect(ix, iy, w - 2 * ix, h - 2 * iy), "#FFF6E3"); s.stroke(rect(ix + m * 0.015, iy + m * 0.015, w - 2 * ix - m * 0.03, h - 2 * iy - m * 0.03), "#C98312", m * 0.004, 1, false);
    s.stroke(rect(m * 0.012, m * 0.012, w - m * 0.024, h - m * 0.024), "#E2A02C", m * 0.004, 1, false);
    const cx0 = e * 0.71, nx = Math.max(3, Math.round((w - 2 * cx0) / (med * 1.25))), ny = Math.max(3, Math.round((h - 2 * cx0) / (med * 1.25)));
    const spots: [number, number][] = []; range(nx + 1).forEach((i) => spots.push([cx0 + ((w - 2 * cx0) * i) / nx, cx0], [cx0 + ((w - 2 * cx0) * i) / nx, h - cx0])); range(ny - 1).forEach((i) => spots.push([cx0, cx0 + ((h - 2 * cx0) * (i + 1)) / ny], [w - cx0, cx0 + ((h - 2 * cx0) * (i + 1)) / ny]));
    spots.forEach(([x, y], i) => { s.fill(circle(x, y, med * 0.47), "#E2A02C"); s.fill(circle(x, y, med * 0.42), "#FFF6E3"); arts[(i + (i >> 1)) % 4](x, y); });
    symbol(s, ahimsaHand("#A32638", "#FFF6E3"), w / 2, iy + m * s.by(0.12, 0.1, 0.09), m * s.by(0.11, 0.1, 0.08));
    return s.done([0.21, s.info.plain ? 0.13 : 0.21, 0.21, 0.13], [0.26, s.info.plain ? 0.2 : 0.33, 0.26, 0.2], [0.2, s.info.plain ? 0.19 : 0.3, 0.2, 0.19]);
  },
  stupadawn: (s) => {
    const { w, h, m } = s;
    s.sky([0, "#8FB8DE"], [0.5, "#F9D8C0"], [1, "#FCEBCB"]);
    const g = h * s.by(0.88, 0.87), z = Math.min(m * s.by(0.72, 0.56, 0.48), h * s.by(0.33, 0.37)), cx = w / 2;
    s.fill(hills(s, h * s.by(0.72, 0.68), h * 0.09, 3, 17), "#C7B7D1"); s.fill(hills(s, h * s.by(0.79, 0.76), h * 0.06, 4, 11), "#A595BC");
    s.glow(cx, g - z * 0.5, z * 0.9, "#FFF6DA", "CC");
    const W = "#FFFDF6", D = "#E3D9C6", G = "#E2A02C";
    s.fill(`M${pt(cx - z * 0.42, g - z * 0.16)}C${pt(cx - z * 0.46, g - z * 0.62)} ${pt(cx + z * 0.46, g - z * 0.62)} ${pt(cx + z * 0.42, g - z * 0.16)}Z`, W); s.fill(`M${pt(cx + z * 0.16, g - z * 0.16)}C${pt(cx + z * 0.2, g - z * 0.4)} ${pt(cx + z * 0.14, g - z * 0.48)} ${pt(cx + z * 0.06, g - z * 0.505)}C${pt(cx + z * 0.4, g - z * 0.47)} ${pt(cx + z * 0.44, g - z * 0.3)} ${pt(cx + z * 0.42, g - z * 0.16)}Z`, D);
    s.fill(rect(cx - z * 0.5, g - z * 0.17, z, z * 0.06) + rect(cx - z * 0.58, g - z * 0.11, z * 1.16, z * 0.11), W); s.fill(rect(cx - z * 0.58, g - z * 0.11, z * 1.16, z * 0.015) + rect(cx - z * 0.5, g - z * 0.17, z, z * 0.012), D);
    s.fill(rect(cx - z * 0.1, g - z * 0.61, z * 0.2, z * 0.11), G); s.fill(range(9).map((i) => rect(cx - z * (0.09 - i * 0.008), g - z * (0.65 + i * 0.035), z * (0.18 - i * 0.016), z * 0.026)).join("") + poly([cx - z * 0.03, g - z * 0.94], [cx, g - z * 1.08], [cx + z * 0.03, g - z * 0.94]), G);
    s.stroke(swag(cx - z * 0.4, g - z * 0.3, cx + z * 0.4, g - z * 0.3, z * 0.04, 2).d, "#E9A23B", z * 0.02); 
    symbol(s, dharmaWheel("#E2A02C"), cx, g - z * 0.38, z * 0.14);
    s.fill(rect(0, g, w, h - g), "#7F9468"); s.fill(hills(s, g + (h - g) * 0.4, m * 0.015, 5, 2), "#6A8156");
    const flags = ["#3D7CC9", "#FFFFFF", "#D9413A", "#3E9B5F", "#F2C230"];
    const run = (x0: number, y0: number, x1: number, y1: number, sag: number, d: number) => { const q = swag(x0, y0, x1, y1, sag, Math.round(Math.hypot(x1 - x0, y1 - y0) / (m * 0.075))); s.stroke(q.d, "#8A7A6A", m * 0.002); s.moving("float", q.at.map(([x, y], i): Shape => ({ d: `M${pt(x - m * 0.027, y)}h${n(m * 0.054)}l${n(m * 0.004)} ${n(m * 0.062)}q${n(-m * 0.03)} ${n(m * 0.014)} ${n(-m * 0.056)} ${n(-m * 0.002)}Z`, fill: flags[i % 5], opacity: 0.95 })), d); };
    const top = g - z * 1.06; run(cx, top, -w * 0.03, h * s.by(0.5, 0.3), m * 0.05, 0); run(cx, top, w * 1.03, h * s.by(0.48, 0.28), m * 0.05, 1.5); run(-w * 0.02, h * 0.02, w * s.by(0.4, 0.22), -h * 0.02, m * 0.05, 2); run(w * s.by(0.6, 0.78), -h * 0.02, w * 1.02, h * 0.03, m * 0.05, 3);
    range(s.by(5, 9, 6)).forEach((i, _k, a) => lampAt(s, (w * (i + 0.5)) / a.length, h * 0.965, m * 0.028, i * 0.5));
    return s.done([0.11, 0.1, 0.11, 0.51], [0.24, 0.08, 0.24, 0.55], [0.18, 0.07, 0.18, 0.55]);
  },
  bodhitree: (s) => {
    const { w, h, m } = s;
    s.grad(rect(0, 0, w, h), { at: [w / 2, h * 0.45, Math.max(w, h) * 0.75], stops: [[0, "#5A1E2B"], [1, "#2A0C16"]] });
    if (!s.info.plain) s.put(dharmaWheel("#E2A02C"), w / 2, h * s.by(0.47, 0.52), m * s.by(0.92, 0.86), { o: 0.14, anim: "spin" });
    const lf = [bodhiLeaf("#E2A02C", "#8A5A12"), bodhiLeaf("#C9821E", "#7A4A0E"), bodhiLeaf("#F2C65A", "#A8761E")], r = seeded(27);
    range(s.by(12, 26, 15)).forEach((i, _k, a) => { const t = (i + 0.5) / a.length, edge = Math.abs(t - 0.5) * 2; const len = h * (0.01 + edge ** 1.8 * s.by(0.26, 0.4, 0.3) + r() * 0.06), z = m * (0.1 + r() * 0.06), x = w * t; s.stroke(line([x, 0], [x, len]), "#A8761E", m * 0.002); s.put(lf[i % 3], x, len + z * 0.64, z, { rot: (r() - 0.5) * 0.3, anim: "swing", delay: -i }); });
    const g = h * 0.96; const lo = M.lotus(["#F6C9A8", "#FBE0C8", "#FFF4E4", "#C9821E"]);
    s.fill(hills(s, g, m * 0.02, 5, 9), "#1C0810");
    s.put(lo, w / 2, h - m * 0.09, m * s.by(0.36, 0.28), { anim: "float" }); for (const f of [-1, 1]) { s.put(lo, w / 2 + f * m * s.by(0.33, 0.3), h - m * 0.05, m * 0.2, { anim: "float", delay: 2 }); lampAt(s, w / 2 + f * m * s.by(0.2, 0.52, 0.2), h - m * 0.03, m * 0.035, f + 1); }
    return s.done([0.13, 0.25, 0.13, 0.17], [0.26, 0.21, 0.26, 0.21], [0.2, 0.22, 0.2, 0.2]);
  },
  chuppah: (s) => {
    const { w, h, m } = s;
    s.sky([0, "#DCE9F5"], [0.7, "#F8F5EC"], [1, "#EFE6D2"]);
    const g = h * s.by(0.94, 0.94); s.fill(hills(s, g, m * 0.015, 4, 3), "#B9C7A0");
    const L = w * s.by(0.08, 0.2, 0.1), R = w - L, y = h * s.by(0.1, 0.12);
    s.stroke([L, R].map((x) => line([x, y], [x, g])).join(""), "#A98A5F", m * 0.018); s.stroke([L + m * 0.07, R - m * 0.07].map((x) => line([x, y], [x, g - m * 0.04])).join(""), "#C4A878", m * 0.01, 0.7);
    const drape = (x: number, f: number) => { s.moving("sway", [{ d: `M${pt(x - f * m * 0.02, y)}C${pt(x + f * m * 0.2, y + h * 0.1)} ${pt(x + f * m * 0.02, y + h * 0.3)} ${pt(x, y + h * 0.42)}C${pt(x + f * m * 0.04, y + h * 0.6)} ${pt(x + f * m * 0.06, g - h * 0.1)} ${pt(x + f * m * 0.09, g)}H${n(x - f * m * 0.05)}L${pt(x - f * m * 0.02, y)}Z`, fill: "#FFFFFF", opacity: 0.94 }, { d: `M${pt(x + f * m * 0.05, y + h * 0.03)}C${pt(x + f * m * 0.09, y + h * 0.16)} ${pt(x + f * m * 0.02, y + h * 0.3)} ${pt(x, y + h * 0.4)}`, stroke: "#C9D6E4", width: m * 0.004 }]); s.fill(rrect(x - m * 0.028, y + h * 0.41, m * 0.056, m * 0.016, 4), "#2B5A9E"); };
    drape(L, 1); drape(R, -1);
    // Tallit-striped canopy with a fringe.
    const d = `M${pt(L - m * 0.05, y - m * 0.06)}Q${pt(w / 2, y + m * 0.015)} ${pt(R + m * 0.05, y - m * 0.06)}V${n(y + m * 0.05)}Q${pt(w / 2, y + m * 0.13)} ${pt(L - m * 0.05, y + m * 0.05)}Z`;
    s.fill(d, "#FFFFFF"); for (const [o, t] of [[-0.03, 0.014], [-0.005, 0.006], [0.03, 0.014]]) s.stroke(`M${pt(L - m * 0.05, y + m * o)}Q${pt(w / 2, y + m * (o + 0.077))} ${pt(R + m * 0.05, y + m * o)}`, "#2B5A9E", m * t, 1, false);
    s.stroke(range(Math.round((R - L) / (m * 0.022))).map((i, _k, a) => { const t = i / (a.length - 1), x = L - m * 0.04 + (R - L + m * 0.08) * t, q = y + m * 0.05 + 4 * t * (1 - t) * m * 0.04; return line([x, q], [x, q + m * 0.03]); }).join(""), "#FFFFFF", m * 0.004);
    if (!s.info.plain) { s.fill(circle(w / 2, y + m * 0.025, m * 0.06), "#FFFFFF"); s.put(starOfDavid("#2B5A9E", 12), w / 2, y + m * 0.025, m * 0.1); }
    const ro = M.rose(["#DDE6F0", "#EAF0F6", "#F6F9FC", "#FFFFFF"]), bl = M.flower(["#7FA6D1", "#B7CFE8", "#F2C65A", "#FFFFFF"], 6, 34), ol = olive(["#7E9A6A", "#A3B78E"], "#5A6B3A");
    for (const [x, f] of [[L, 1], [R, -1]]) { for (const q of [-2.1, -0.7, 0.9, 2.3]) s.put(ol, x + Math.sin(q) * m * 0.09, y - m * 0.02 - Math.cos(q) * m * 0.09, m * 0.06, { rot: q }); s.put(ro, x, y - m * 0.02, m * 0.16); s.put(bl, x + f * m * 0.1, y + m * 0.0, m * 0.1); s.put(ro, x - f * m * 0.06, y + m * 0.07, m * 0.1); for (const [dx, k] of [[-0.02, 0.15], [0.09, 0.11], [0.17, 0.08]]) s.put(k > 0.12 ? ro : bl, x + f * m * dx, g + m * 0.0, m * k); }
    return s.done([0.17, 0.23, 0.17, 0.12], [0.29, 0.29, 0.29, 0.12], [0.2, 0.27, 0.2, 0.12]);
  },
  pomegranate: (s) => {
    const { w, h, m } = s;
    s.flat("#F5EFE2");
    const r = seeded(35); const u = m * 0.15;
    // Pale courses of stone.
    range(Math.ceil(h / (u * 0.6))).forEach((j) => { for (let x = -r() * u; x < w;) { const q = u * (0.8 + r() * 0.8); s.fill(rrect(x + 2, j * u * 0.6 + 2, q - 4, u * 0.6 - 4, m * 0.008), r() > 0.5 ? "#EFE6D3" : "#F1EADB"); x += q; } });
    const p = pomegranate(), ol = olive(["#6F8A55", "#94AA76"], "#3F4F2A");
    const corner = (x: number, y: number, a: number, k: number) => { const at = (d: number, q: number) => polar(w * x, h * y, m * d * k, a + q); for (const [d, q, z, t] of [[0.36, -0.62, 0.15, 0.2], [0.42, -0.2, 0.15, 0.1], [0.42, 0.24, 0.15, -0.1], [0.36, 0.66, 0.15, -0.2], [0.24, -0.9, 0.12, 0], [0.24, 0.92, 0.12, 0]]) s.put(ol, ...at(d, q), m * z * k, { rot: a + q + PI / 2 + t, anim: "sway", delay: q + 2 }); s.put(p, ...at(0.13, 0), m * 0.34 * k, { rot: a - PI / 2 - 0.2 }); s.put(p, ...at(0.29, -0.55), m * 0.2 * k, { rot: 0.4 }); s.put(p, ...at(0.29, 0.6), m * 0.17 * k, { rot: -0.4 }); };
    const k = s.by(Math.min(1, (h / m) * 0.48), 0.92, 0.64); corner(0.04, 0.04, PI / 4 + s.by(0.15, -0.15), k); corner(0.96, 0.96, -PI * 0.75 + s.by(0.15, -0.15), k); corner(0.98, 0.02, PI * 0.75, k * 0.55); corner(0.02, 0.98, -PI / 4, k * 0.55);
    symbol(s, starOfDavid("#2B5A9E"), w / 2, h * s.by(0.2, 0.13, 0.12), m * s.by(0.12, 0.1, 0.08));
    return s.done([0.13, 0.27, 0.13, 0.24], [0.28, s.info.plain ? 0.13 : 0.21, 0.28, 0.13], [0.2, 0.2, 0.2, 0.18]);
  },
  chalkflame: (s) => {
    const { w, h, m } = s;
    s.flat("#7C1F2B");
    const bead = m * 0.016, c = "#FFF7EC", r = seeded(3);
    s.stroke(rect(m * 0.04, m * 0.04, w - m * 0.08, h - m * 0.08), c, m * 0.003, 0.7, false);
    // White bead toran across the doorway.
    const k = s.by(7, 15, 9), u = w / k; range(k).forEach((i) => { const cols = 5; range(cols).forEach((j) => { const x = i * u + ((j + 0.5) * u) / cols, len = Math.round((j < 3 ? j : 4 - j) * 1.6 + 3); s.moving("swing", range(len).map((q): Shape => ({ d: circle(x, bead * (1 + q * 1.9), bead * 0.85), fill: (q + j) % 4 === 3 ? "#F2A33C" : q % 5 === 4 ? "#3FA58B" : c })), -(i % 3)); }); });
    // Chalk stencils: fish, flowers and dots pressed onto the step.
    const chalk = (x: number, y: number, z: number) => { s.stroke(circle(x, y, z), c, m * 0.003, 0.9); s.fill(range(8).map((i) => petal(x, y, (PI * i) / 4, z * 0.18, z * 0.82, 0.24)).join(""), c, 0.92); s.fill(range(16).map((i) => circle(...polar(x, y, z * 1.18, (PI * i) / 8), z * 0.05)).join(""), c); s.fill(circle(x, y, z * 0.12), "#F2A33C"); };
    const f = M.fish([c, c, "#7C1F2B", "#7C1F2B"]); const g = h * s.by(0.84, 0.82);
    s.fill(rect(0, g, w, h - g), "#5E1520"); s.stroke(line([0, g], [w, g]), c, m * 0.004);
    const q = (h - g) * 0.27; const nx = Math.round(w / (q * 4.4)); range(nx).forEach((i) => { const x = (w * (i + 0.5)) / nx; chalk(x, g + (h - g) * 0.5, q); if (i < nx - 1) { s.put(f, x + w / nx / 2, g + (h - g) * 0.36, q * 1.25, { o: 0.9 }); s.put(f, x + w / nx / 2, g + (h - g) * 0.7, q * 1.25, { o: 0.9, flip: true }); } });
    const z = m * s.by(0.28, 0.28, 0.2), urn = fireUrn(["#DDE3E8", "#9FAAB5"]); const ux = s.by([0.5], [0.13, 0.87], [0.5]);
    ux.forEach((x) => { s.glow(w * x, g - z * 1.1, z * 1.1, "#FFB52E", "66"); s.put(urn, w * x, g - z * 0.7, z); });
    const ro = M.rose(["#E9A7A0", "#F3C3BB", "#FBE0DA", "#FFFFFF"]), lf = M.sprig(["#3FA58B", "#6FC2AC"], "long", "#2C7B66"); ux.forEach((x) => { for (const e of [-1, 1]) { s.put(lf, w * x + e * z * 0.78, g - z * 0.35, z * 0.24, { rot: e * 0.7 }); s.put(ro, w * x + e * z * 0.6, g - z * 0.12, z * (0.36 + r() * 0.05)); } });
    return s.done([0.11, 0.14, 0.11, 0.42], [0.26, 0.2, 0.26, 0.24], [0.16, 0.14, 0.16, 0.48]);
  },
  manylamps: (s) => {
    const { w, h, m } = s;
    s.sky([0, "#1D2B53"], [0.55, "#4A3B78"], [1, "#B8617C"]);
    stars(s, 80, "#FFF1D0", h * 0.6, 77);
    const g = h * s.by(0.95, 0.94), k = s.by(5, 9, 6), u = w / k, t = s.by(h * 0.27, h * 0.3, h * 0.28), wall = "#F3E3CB";
    s.fill(rect(0, g - t, w, t + h), wall); s.fill(rect(0, g - t, w, m * 0.014) + rect(0, g, w, h - g), "#D8BD98"); s.fill(range(Math.ceil(w / (m * 0.05))).map((i) => circle((i + 0.5) * m * 0.05, g - t, m * 0.019)).join(""), wall);
    // One window from each kind of building, a lamp in every one.
    const a = u * 0.33, top = g - t * 0.84, b = g - t * 0.08, sh = top + a * 1.05;
    const curve: ((x: number) => string)[] = [
      (x) => `C${pt(x - a, sh - a * 0.4)} ${pt(x - a * 0.35, sh - a * 0.45)} ${pt(x, top)}C${pt(x + a * 0.35, sh - a * 0.45)} ${pt(x + a, sh - a * 0.4)} ${pt(x + a, sh)}`,
      (x) => `A${n(a)} ${n(a)} 0 0 1 ${pt(x + a, sh)}`,
      (x) => `Q${pt(x - a, sh - a * 0.6)} ${pt(x, top)}Q${pt(x + a, sh - a * 0.6)} ${pt(x + a, sh)}`,
      () => `q${n(0)} ${n(-a * 0.4)} ${n(a * 0.36)} ${n(-a * 0.4)}q${n(0)} ${n(-a * 0.45)} ${n(a * 0.64)} ${n(-a * 0.62)}q${n(a * 0.64)} ${n(a * 0.17)} ${n(a * 0.64)} ${n(a * 0.62)}q${n(a * 0.36)} 0 ${n(a * 0.36)} ${n(a * 0.4)}`,
      (x) => `L${pt(x - a * 0.5, sh)}V${n(sh - a * 0.5)}H${n(x + a * 0.5)}V${n(sh)}L${pt(x + a, sh)}`,
    ];
    const deep = ["#C8553D", "#2A7F78", "#5B4B9A", "#D08A1E", "#9C2F55"];
    range(k).forEach((i) => { const x = (i + 0.5) * u; const d = `M${pt(x - a, b)}V${n(sh)}${curve[i % 5](x)}V${n(b)}Z`; s.fill(d, deep[i % 5]); s.stroke(d, "#C99B3B", m * 0.006, 1, false); lampAt(s, x, b - a * 0.35, a * 0.62, i * 0.6); });
    rope(s, 0, s.by(3, 6, 4), m * 0.055, m * 0.015, [MARIGOLD_YELLOW, ["#D94F70", "#EE6C8A", "#FBC2CE"]]);
    s.moving("float", range(s.by(7, 14, 9)).map((i): Shape => { const x = w * ((i * 0.381 + 0.06) % 1), y = h * (0.2 + ((i * 0.27) % 0.4)); return { d: rrect(x, y, m * 0.022, m * 0.03, m * 0.008), fill: "#FFC46B", opacity: 0.75 }; }));
    s.put(M.sunrays("#FFD98A", "#FFE9B8", 24), w / 2, h * s.by(0.14, 0.15), m * s.by(0.13, 0.11, 0.09), { anim: "spin" });
    return s.done([0.09, 0.22, 0.09, 0.36], [0.24, 0.23, 0.24, 0.38], [0.18, 0.21, 0.18, 0.37]);
  },
} satisfies Record<string, Draw>;
