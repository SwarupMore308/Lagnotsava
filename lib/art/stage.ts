import { circle, type Art, type Grad, type Shape } from "./shapes";
import { rect } from "./motifs";

/** How a piece of scenery keeps moving on the page. Cards and video ignore it. */
export type Anim = "sway" | "swing" | "float" | "twinkle" | "spin" | "drift" | "rise";
export type Group = { shapes: Shape[]; m?: [number, number, number, number, number, number]; o?: number; anim?: Anim; delay?: number };
export type Box = { x: number; y: number; w: number; h: number };
export type Scene = { w: number; h: number; groups: Group[]; box: Box };
/** The couple's own details, for scenes that letter them into the picture. */
export type SceneInfo = { g: string; b: string; day: string; month: string; year: string; city: string; headline: string; /** The couple's photo already fills the picture. */ cover?: boolean; /** Colour turn in degrees chosen by the couple. */ hue?: number; /** Leave out the faith's own symbol. */ plain?: boolean };

type Place = { rot?: number; flip?: boolean; anim?: Anim; o?: number; delay?: number };
/** left, top, right and bottom margins, as fractions of the picture. */
type Margins = [number, number, number, number];

export class Stage {
  groups: Group[] = [];
  m: number;
  tall: boolean;
  wide: boolean;
  constructor(public w: number, public h: number, public info: SceneInfo) {
    this.m = Math.min(w, h);
    this.tall = h > w * 1.15;
    this.wide = w > h * 1.15;
  }
  /** Picks a value for the shape of this picture. */
  by<T>(tall: T, wide: T, square: T = wide): T { return this.tall ? tall : this.wide ? wide : square; }
  add(...shapes: Shape[]) {
    const last = this.groups[this.groups.length - 1];
    if (last && !last.m && !last.anim && last.o === undefined) last.shapes.push(...shapes);
    else this.groups.push({ shapes });
  }
  fill(d: string, fill: string, opacity?: number) { this.add({ d, fill, opacity }); }
  stroke(d: string, stroke: string, width: number, opacity?: number, round = true) { this.add({ d, stroke, width, opacity, round }); }
  grad(d: string, g: Grad, opacity?: number) { this.add({ d, g, opacity }); }
  sky(...stops: [number, string][]) { this.grad(rect(0, 0, this.w, this.h), { to: [0, 0, 0, this.h], stops }); }
  flat(c: string) { this.fill(rect(0, 0, this.w, this.h), c); }
  glow(x: number, y: number, r: number, c: string, strength = "CC") { this.grad(circle(x, y, r), { at: [x, y, r], stops: [[0, c + strength], [1, c + "00"]] }); }
  text(s: string, x: number, y: number, size: number, font: string, fill: string, o: { anchor?: "middle" | "start" | "end"; space?: number; opacity?: number } = {}) {
    this.add({ d: "", fill, opacity: o.opacity, text: { s, x, y, size, font, anchor: o.anchor ?? "middle", space: o.space } });
  }
  /** Sets a motif with its centre at (x, y), `width` across. */
  put(art: Art, x: number, y: number, width: number, o: Place = {}) {
    const k = width / art.w;
    const [c, s] = [Math.cos(o.rot ?? 0) * k, Math.sin(o.rot ?? 0) * k];
    const f = o.flip ? -1 : 1;
    const [ox, oy] = [art.w / 2, art.h / 2];
    this.groups.push({ shapes: art.shapes, m: [c * f, s * f, -s, c, x - c * f * ox + s * oy, y - s * f * ox - c * oy], anim: o.anim, o: o.o, delay: o.delay });
  }
  /** Loose shapes that move together. */
  moving(anim: Anim, shapes: Shape[], delay = 0, o?: number) { this.groups.push({ shapes, anim, delay, o }); }
  done(tall: Margins, wide: Margins, square: Margins = wide): Scene {
    const [l, t, r, b] = this.by(tall, wide, square);
    const { w, h } = this;
    return { w, h, groups: this.groups, box: { x: l * w, y: t * h, w: w * (1 - l - r), h: h * (1 - t - b) } };
  }
}
