import * as F from "./faith";
import * as M from "./motifs";
import { circle, crescent, lantern, MARIGOLD, petal, polar, type Art, type Shape } from "./shapes";
import { shiftShapes, type SceneId } from "./scenes";

/** One small drawing per scene design, repeated through the page: over headings, in corners, on cards. */
const PI = Math.PI;
const sq = (shapes: Shape[]): Art => ({ w: 200, h: 200, shapes });
const pinkRose = ["#B4506C", "#D0728A", "#E9A0B2", "#F6C9D3"];

const MAKE: Record<SceneId, () => Art> = {
  templebells: () => F.bell(),
  kalash: () => F.kalash(),
  minaret: () => lantern("#E9C46A"),
  noorgeometry: () => sq([0, PI / 4].map((a): Shape => ({ d: M.poly(...[0, 1, 2, 3].map((i) => polar(100, 100, 88, a + (PI * i) / 2))), stroke: "#C99B3B", width: 9 })).concat([{ d: circle(100, 100, 24), fill: "#0F5257" }])),
  goldenwater: () => sq([{ d: M.dome(100, 170, 74), fill: "#F2B632" }, { d: M.rect(30, 170, 140, 14), fill: "#C98312" }]),
  kesri: () => M.flower(["#F7B500", "#FFD21F", "#C98312", "#FFF3D6"], 4, 48),
  whitechapel: () => { const l = F.lily(["#FFFFFF", "#E3D3BF"], "#5E8558"); return { w: 200, h: 230, shapes: [{ d: circle(100, 120, 98), fill: "#9DB693" }, ...l.shapes.slice(3)] }; },
  candlelit: () => sq([{ d: M.rect(80, 88, 40, 104), fill: "#EBD8B6" }, { d: "M100 10C124 46 118 78 100 78C82 78 76 46 100 10Z", fill: "#F2A33C" }]),
  marbletemple: () => M.lotus(["#F3C9CF", "#F9DEE1", "#FFFFFF", "#B5822E"]),
  auspicious: () => M.fish(["#D8752A", "#A32638", "#F2C14E", "#5A1420"]),
  stupadawn: () => sq(["#3D7CC9", "#FFFFFF", "#D9413A", "#3E9B5F", "#F2C230"].map((fill, i): Shape => ({ d: `M${4 + i * 39} ${60 + Math.sin((i / 4) * PI) * 22}h35l3 62q-20 10 -40 0Z`, fill, stroke: "#8A7A6A", width: 2 }))),
  bodhitree: () => F.bodhiLeaf("#E2A02C", "#8A5A12"),
  chuppah: () => M.flower(["#7FA6D1", "#B7CFE8", "#F2C65A", "#FFFFFF"], 6, 34),
  pomegranate: () => F.pomegranate(),
  chalkflame: () => F.fireUrn(["#DDE3E8", "#9FAAB5"]),
  manylamps: () => sq([{ d: circle(100, 84, 78), fill: "#FFB648", opacity: 0.25 }, { d: "M30 120Q100 220 170 120Z", fill: "#C8553D" }, { d: "M100 20C136 70 128 118 100 118C72 118 64 70 100 20Z", fill: "#FFD98A" }]),
  marigoldpop: () => M.pompom(["#F58A07", "#FFA21A", "#FFB938", "#FFD166", "#F58A07"]),
  palace: () => { const p = M.dome(100, 130, 52); return sq([{ d: p, fill: "#FFB56B" }, { d: M.rect(40, 130, 120, 12) + M.rect(52, 142, 12, 48) + M.rect(136, 142, 12, 48) + M.rect(34, 188, 132, 10), fill: "#FFB56B" }, { d: "M76 188V168C76 152 90 150 100 144C110 150 124 152 124 168V188Z", fill: "#FFE9B8" }]); },
  peacock: () => { const f = M.peacockFeather(); return { w: 160, h: 230, shapes: f.shapes.slice(-23) }; },
  lotuspond: () => M.lotus(["#F6A9BC", "#F9C6D1", "#FDE3E8", "#C9587A"]),
  pichwai: () => M.lotus(["#F08FA8", "#F7B6C5", "#FDE3E8", "#A33B58"]),
  warli: () => M.dancer("#FFF4E2", 1),
  madhubani: () => M.fish(["#D62828", "#F2A900", "#1D4E9E", "#1A1A1A"]),
  blockprint: () => M.buta(["#1F3A78", "#C23B22", "#1F3A78"]),
  ajrakh: () => sq([{ d: circle(100, 100, 96), fill: "#7A1E1E" }, { d: circle(100, 100, 91), stroke: "#F1E3C6", width: 3 }, ...Array.from({ length: 16 }, (_, i): Shape => ({ d: petal(100, 100, (PI * i) / 8, 50, 86, 0.17), fill: "#F1E3C6" })), { d: circle(100, 100, 46), fill: "#14213D" }, ...Array.from({ length: 8 }, (_, i): Shape => ({ d: petal(100, 100, (PI * i) / 4, 6, 42, 0.34), fill: "#E8A13A" }))]),
  kanjivaram: () => sq([{ d: M.poly([100, 4], [196, 100], [100, 196], [4, 100]), fill: "#E9BE5A" }, { d: M.poly([100, 22], [178, 100], [100, 178], [22, 100]), fill: "#C2185B" }, ...Array.from({ length: 8 }, (_, i): Shape => ({ d: petal(100, 100, (PI * i) / 4, 8, 56, 0.3), fill: "#E9BE5A" }))]),
  rangoli: () => M.rangoli(["#FF4F79", "#FFB400", "#2EC4B6", "#FF7A00", "#8E44EC", "#FFE066", "#FF4F79"]),
  flowercanopy: () => M.marigoldHead(MARIGOLD),
  festoon: () => sq([{ d: circle(100, 120, 74), fill: "#FFD77A", opacity: 0.25 }, { d: M.rrect(80, 30, 40, 42, 6), fill: "#0A1510" }, { d: "M80 72C54 92 56 156 100 164C144 156 146 92 120 72Z", fill: "#FFF1C2" }, { d: "M88 124L96 100L104 124L112 100", stroke: "#F2A93B", width: 5, round: true }]),
  fireworks: () => M.burst(["#FFD166", "#FF9DBB"], 20),
  disco: () => M.sparkle("#FFD166"),
  filmposter: () => M.rose(["#B3123F", "#D7263D", "#F0466B", "#F98BA4"]),
  vinyl: () => M.vinyl("#E4572E", "#F4E3C1"),
  boardingpass: () => M.plane("#E4572E"),
  mountains: () => M.pine("#465476"),
  desert: () => crescent("#FFB545"),
  kites: () => { const k = M.kite(["#E4322F", "#F4B400", "#FFFFFF"], "#8FD6F2"); return { w: 200, h: 300, shapes: k.shapes.slice(0, 6) }; },
  monsoon: () => M.umbrella(["#FFC93C", "#FFB000", "#FFC93C", "#FFB000"], "#4A2A1A"),
  sageline: () => M.lineBranch("#6B7F67", 4),
  eucalyptus: () => M.sprig(["#A8C3B0", "#7E9F8C"], "round", "#8A9A86", 0.85),
  bohoarch: () => sq(["#C9714E", "#F6E7D8", "#DDA07A", "#F6E7D8", "#8C4A35"].map((fill, i) => { const r = 96 - i * 19; return { d: `M${100 - r} 170V${130}A${r} ${r} 0 0 1 ${100 + r} 130V170Z`, fill }; })),
  papercut: () => { const s: Shape[] = [{ d: "M100 190Q108 100 100 20", stroke: "#1D5FBF", width: 20, round: true }]; for (let i = 0; i < 5; i++) for (const k of [-1, 1]) { const y = 160 - i * 28, l = 62 - Math.abs(i - 1) * 8; s.push({ d: `M100 ${y}Q${100 + k * l * 0.8} ${y - l * 0.2} ${100 + k * l} ${y - l * 0.8}`, stroke: "#1D5FBF", width: 17, round: true }); } return sq(s); },
  terrazzo: () => sq([{ d: M.poly([30, 60], [90, 24], [112, 84], [58, 116]), fill: "#E08E79" }, { d: M.poly([128, 40], [180, 66], [150, 112]), fill: "#7FB7A6" }, { d: M.poly([92, 124], [160, 128], [142, 184], [84, 174]), fill: "#2F4858" }, { d: M.poly([24, 136], [62, 142], [44, 180]), fill: "#F0C27B" }]),
  bauhaus: () => sq([{ d: M.rect(0, 0, 100, 100), fill: "#E03C31" }, { d: "M100 0H200A100 100 0 0 1 100 100Z", fill: "#F6B90A" }, { d: circle(50, 150, 50), fill: "#1B4FA0" }, { d: M.poly([100, 200], [200, 200], [200, 100]), fill: "#141414" }]),
  bigtype: () => sq([{ d: circle(100, 100, 90), fill: "#E63A1C" }]),
  magazine: () => M.lineBranch("#B23E27", 4),
  newspaper: () => M.rose(["#8C857A", "#6E675D", "#4A443C", "#1D1A16"]),
  marquee: () => sq([{ d: M.poly(...Array.from({ length: 10 }, (_, i) => polar(100, 106, i % 2 ? 42 : 98, -PI / 2 + (PI * i) / 5))), fill: "#E5A93B" }]),
  neon: () => sq([{ d: M.heartPath(100, 96, 76), stroke: "#FF2E93", width: 22, opacity: 0.25 }, { d: M.heartPath(100, 96, 76), stroke: "#FF2E93", width: 9 }, { d: M.heartPath(100, 96, 76), stroke: "#FFFFFF", width: 3 }]),
  aurora: () => sq([{ d: circle(76, 80, 62), fill: "#FF9EC4", opacity: 0.75 }, { d: circle(128, 90, 62), fill: "#8EC5FF", opacity: 0.7 }, { d: circle(98, 130, 58), fill: "#B79CFF", opacity: 0.7 }]),
  marble: () => sq([{ d: M.poly([50, 30], [150, 30], [192, 80], [100, 186], [8, 80]), fill: "#FFFFFF", stroke: "#A57A22", width: 5 }, { d: "M8 80H192M50 30L72 80L100 30L128 80L150 30M72 80L100 186L128 80", stroke: "#A57A22", width: 3.5 }]),
  contour: () => sq(Array.from({ length: 7 }, (_, i): Shape => ({ d: M.ellipse(100 + i * 1.5, 100 - i, 14 + i * 13, 10 + i * 10.5), stroke: "#D8B36A", width: i === 3 ? 4 : 2 }))),
  origami: () => M.crane(["#F2747A", "#D9545F", "#F9A5A5"]),
  celestial: () => { const s = M.sunrays("#E9C46A", "#F6DE9A", 32); return { ...s, shapes: [...s.shapes, { d: "M106 54A46 46 0 1 0 106 146A60 60 0 0 1 106 54Z", fill: "#27345F" }] }; },
  postcard: () => M.rose(pinkRose),
  scrapbook: () => M.flower(["#E9637F", "#F9C6D1", "#F2B84B", "#FFFFFF"], 6, 34),
  stainedglass: () => sq(Array.from({ length: 8 }, (_, i): Shape => ({ d: M.softPetal(100, 100, (PI * i) / 4, 92, 32), fill: ["#C8372D", "#F3C53C", "#2C6FB5", "#2E8B6F"][i % 4], stroke: "#1B1423", width: 5 })).concat([{ d: circle(100, 100, 20), fill: "#FFF3C9", stroke: "#1B1423", width: 5 }])),
  santorini: () => M.flower(["#E0348B", "#F277B5", "#FFFFFF"], 5, 44),
  lemongrove: () => M.lemon(["#FFD93B", "#F6C324"], ["#3E7B45", "#5C9A56"]),
  sakura: () => M.blossom(["#F9B8C4", "#F7A0B0", "#B33B5B"]),
  meadow: () => { const f = M.wildflower(1, ["#FFFFFF", "#F6B90A"], "#6E8F47"); return { w: 120, h: 120, shapes: [{ d: circle(60, 60, 58), fill: "#C9D09A" }, ...f.shapes.slice(3)] }; },
  tropical: () => M.monstera("#1B7F62", "#8CCFB0"),
  elephants: () => M.elephant(["#7C6A86", "#5F4F6B", "#D81E5B", "#FFC93C", "#1B998B"]),
  balloons: () => M.balloon(["#E4572E", "#F6B24B", "#E4572E", "#FFF1D6"]),
  rosegold: () => sq([{ d: M.poly([100, 6], [182, 53], [100, 100]), fill: "#F7DAD5" }, { d: M.poly([182, 53], [182, 147], [100, 100]), fill: "#D69489" }, { d: M.poly([182, 147], [100, 194], [100, 100]), fill: "#C98579" }, { d: M.poly([100, 194], [18, 147], [100, 100]), fill: "#E3AAA1" }, { d: M.poly([18, 147], [18, 53], [100, 100]), fill: "#F9E7E2" }, { d: M.poly([18, 53], [100, 6], [100, 100]), fill: "#EFC4BC" }, { d: M.poly([100, 6], [182, 53], [182, 147], [100, 194], [18, 147], [18, 53]), stroke: "#B8735F", width: 4 }]),
  velvetrose: () => M.rose(["#4A0D22", "#6B1530", "#8C2142", "#B53A5A", "#D86A80"]),
  chikankari: () => M.flower(["#A9D0C6", "#D9EDE8", "#7FB3A7", "#FFFFFF"], 8, 24),
  henna: () => M.paisley("#7B3416", "#EBCFA8"),
  popart: () => sq([{ d: M.heartPath(100, 96, 84), fill: "#FF3D7F", stroke: "#151515", width: 9 }, { d: "M52 66C56 50 66 44 76 46", stroke: "#FFFFFF", width: 10, round: true }]),
  pixel: () => M.pixels([".##...##.", "####.####", "#o#######", "#o#######", "#########", ".#######.", "..#####..", "...###...", "....#...."], { "#": "#FF3D6E", o: "#FFC2D6" }),
};
const kept = new Map<string, Art>();
export function emblem(id: SceneId, hue = 0) {
  const key = `${id}${hue}`;
  if (!kept.has(key)) { const a = MAKE[id](); kept.set(key, hue ? { ...a, shapes: shiftShapes(a.shapes, hue) } : a); }
  return kept.get(key)!;
}
