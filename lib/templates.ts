import type { SceneId } from "./art/scenes";
import { buildDesigns } from "./designs";
import type { EffectId } from "./effects";
import type { OutlineId } from "./art/frames";
import type { TuneId } from "./music";
import { settle, shift } from "./color";
import type { InvitationData, OpeningId, TemplateId } from "./schema";

export const TAGS = [
  { id: "modern", label: "Modern" }, { id: "royal", label: "Royal" }, { id: "floral", label: "Floral" }, { id: "craft", label: "Indian crafts" },
  { id: "destination", label: "Destination" }, { id: "minimal", label: "Minimal" }, { id: "playful", label: "Playful" },
  { id: "hindu", label: "Hindu", faith: true }, { id: "muslim", label: "Muslim", faith: true }, { id: "sikh", label: "Sikh", faith: true }, { id: "christian", label: "Christian", faith: true }, { id: "jain", label: "Jain", faith: true },
  { id: "buddhist", label: "Buddhist", faith: true }, { id: "jewish", label: "Jewish", faith: true }, { id: "parsi", label: "Parsi", faith: true }, { id: "interfaith", label: "Interfaith", faith: true },
] as const;
/** Designs whose picture carries a faith's own symbol, which the couple can leave out. */
export const HAS_SYMBOL: readonly string[] = ["templebells", "kalash", "minaret", "noorgeometry", "goldenwater", "kesri", "whitechapel", "candlelit", "marbletemple", "auspicious", "stupadawn", "bodhitree", "chuppah", "pomegranate"];
export type Tag = (typeof TAGS)[number]["id"];

export type Template = {
  id: TemplateId;
  name: string;
  palette: string;
  description: string;
  colors: {
    bg: string; alt: string; ink: string; soft: string; accent: string; onAccent: string; line: string; panel: string;
    /** Names and headings. */
    title: string;
  };
  swatches: string[];
  /** Traditional line shown above the names unless the couple writes their own. */
  blessing: string;
  /** Which event layout and photo frame this design uses. */
  events: "frame" | "ticket" | "table" | "path" | "timeline" | "bento" | "poster" | "polaroid" | "stub" | "arch";
  frame: "rect" | "oval" | "garland" | "deco" | "stitched" | "moon" | "window" | "cover" | OutlineId;
  /** Set on designs that open with a full picture, drawn by lib/art/scenes.ts. */
  scene?: SceneId;
  /** Lettering colours on that picture. */
  on?: { title: string; ink: string; soft: string; accent: string };
  skin?: {
    round: string;
    head: "center" | "left" | "tag" | "rule";
    edge: "none" | "wave" | "scallop" | "zigzag" | "hills" | "trees" | "palace" | "grass" | "clouds" | "torn" | "blocks" | "stripes" | "airmail" | "tiles";
    tex: "none" | "dots" | "grid" | "diamond" | "rays" | "chips" | "halftone" | "contour" | "stars" | "ruled" | "weave" | "aurora";
  };
  tags: Tag[];
  align?: "left";
  caps?: boolean;
  plate?: "glass";
  join?: "&" | "and" | "weds";
  /** Colour turn chosen by the couple, in degrees. */
  hue?: number;
  /** Small drawings through the page. */
  bare?: boolean;
  /** CSS text-shadow for the names. */
  shadow?: string;
  /** Starting choices when a couple picks this design. */
  starts: { opening: OpeningId; effect: EffectId; tune: TuneId };
  fonts: { display: string; body: string; /** Multiplier so all display faces look the same size. */ scale: number; };
};

// Fallbacks carry Devanagari (Mukta, Yatra One) and Arabic (Amiri), so names typed in Hindi or Marathi still look right.
const BODY_SANS = `"Mukta", "Amiri", system-ui, sans-serif`;
const BODY_SERIF = `"EB Garamond", "Amiri", "Mukta", Georgia, serif`;

const CLASSICS: Record<Exclude<TemplateId, SceneId>, Template> = {
  royal: {
    id: "royal",
    tags: ["royal"],
    name: "Royal Indian Wedding",
    palette: "Maroon and gold",
    description: "Palace windows, fine gold linework and a deep maroon ground. Made for grand, formal celebrations.",
    colors: { bg: "#4A0A1C", alt: "#3A0715", ink: "#F6E6CC", soft: "#D9B99A", accent: "#D9AE5F", onAccent: "#3A0715", line: "#A47838", panel: "#5A1025", title: "#EBC77E" },
    swatches: ["#4A0A1C", "#7B1E36", "#D9AE5F", "#F6E6CC"],
    blessing: "", events: "frame", frame: "arch", starts: { opening: "doors", effect: "sparkle", tune: "shehnai" },
    fonts: { display: `"Rozha One", Georgia, serif`, body: BODY_SERIF, scale: 1 },
  },
  minimal: {
    id: "minimal",
    tags: ["minimal"],
    name: "Minimal Elegant",
    palette: "Ivory and beige",
    description: "Wide margins, light lettering and one large photograph. Nothing on the page that isn't needed.",
    colors: { bg: "#FBF8F1", alt: "#F0E9DC", ink: "#3B352C", soft: "#756B5C", accent: "#6F614B", onAccent: "#FBF8F1", line: "#CFC3AE", panel: "#FBF8F1", title: "#2E2921" },
    swatches: ["#FBF8F1", "#F0E9DC", "#CFC3AE", "#3B352C"],
    blessing: "", events: "table", frame: "rect", starts: { opening: "none", effect: "none", tune: "evening" },
    fonts: { display: `"Cormorant Garamond", "Mukta", Georgia, serif`, body: BODY_SANS, scale: 1.16 },
  },
  floral: {
    id: "floral",
    tags: ["floral"],
    name: "Floral Romance",
    palette: "Pastel pink",
    description: "Rose sprays, drifting petals and handwritten names. Soft and sunny, lovely for a garden or daytime wedding.",
    colors: { bg: "#FDF0F0", alt: "#F9E1E3", ink: "#5E3A45", soft: "#8A5F6B", accent: "#B4506C", onAccent: "#FFFFFF", line: "#EDB9C3", panel: "#FFF9F8", title: "#A8405D" },
    swatches: ["#FDF0F0", "#F4B8C4", "#B4506C", "#8FA583"],
    blessing: "", events: "path", frame: "oval", starts: { opening: "envelope", effect: "petals", tune: "evening" },
    fonts: { display: `"Great Vibes", "Yatra One", cursive`, body: BODY_SERIF, scale: 1.28 },
  },
  traditional: {
    id: "traditional",
    tags: ["craft", "hindu"],
    name: "Traditional Hindu Wedding",
    palette: "Red and gold",
    description: "Marigold toran over the doorway, lit diyas and a Ganesh blessing at the top, like the printed card at home.",
    colors: { bg: "#FFF3D6", alt: "#FBE3AE", ink: "#5A1A0E", soft: "#85432B", accent: "#B3171E", onAccent: "#FFF3D6", line: "#DFA43A", panel: "#FFFAEB", title: "#B3171E" },
    swatches: ["#B3171E", "#E07A10", "#F8C22E", "#FFF3D6"],
    blessing: "॥ श्री गणेशाय नमः ॥", events: "ticket", frame: "garland", starts: { opening: "curtain", effect: "marigold", tune: "sanai" },
    fonts: { display: `"Yatra One", Georgia, serif`, body: BODY_SANS, scale: 0.94 },
  },
  luxury: {
    id: "luxury",
    tags: ["modern", "minimal"],
    name: "Modern Luxury",
    palette: "Black and champagne gold",
    description: "Art deco lines and engraved capitals on black. Suited to an evening reception or a black-tie dinner.",
    colors: { bg: "#100E0C", alt: "#1A1714", ink: "#EFE6D6", soft: "#B3A68F", accent: "#D8BE8C", onAccent: "#100E0C", line: "#6B5C40", panel: "#1C1916", title: "#E6D0A3" },
    swatches: ["#100E0C", "#3A3228", "#D8BE8C", "#EFE6D6"],
    blessing: "", events: "timeline", frame: "deco", starts: { opening: "envelope", effect: "sparkle", tune: "evening" },
    fonts: { display: `"Marcellus", "Mukta", Georgia, serif`, body: BODY_SANS, scale: 0.86 },
  },
  temple: {
    id: "temple",
    tags: ["hindu", "craft", "royal"],
    name: "South Indian Temple",
    palette: "Banana leaf green and brass",
    description: "Banana leaves over the doorway, a kolam at the threshold and the warm shine of temple brass.",
    colors: { bg: "#0F3B2C", alt: "#0A2E22", ink: "#F7EFD8", soft: "#C9CFA9", accent: "#E3B64F", onAccent: "#0A2E22", line: "#5C7A48", panel: "#164836", title: "#F0C966" },
    swatches: ["#0F3B2C", "#4E8B3A", "#E3B64F", "#F7EFD8"],
    blessing: "", events: "frame", frame: "gopuram", starts: { opening: "lamp", effect: "marigold", tune: "nadaswaram" },
    fonts: { display: `"Arima", "Mukta", Georgia, serif`, body: BODY_SANS, scale: 0.95 },
  },
  phulkari: {
    id: "phulkari",
    tags: ["sikh", "craft", "playful"],
    name: "Punjabi Phulkari",
    palette: "Magenta, orange and mustard",
    description: "Bold phulkari embroidery stitched along every edge. Loud, happy and ready for the dhol.",
    colors: { bg: "#FFF6E3", alt: "#FFE7BD", ink: "#4B1238", soft: "#7C3F62", accent: "#C2186B", onAccent: "#FFF6E3", line: "#F0A23A", panel: "#FFFDF6", title: "#B3125F" },
    swatches: ["#C2186B", "#F07F1B", "#F4BE2C", "#2B8A5B"],
    blessing: "", events: "ticket", frame: "stitched", starts: { opening: "curtain", effect: "confetti", tune: "bhangra" },
    fonts: { display: `"Galada", "Yatra One", cursive`, body: BODY_SANS, scale: 1.05 },
  },
  nikah: {
    id: "nikah",
    tags: ["muslim", "royal"],
    name: "Emerald Nikah",
    palette: "Emerald, pearl and gold",
    description: "Eight-pointed star lattice, a pointed arch and hanging lanterns, with Bismillah above the names.",
    colors: { bg: "#F7F4EA", alt: "#E6EEE4", ink: "#1E3B33", soft: "#54706A", accent: "#0E6B55", onAccent: "#F7F4EA", line: "#C6A75A", panel: "#FFFEFA", title: "#0B5C48" },
    swatches: ["#0E6B55", "#7FB3A0", "#C6A75A", "#F7F4EA"],
    blessing: "بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ", events: "frame", frame: "ogee", starts: { opening: "doors", effect: "sparkle", tune: "evening" },
    fonts: { display: `"Reem Kufi", "Mukta", sans-serif`, body: BODY_SERIF, scale: 0.92 },
  },
  midnight: {
    id: "midnight",
    tags: ["destination"],
    name: "Midnight Lanterns",
    palette: "Deep navy and lantern gold",
    description: "A crescent moon, a sky of stars and paper lanterns rising. Best for evening pheras and open-air sangeets.",
    colors: { bg: "#111B3D", alt: "#0B132E", ink: "#ECEBFA", soft: "#A9B0D6", accent: "#FFC46B", onAccent: "#111B3D", line: "#4A5690", panel: "#1A2650", title: "#FFD995" },
    swatches: ["#111B3D", "#3D4B8F", "#FFC46B", "#ECEBFA"],
    blessing: "", events: "timeline", frame: "moon", starts: { opening: "lamp", effect: "lanterns", tune: "maand" },
    fonts: { display: `"Philosopher", "Mukta", Georgia, serif`, body: BODY_SANS, scale: 0.94 },
  },
  coastal: {
    id: "coastal",
    tags: ["destination"],
    name: "Coastal Sunset",
    palette: "Coral, sand and sea",
    description: "A low sun, palms and slow waves. For beach weddings in Goa, Kerala and Alibaug, or a seaside church.",
    colors: { bg: "#FFE9DA", alt: "#D9EDEA", ink: "#21454C", soft: "#4C6F74", accent: "#C24E3C", onAccent: "#FFFFFF", line: "#F2AE8E", panel: "#FFF8F2", title: "#17606A" },
    swatches: ["#F58F6C", "#FFC58A", "#2F8E95", "#FFE9DA"],
    blessing: "", events: "path", frame: "window", starts: { opening: "scroll", effect: "none", tune: "garba" },
    fonts: { display: `"Italiana", "Mukta", Georgia, serif`, body: BODY_SANS, scale: 1.12 },
  },
};

/** Scene designs first, then the ten the app began with. */
export const TEMPLATES: Record<TemplateId, Template> = { ...buildDesigns(), ...CLASSICS };
export const TEMPLATE_LIST = Object.values(TEMPLATES);

export function templateVars(t: Template): React.CSSProperties {
  const c = t.colors;
  return {
    "--bg": c.bg, "--alt": c.alt, "--ink": c.ink, "--soft": c.soft, "--accent": c.accent, "--on-accent": c.onAccent,
    "--line": c.line, "--panel": c.panel, "--title": c.title,
    "--round": t.skin?.round ?? "1rem",
    "--display": t.fonts.display, "--body": t.fonts.body, "--ds": t.fonts.scale,
  } as React.CSSProperties;
}

/** Lettering a couple can swap in. All of these are already loaded for some design. */
export const LETTERING = {
  rozha: { label: "Bold serif", display: "Rozha One", scale: 0.95 }, playfair: { label: "Classic", display: "Playfair Display", scale: 0.95 },
  cinzel: { label: "Carved", display: "Cinzel", scale: 0.8 }, forum: { label: "Light serif", display: "Forum", scale: 1.12 },
  vibes: { label: "Flowing script", display: "Great Vibes", scale: 1.28 }, parisienne: { label: "Soft script", display: "Parisienne", scale: 1.24 },
  caveat: { label: "Handwritten", display: "Caveat", scale: 1.3 }, lobster: { label: "Festive", display: "Lobster Two", scale: 1.05 },
  josefin: { label: "Clean", display: "Josefin Sans", scale: 1.08 }, abril: { label: "Poster", display: "Abril Fatface", scale: 0.92 }, yatra: { label: "Indian", display: "Yatra One", scale: 0.94 },
} as const;
export const HUES = [0, 45, 90, 135, 180, 225, 270, 315] as const;

/** No changes to the design. */
export const plainCustom = (): InvitationData["custom"] => ({ hue: 0, lettering: "", frame: "", events: "", join: "", symbol: true, drawings: true, still: false });

/** The design as this couple has adjusted it. Page, cards and video all start from here. */
export function designOf(d: InvitationData): Template {
  const base = TEMPLATES[d.template];
  const c = d.custom;
  const t: Template = { ...base };
  if (c.frame) t.frame = c.frame as Template["frame"];
  if (c.events) t.events = c.events as Template["events"];
  if (c.join) t.join = c.join;
  if (c.lettering) { const l = LETTERING[c.lettering as keyof typeof LETTERING]; t.fonts = { ...t.fonts, display: `"${l.display}", "Yatra One", "Mukta", "Amiri", serif`, scale: l.scale }; }
  t.bare = !c.drawings;
  if (c.hue && base.scene) {
    const turn = <T extends Record<string, string>>(o: T) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, shift(v, c.hue)])) as T;
    t.hue = c.hue;
    t.colors = settle(turn(t.colors));
    if (t.on) t.on = turn(t.on);
    t.shadow = t.shadow?.replace(/#[0-9A-Fa-f]{3,8}/g, (v) => shift(v, c.hue));
  }
  return t;
}

/** The line above the names, or nothing if the couple turned it off. */
export function blessingLine(d: InvitationData) {
  return d.showBlessing ? d.blessing || TEMPLATES[d.template].blessing : "";
}

const luma = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).reduce((a, v, i) => a + v * [0.299, 0.587, 0.114][i], 0);
/** Colours for words that sit on the picture. */
export function pictureVars(t: Template): React.CSSProperties {
  if (!t.on) return {};
  return { "--title": t.on.title, "--ink": t.on.ink, "--soft": t.on.soft, "--accent": t.on.accent, "--on-accent": luma(t.on.accent) > 0.55 ? "#1D1016" : "#FFFFFF", ...(t.shadow ? { "--shadow": t.shadow } : {}) } as React.CSSProperties;
}
