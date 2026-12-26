/** Turns a colour round the wheel in OKLCH, so it keeps its lightness and text stays as readable as before. */
const kept = new Map<string, string>();
const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toSrgb = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

export function shift(hex: string, deg: number): string {
  if (!deg || hex[0] !== "#") return hex;
  const key = hex + deg;
  const had = kept.get(key);
  if (had) return had;
  const full = hex.length < 7 ? "#" + Array.from(hex.slice(1), (c) => c + c).join("") : hex;
  const [r, g, b] = [1, 3, 5].map((i) => toLinear(parseInt(full.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  let C = Math.hypot(A, B);
  const h = Math.atan2(B, A) + (deg * Math.PI) / 180;
  let rgb: number[] = [];
  // Ease the strength down until the colour exists on a screen.
  for (let i = 0; i < 24; i++, C *= 0.92) {
    const [a2, b2] = [C * Math.cos(h), C * Math.sin(h)];
    const l2 = (L + 0.3963377774 * a2 + 0.2158037573 * b2) ** 3;
    const m2 = (L - 0.1055613458 * a2 - 0.0638541728 * b2) ** 3;
    const s2 = (L - 0.0894841775 * a2 - 1.291485548 * b2) ** 3;
    rgb = [4.0767416621 * l2 - 3.3077115913 * m2 + 0.2309699292 * s2, -1.2684380046 * l2 + 2.6097574011 * m2 - 0.3413193965 * s2, -0.0041960863 * l2 - 0.7034186147 * m2 + 1.707614701 * s2];
    if (rgb.every((v) => v > -0.002 && v < 1.002)) break;
  }
  const out = "#" + rgb.map((v) => Math.round(Math.min(1, Math.max(0, toSrgb(Math.max(0, v)))) * 255).toString(16).padStart(2, "0")).join("").toUpperCase() + full.slice(7);
  kept.set(key, out);
  return out;
}

const light = (hex: string) => [0.2126, 0.7152, 0.0722].reduce((sum, k, i) => sum + k * toLinear(parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255), 0);
const contrast = (a: string, b: string) => { const [x, y] = [light(a), light(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

/** Nudges a colour darker or lighter, only as far as it needs to read on these grounds. */
export function readable(hex: string, grounds: string[], least = 4.5): string {
  const end = light(grounds[0]) > 0.18 ? 0 : 255;
  let out = hex;
  for (let i = 1; i <= 25 && grounds.some((g) => contrast(out, g) < least); i++) out = "#" + [1, 3, 5].map((k) => { const v = parseInt(hex.slice(k, k + 2), 16); return Math.round(v + (end - v) * i * 0.04).toString(16).padStart(2, "0"); }).join("").toUpperCase();
  return out;
}

/** Makes sure a set of page colours can be read, whatever turn it has been given. */
export function settle<T extends { bg: string; alt: string; panel: string; ink: string; soft: string; accent: string; onAccent: string; title: string }>(c: T): T {
  const grounds = [c.bg, c.alt, c.panel];
  return { ...c, ink: readable(c.ink, grounds), soft: readable(c.soft, grounds), title: readable(c.title, grounds, 3), accent: readable(readable(c.accent, [c.onAccent]), [c.bg], 3) };
}
