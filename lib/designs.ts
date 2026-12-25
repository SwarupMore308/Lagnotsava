import type { SceneId } from "./art/scenes";
import type { EffectId } from "./effects";
import type { TuneId } from "./music";
import type { OpeningId } from "./schema";
import type { Template } from "./templates";

/**
 * The scene designs. The picture for each lives in lib/art/scenes.ts under the
 * same id; this file gives it colours, lettering, layout and a sample couple.
 */

const SANS = `"Mukta", "Amiri", system-ui, sans-serif`;
const SERIF = `"EB Garamond", "Amiri", "Mukta", Georgia, serif`;
// Names can be typed in any script, so every face falls back to ones that carry it.
const face = (name: string, scale: number, body = SANS): Template["fonts"] => ({ display: `"${name}", "Yatra One", "Mukta", "Amiri", serif`, body, scale });

type Row = {
  name: string; tags: Template["tags"]; palette: string; description: string;
  /** Page: ground, second ground, text, quiet text, accent, text on accent, lines, panels, headings. */
  page: string;
  /** Lettering on the picture: names, text, quiet text, accent. */
  on: string;
  swatches: string; fonts: Template["fonts"];
  frame: Template["frame"]; events: Template["events"]; skin: Template["skin"];
  starts: [OpeningId, EffectId, TuneId];
  more?: Partial<Pick<Template, "align" | "caps" | "plate" | "join" | "blessing" | "shadow">>;
};

const ROWS: Record<SceneId, Row> = {
  marigoldpop: { name: "Marigold Pop", tags: ["modern", "floral"], palette: "Hot pink and marigold", description: "Giant flat marigolds bursting in from every corner.",
    page: "#FFF4E0 #FFE1C2 #5C1130 #8F3A5A #E3265F #FFFFFF #FFB938 #FFFFFF #D01B52", on: "#FFF6DF #FFFFFF #FFE3EC #FFD54A", swatches: "#E3265F #FFA21A #FFD54A #0B6E4F",
    fonts: face("Shrikhand", 0.9), frame: "flower", events: "bento", skin: { round: "1.75rem", head: "center", edge: "scallop", tex: "none" }, starts: ["curtain", "marigold", "garba"] },
  palace: { name: "Palace at Dusk", tags: ["royal", "destination"], palette: "Plum, coral and gold", description: "A lit palace on a lake as the sun goes down.",
    page: "#2B1346 #3B1650 #FBE9D7 #D9B4C4 #FFB56B #2B1346 #8B4A78 #3F1B58 #FFD79A", on: "#FFE9C4 #FFF3E2 #F9D3C0 #FFC98A", swatches: "#2B1346 #E2685A #FFB56B #FFE9B8",
    fonts: face("Cinzel Decorative", 0.72, SERIF), frame: "arch", events: "arch", skin: { round: "0", head: "center", edge: "palace", tex: "none" }, starts: ["doors", "sparkle", "shehnai"] },
  peacock: { name: "Peacock Plume", tags: ["royal", "craft"], palette: "Teal, emerald and brass", description: "A full fan of peacock feathers that sway as you arrive.",
    page: "#073B40 #0A4A4C #EAF4E6 #A9CFC2 #E0B95A #073B40 #2B7A73 #0C5254 #F2D68A", on: "#F6DE9A #EAF4E6 #BFE0D2 #E0B95A", swatches: "#073B40 #1F8A70 #1BA39C #C9A84C",
    fonts: face("Limelight", 0.85), frame: "ogee", events: "frame", skin: { round: "0", head: "rule", edge: "wave", tex: "none" }, starts: ["curtain", "sparkle", "maand"] },
  lotuspond: { name: "Lotus Pond", tags: ["floral"], palette: "Blush pink and water green", description: "Lotuses floating on still water under a pale moon.",
    page: "#FFF7F3 #E3F1EB #24504A #5B827B #C9587A #FFFFFF #A9D3C6 #FFFFFF #B5476A", on: "#B5476A #24504A #4F7A72 #C9587A", swatches: "#FCE4E6 #F6A9BC #5EA394 #2F7565",
    fonts: face("Forum", 1.12, SERIF), frame: "round", events: "path", skin: { round: "2rem", head: "center", edge: "wave", tex: "none" }, starts: ["scroll", "petals", "evening"] },
  pichwai: { name: "Pichwai Garden", tags: ["craft", "royal"], palette: "Deep green, lotus pink and gold", description: "Rows of lotus buds around a gold-edged medallion, after temple cloth paintings.",
    page: "#FBF1DC #F3E3C1 #173F38 #55766A #A33B58 #FFFFFF #D9A441 #FFFAEE #0D3B36", on: "#0D3B36 #173F38 #55766A #A33B58", swatches: "#0D3B36 #F08FA8 #D9A441 #FBF1DC",
    fonts: face("Yeseva One", 0.94, SERIF), frame: "oval", events: "frame", skin: { round: "0", head: "center", edge: "scallop", tex: "none" }, starts: ["curtain", "petals", "shehnai"], more: { blessing: "॥ श्री ॥" } },
  warli: { name: "Warli Dance", tags: ["craft", "playful"], palette: "Terracotta and rice white", description: "White Warli figures dancing in a ring on a mud wall.",
    page: "#A3432A #8E3822 #FFF4E2 #F3CDB4 #FFF4E2 #8E3822 #D98B6B #B04C31 #FFF4E2", on: "#FFF4E2 #FFF4E2 #F9DCC6 #FFD9A8", swatches: "#A3432A #7E2E1B #FFF4E2 #D98B6B",
    fonts: face("Caveat", 1.3), frame: "rect", events: "timeline", skin: { round: "0", head: "left", edge: "zigzag", tex: "none" }, starts: ["none", "none", "sanai"] },
  madhubani: { name: "Madhubani Colours", tags: ["craft"], palette: "Red, yellow, green and ink", description: "Two bright fish, a painted sun and a border of leaves.",
    page: "#FFF8E6 #FFE9B0 #1A1A1A #5A4C3A #D62828 #FFFFFF #F2A900 #FFFFFF #1D4E9E", on: "#D62828 #1A1A1A #5A4C3A #1D4E9E", swatches: "#D62828 #F2A900 #1B7F5C #1D4E9E",
    fonts: face("Yatra One", 0.94), frame: "scallop", events: "ticket", skin: { round: "0", head: "center", edge: "zigzag", tex: "none" }, starts: ["curtain", "leaves", "sanai"], more: { blessing: "॥ श्री गणेशाय नमः ॥" } },
  blockprint: { name: "Jaipur Block Print", tags: ["craft"], palette: "Indigo and madder on cotton", description: "Hand-block flowers on cream cotton with a stamped border.",
    page: "#FCF8EE #F2E8D2 #1F2E52 #5D6785 #C23B22 #FFFFFF #1F3A78 #FFFFFF #1F3A78", on: "#1F3A78 #1F2E52 #5D6785 #C23B22", swatches: "#1F3A78 #C23B22 #E8A13A #F7F0E1",
    fonts: face("Young Serif", 0.95, SERIF), frame: "stamp", events: "table", skin: { round: "0", head: "tag", edge: "none", tex: "diamond" }, starts: ["envelope", "none", "maand"] },
  ajrakh: { name: "Ajrakh Night", tags: ["craft", "modern"], palette: "Indigo, madder and cream", description: "Enormous turning medallions from Kutch block printing.",
    page: "#14213D #1B2C50 #F1E3C6 #AEB9D3 #E8A13A #14213D #4F74B5 #1E3059 #F1E3C6", on: "#F6EBD2 #F1E3C6 #C3CCE0 #E8A13A", swatches: "#14213D #7A1E1E #E8A13A #F1E3C6",
    fonts: face("Chonburi", 0.8), frame: "octagon", events: "poster", skin: { round: "0", head: "left", edge: "none", tex: "dots" }, starts: ["doors", "none", "garba"] },
  kanjivaram: { name: "Kanjivaram Silk", tags: ["craft", "royal"], palette: "Purple silk, magenta and zari", description: "A silk sari come to life: temple border on one side, gold butis across the field.",
    page: "#FFF6E6 #F9E4EC #4B1560 #7F5290 #C2185B #FFFFFF #E9BE5A #FFFFFF #4B1560", on: "#F6D98A #FFF1DA #E6C6EC #F6A9C8", swatches: "#4B1560 #C2185B #E9BE5A #FFF6E6",
    fonts: face("Playfair Display", 0.95, SERIF), frame: "gopuram", events: "frame", skin: { round: "0", head: "left", edge: "zigzag", tex: "none" }, starts: ["lamp", "marigold", "nadaswaram"], more: { align: "left" } },
  rangoli: { name: "Rangoli Lights", tags: ["playful", "craft"], palette: "Aubergine and festival brights", description: "A turning rangoli ringed with flickering lamps.",
    page: "#2B0E33 #3A1444 #FCEBDC #D3AECF #FFB400 #2B0E33 #7A3A7E #431A4F #FFD166", on: "#FFE08A #FCEBDC #E9C8E2 #FF8FA8", swatches: "#FF4F79 #FFB400 #2EC4B6 #8E44EC",
    fonts: face("Lobster Two", 1.05), frame: "flower", events: "bento", skin: { round: "1.25rem", head: "center", edge: "scallop", tex: "none" }, starts: ["lamp", "sparkle", "garba"] },
  flowercanopy: { name: "Phoolon ki Chaadar", tags: ["floral"], palette: "Blush, rose and marigold", description: "Strings of jasmine, roses and marigold hanging over the page.",
    page: "#FFF6F1 #FFE6DF #5B2F33 #92666A #C94566 #FFFFFF #F3B7AE #FFFFFF #B63A5B", on: "#B63A5B #5B2F33 #8A5A5E #C94566", swatches: "#FFE3DC #EE6C8A #F29A1F #7E9B6C",
    fonts: face("Parisienne", 1.24, SERIF), frame: "arch", events: "polaroid", skin: { round: "1rem", head: "center", edge: "scallop", tex: "none" }, starts: ["curtain", "petals", "shehnai"] },
  festoon: { name: "Lights in the Pines", tags: ["destination"], palette: "Forest green and lamplight", description: "String lights over a clearing, with fireflies in the grass.",
    page: "#12291F #1A382B #EFF3DC #AFC3A8 #F2C76A #12291F #48694F #1D4031 #FFE3A1", on: "#FFF0C4 #F3F6E2 #C9D8BD #F2C76A", swatches: "#0B1F1A #3B5A3C #FFD77A #FFF1C2",
    fonts: face("Josefin Sans", 1.08), frame: "rect", events: "timeline", skin: { round: ".25rem", head: "left", edge: "trees", tex: "none" }, starts: ["lamp", "fireflies", "evening"] },
  fireworks: { name: "Fireworks Finale", tags: ["playful", "royal"], palette: "Midnight violet and sparks", description: "Bright bursts over a lit-up palace skyline.",
    page: "#150F3A #21164F #F3EEFF #B9AEE0 #FFD166 #150F3A #5A4A9A #2A1C62 #FFE7A8", on: "#FFF3C9 #FFFFFF #DCD2FA #FF9DBB", swatches: "#0A0B2A #FF5D8F #4CC9F0 #FFD166",
    fonts: face("Abril Fatface", 0.92), frame: "round", events: "bento", skin: { round: "1rem", head: "center", edge: "palace", tex: "none" }, starts: ["lamp", "confetti", "bhangra"] },
  disco: { name: "Disco Sangeet", tags: ["modern", "playful"], palette: "Purple, magenta and coral", description: "A mirror ball, moving beams and a checkered dance floor.",
    page: "#2A0A4A #3D0C6B #FFF0FA #E0B4E8 #FFD166 #2A0A4A #A3197C #4A1280 #FF9BD2", on: "#FFFFFF #FFF0FA #FFD3EC #FFD166", swatches: "#3D0C6B #A3197C #FF5E62 #37E2D5",
    fonts: face("Monoton", 0.66), frame: "round", events: "poster", skin: { round: "1rem", head: "center", edge: "none", tex: "dots" }, starts: ["curtain", "confetti", "bhangra"], more: { join: "&" } },
  filmposter: { name: "Retro Film Poster", tags: ["modern", "playful"], palette: "Tangerine, red and teal", description: "Sunburst, roses and a title worthy of the big screen.",
    page: "#FFF0CF #FBD58A #5A1020 #8D4A33 #D7263D #FFF3D6 #F2762E #FFF9E8 #B3123F", on: "#B3123F #5A1020 #7A2A1C #1C6E72", swatches: "#F9B233 #F2762E #D7263D #1C6E72",
    fonts: face("Rakkas", 1.1), frame: "scallop", events: "ticket", skin: { round: "0", head: "tag", edge: "scallop", tex: "rays" }, starts: ["curtain", "marigold", "bhangra"] },
  vinyl: { name: "Our Favourite Record", tags: ["modern", "playful"], palette: "Cream, orange, mustard and teal", description: "A spinning record and seventies stripes, for couples who met over music.",
    page: "#F4E3C1 #EBD3A2 #1F3A47 #5C6E72 #E4572E #FFF6E2 #F3A712 #FBF1DA #1F3A47", on: "#E4572E #1F3A47 #46606A #2E7F7A", swatches: "#E4572E #F3A712 #2E7F7A #1F3A47",
    fonts: face("Righteous", 0.9), frame: "round", events: "poster", skin: { round: "2rem", head: "left", edge: "stripes", tex: "none" }, starts: ["none", "none", "evening"], more: { align: "left", join: "&" } },
  boardingpass: { name: "Boarding Pass", tags: ["modern", "destination"], palette: "Sky blue, white and coral", description: "Your names as two cities on a ticket, for a wedding worth flying to.",
    page: "#F1FAFD #DCF1F8 #15394A #53788A #E4572E #FFFFFF #A9D3E3 #FFFFFF #15394A", on: "#15394A #15394A #53788A #E4572E", swatches: "#8FD0EE #FFFFFF #E4572E #15394A",
    fonts: face("Bricolage Grotesque", 0.95), frame: "pill", events: "stub", skin: { round: "1.25rem", head: "left", edge: "none", tex: "none" }, starts: ["envelope", "none", "evening"], more: { join: "&" } },
  mountains: { name: "Mountain Mist", tags: ["destination"], palette: "Dawn pink and slate blue", description: "Layers of misty hills, dark pines and an early sun.",
    page: "#FDF3EE #F3DDDA #263C58 #6F6A8C #A3506A #FFFFFF #D9B3B8 #FFFFFF #35507A", on: "#263C58 #2F4666 #5D5E80 #A3506A", swatches: "#F7C3B2 #9E7F9B #465476 #14263B",
    fonts: face("Instrument Serif", 1.18), frame: "arch", events: "table", skin: { round: ".5rem", head: "left", edge: "hills", tex: "none" }, starts: ["scroll", "none", "evening"] },
  desert: { name: "Desert Camp", tags: ["destination", "royal"], palette: "Indigo sky and warm sand", description: "Lit tents among the dunes under a crescent moon.",
    page: "#2A1B4E #3A2360 #FFEFD8 #D8B7C6 #FFB545 #2A1B4E #8A4A78 #46296E #FFD98A", on: "#FFE3A8 #FFF3E0 #E9C9D6 #FFB545", swatches: "#1E1B4B #D65A5A #F6A25C #FFF1D6",
    fonts: face("Philosopher", 0.96), frame: "ogee", events: "timeline", skin: { round: "0", head: "center", edge: "hills", tex: "none" }, starts: ["lamp", "fireflies", "maand"] },
  kites: { name: "Kite Season", tags: ["playful"], palette: "Clear blue and kite brights", description: "A sky full of kites above the rooftops, made for January.",
    page: "#F2FBFF #D6F1FB #17415A #55809A #E4322F #FFFFFF #8FD6F2 #FFFFFF #0F6FA6", on: "#FFFFFF #0E3B55 #14506F #D9202B", swatches: "#2A9DD6 #E63946 #F4B400 #7B2CBF",
    fonts: face("Fredoka", 0.98), frame: "diamond", events: "bento", skin: { round: "1.5rem", head: "center", edge: "none", tex: "none" }, starts: ["none", "confetti", "garba"], more: { shadow: "0 2px 16px #0b4a7aaa" } },
  monsoon: { name: "Monsoon Love", tags: ["destination", "playful"], palette: "Rain grey, yellow and rose", description: "Two umbrellas, soft rain and ripples on the ground.",
    page: "#EFF5F4 #D5E4E3 #24404C #5B7884 #D92B57 #FFFFFF #A9C6C4 #FFFFFF #2F5563", on: "#FFE07A #FFFFFF #DDEBEA #FFC93C", swatches: "#3E5C6B #A9C6C4 #FFC93C #F0466B",
    fonts: face("Pacifico", 0.95), frame: "round", events: "path", skin: { round: "1.5rem", head: "center", edge: "wave", tex: "none" }, starts: ["none", "none", "evening"] },
  sageline: { name: "Sage Line", tags: ["minimal", "floral"], palette: "Sage and cream", description: "One hand-drawn branch, a lot of quiet space.",
    page: "#F6F1E4 #E7E8D9 #3A4A3A #6F7F6D #6B7F67 #FFFFFF #C2CCBB #FFFFFF #4E624C", on: "#FFFDF4 #FFFDF4 #EEF1E4 #FFFDF4", swatches: "#8FA28B #A9B9A4 #F6F1E4 #3A4A3A",
    fonts: face("Tenor Sans", 0.95), frame: "leaf", events: "table", skin: { round: "0", head: "left", edge: "none", tex: "none" }, starts: ["envelope", "none", "evening"], more: { align: "left", join: "&" } },
  eucalyptus: { name: "Eucalyptus Wash", tags: ["minimal", "floral"], palette: "White, soft green and gold", description: "Layered watercolour leaves around a fine gold frame.",
    page: "#FFFFFF #EFF5EE #34473C #6D8175 #6D9180 #FFFFFF #C9A45C #FFFFFF #45604F", on: "#45604F #34473C #6D8175 #B08A3E", swatches: "#A8C3B0 #6D9180 #C9A45C #FFFFFF",
    fonts: face("Pinyon Script", 1.24, SERIF), frame: "oval", events: "frame", skin: { round: "0", head: "center", edge: "none", tex: "none" }, starts: ["envelope", "leaves", "evening"], more: { join: "&" } },
  bohoarch: { name: "Boho Arches", tags: ["modern", "minimal"], palette: "Clay, sand and ochre", description: "Stacked clay arches and tall pampas grass.",
    page: "#FBF1E6 #F1DCC7 #5A3223 #94694F #B8603F #FFFFFF #DDA07A #FFFAF4 #8C4A35", on: "#8C4A35 #5A3223 #8A5A42 #C9714E", swatches: "#F6E7D8 #C9714E #E8A15B #8C4A35",
    fonts: face("Gloock", 0.95), frame: "window", events: "arch", skin: { round: "0", head: "center", edge: "none", tex: "none" }, starts: ["scroll", "none", "maand"], more: { join: "&" } },
  papercut: { name: "Paper Cut-outs", tags: ["modern", "playful"], palette: "Cobalt, red, sun and mint", description: "Bold leaves snipped from coloured paper.",
    page: "#FFF9EF #E9F1FC #1B1B1B #595959 #1D5FBF #FFFFFF #FFC93C #FFFFFF #1D5FBF", on: "#1B1B1B #1B1B1B #595959 #E4432D", swatches: "#1D5FBF #E4432D #FFC93C #8ED1B2",
    fonts: face("DM Serif Display", 1.0), frame: "blob", events: "bento", skin: { round: "1.75rem", head: "left", edge: "wave", tex: "none" }, starts: ["none", "confetti", "garba"], more: { join: "&" } },
  terrazzo: { name: "Terrazzo", tags: ["modern", "minimal"], palette: "Blush, teal and stone chips", description: "Speckled stone, a clean arch and crisp lettering.",
    page: "#FFFDFA #F7EDE6 #2F4858 #6B808C #C0634E #FFFFFF #7FB7A6 #FFFFFF #2F4858", on: "#2F4858 #2F4858 #6B808C #C0634E", swatches: "#E08E79 #F0C27B #7FB7A6 #2F4858",
    fonts: face("Syne", 0.98), frame: "window", events: "arch", skin: { round: "1rem", head: "center", edge: "none", tex: "chips" }, starts: ["none", "none", "evening"], more: { join: "&" } },
  bauhaus: { name: "Bauhaus", tags: ["modern"], palette: "Red, yellow, blue and black", description: "Circles, quarters and triangles in primary colours.",
    page: "#F3EDE0 #E9E0CD #141414 #55504A #E03C31 #FFFFFF #141414 #FBF8F0 #141414", on: "#141414 #141414 #55504A #E03C31", swatches: "#E03C31 #F6B90A #1B4FA0 #141414",
    fonts: face("Unbounded", 0.72), frame: "quarter", events: "poster", skin: { round: "0", head: "left", edge: "tiles", tex: "none" }, starts: ["none", "none", "evening"], more: { align: "left", join: "&" } },
  bigtype: { name: "Big Type", tags: ["modern", "minimal"], palette: "One loud vermilion", description: "Your initials at billboard size and nothing in the way.",
    page: "#FFF6E9 #FFE3D3 #2A0F08 #7A4A3C #E63A1C #FFFFFF #FF9C84 #FFFFFF #E63A1C", on: "#FFFFFF #FFF6E9 #FFE3D3 #2A0F08", swatches: "#FF4B2B #E63A1C #FFF6E9 #2A0F08",
    fonts: face("Anton", 1.1), frame: "rect", events: "poster", skin: { round: "0", head: "left", edge: "none", tex: "none" }, starts: ["none", "none", "bhangra"], more: { align: "left", caps: true, join: "&" } },
  magazine: { name: "Cover Story", tags: ["modern"], palette: "Taupe, white and rust", description: "The two of you on the cover, with your initials as the masthead.",
    page: "#FBF7F2 #EFE4DA #2B211C #7A675C #B23E27 #FFFFFF #D8C7B8 #FFFFFF #2B211C", on: "#FFFFFF #FFFFFF #FFF1E6 #FFFFFF", swatches: "#D8C7B8 #A98F7E #C2452D #FFFFFF",
    fonts: face("Bodoni Moda", 0.96, SERIF), frame: "cover", events: "polaroid", skin: { round: "0", head: "left", edge: "none", tex: "none" }, starts: ["none", "none", "evening"], more: { align: "left", join: "&", shadow: "0 2px 22px #0007" } },
  newspaper: { name: "Front Page News", tags: ["modern", "playful"], palette: "Newsprint and black ink", description: "Your wedding as tomorrow's headline, set in proper columns.",
    page: "#F3ECDC #E8DDC4 #1D1A16 #6E675D #1D1A16 #F3ECDC #A89F8B #FBF7EC #1D1A16", on: "#1D1A16 #1D1A16 #5A5347 #8C1D22", swatches: "#F3ECDC #D9CBAE #6E675D #1D1A16",
    fonts: face("Playfair Display", 0.95, SERIF), frame: "rect", events: "table", skin: { round: "0", head: "rule", edge: "none", tex: "none" }, starts: ["none", "none", "evening"], more: { join: "and" } },
  marquee: { name: "Opening Night", tags: ["playful", "royal"], palette: "Velvet red and bulb gold", description: "A theatre sign with chasing bulbs in front of velvet.",
    page: "#FFF6DF #F9E0B0 #4A0716 #8A4A3C #B3203E #FFF6DF #E5A93B #FFFDF5 #8C1230", on: "#8C1230 #4A0716 #7C3A33 #B3203E", swatches: "#B3203E #4A0716 #E5A93B #FFF6DF",
    fonts: face("Limelight", 0.85), frame: "scallop", events: "ticket", skin: { round: ".5rem", head: "center", edge: "scallop", tex: "none" }, starts: ["curtain", "confetti", "bhangra"] },
  neon: { name: "Neon Nights", tags: ["modern"], palette: "Electric pink, cyan and violet", description: "Glowing tubes on a dark brick wall, for the after-party crowd.",
    page: "#170B22 #221233 #F7ECFF #BBA3D3 #FF2E93 #FFFFFF #5B2E86 #28143C #22E3FF", on: "#FFFFFF #F7ECFF #D9C3EC #FFD23F", swatches: "#170B22 #FF2E93 #22E3FF #FFD23F",
    fonts: face("Tilt Neon", 0.98), frame: "pill", events: "bento", skin: { round: "1.25rem", head: "center", edge: "none", tex: "grid" }, starts: ["lamp", "none", "bhangra"], more: { join: "&", shadow: "0 0 .16em #FF2E93, 0 0 .5em #FF2E93AA" } },
  aurora: { name: "Aurora Glass", tags: ["modern", "minimal"], palette: "Pink, sky, peach and lilac", description: "Slow-moving colour behind a pane of frosted glass.",
    page: "#FBF7FF #EFE7FB #33254F #75678F #7C4DDB #FFFFFF #D5C5F2 #FFFFFF #4A3480", on: "#33254F #33254F #5D4D7C #7C4DDB", swatches: "#FF9EC4 #8EC5FF #FFC98B #B79CFF",
    fonts: face("Syne", 0.98), frame: "blob", events: "bento", skin: { round: "2rem", head: "center", edge: "none", tex: "aurora" }, starts: ["none", "none", "evening"], more: { plate: "glass", join: "&" } },
  marble: { name: "Marble and Gold", tags: ["minimal", "royal"], palette: "White marble and gold", description: "Veined marble, gold cracks and carved capitals.",
    page: "#FFFFFF #F4F1ED #2E2C30 #7A777D #A57A22 #FFFFFF #D9C08A #FFFFFF #8A6418", on: "#8A6418 #2E2C30 #6B686E #A57A22", swatches: "#F7F5F2 #BDB9B8 #C79A3E #2E2C30",
    fonts: face("Cinzel", 0.8, SERIF), frame: "octagon", events: "frame", skin: { round: "0", head: "rule", edge: "none", tex: "none" }, starts: ["doors", "sparkle", "evening"], more: { join: "&" } },
  contour: { name: "Golden Contours", tags: ["minimal", "modern"], palette: "Black green and gold line", description: "Fine gold map lines drawn around the spot where you met.",
    page: "#14201D #1B2A26 #F1E9D6 #A9A892 #D8B36A #14201D #4C5A4C #20312C #F0D493", on: "#F0D493 #F1E9D6 #B9B79F #D8B36A", swatches: "#0E1715 #1B2A26 #C9A35C #F0D493",
    fonts: face("Poiret One", 1.05), frame: "round", events: "timeline", skin: { round: "0", head: "center", edge: "none", tex: "contour" }, starts: ["envelope", "sparkle", "evening"], more: { join: "&" } },
  origami: { name: "Origami Cranes", tags: ["playful", "minimal"], palette: "Lilac grey and folded brights", description: "Paper cranes turning gently on their threads.",
    page: "#FBF7F8 #EAE4F1 #3F3658 #7A7094 #D9545F #FFFFFF #C6B9D9 #FFFFFF #5E528F", on: "#5E528F #3F3658 #726890 #D9545F", swatches: "#F2747A #4FA3A5 #F2B84B #7C6FB0",
    fonts: face("Josefin Sans", 1.08), frame: "diamond", events: "path", skin: { round: "0", head: "center", edge: "zigzag", tex: "none" }, starts: ["envelope", "none", "evening"], more: { join: "&" } },
  celestial: { name: "Written in the Stars", tags: ["modern", "royal"], palette: "Night blue and old gold", description: "Sun and moon in one disc, with constellations drawn in gold.",
    page: "#121A3A #1B2650 #F4EBD0 #AFB6D6 #E9C46A #121A3A #46548C #212E60 #F6DE9A", on: "#F6DE9A #F4EBD0 #BCC2DE #E9C46A", swatches: "#0B1026 #27345F #E9C46A #F6DE9A",
    fonts: face("Cinzel Decorative", 0.72, SERIF), frame: "round", events: "frame", skin: { round: "0", head: "center", edge: "none", tex: "stars" }, starts: ["lamp", "sparkle", "evening"], more: { join: "&" } },
  postcard: { name: "Postcard Home", tags: ["playful", "destination"], palette: "Airmail red, blue and cream", description: "Airmail stripes, two stamps and a postmark with your date.",
    page: "#FBF4E4 #EFE3C8 #33333F #6F6A66 #C8372D #FFFFFF #B9A98C #FFFDF6 #2B5A9E", on: "#2B5A9E #33333F #66615C #C8372D", swatches: "#C8372D #2B5A9E #FBF4E4 #2E7F7A",
    fonts: face("Special Elite", 0.86), frame: "stamp", events: "stub", skin: { round: "0", head: "left", edge: "airmail", tex: "none" }, starts: ["envelope", "none", "evening"], more: { align: "left", join: "&" } },
  scrapbook: { name: "Scrapbook", tags: ["playful"], palette: "Kraft, tape and lined paper", description: "Taped-in snapshots and handwriting on lined paper.",
    page: "#FFFDF6 #F2E2CE #4A3527 #86705F #C2452D #FFFFFF #D8BF9F #FFFFFF #2E6E7A", on: "#C2452D #4A3527 #7A6453 #2E6E7A", swatches: "#C8A27C #F2B84B #7FB7A6 #E9637F",
    fonts: face("Caveat", 1.3), frame: "polaroid", events: "polaroid", skin: { round: "0", head: "tag", edge: "torn", tex: "ruled" }, starts: ["envelope", "none", "evening"] },
  stainedglass: { name: "Stained Glass", tags: ["royal", "destination"], palette: "Jewel panes and black lead", description: "Light through coloured panes. Lovely for a church wedding.",
    page: "#FFFBEF #F6E9C6 #2A1F36 #6E607C #6B3FA0 #FFFFFF #E98A2B #FFFFFF #5A2F8E", on: "#5A2F8E #2A1F36 #6E607C #C8372D", swatches: "#C8372D #2E8B6F #2C6FB5 #F3C53C",
    fonts: face("Forum", 1.12, SERIF), frame: "ogee", events: "arch", skin: { round: "0", head: "center", edge: "none", tex: "none" }, starts: ["doors", "sparkle", "evening"], more: { join: "and" } },
  santorini: { name: "Blue Domes", tags: ["destination"], palette: "White, cobalt and bougainvillea", description: "White walls, blue domes and pink flowers over the sea.",
    page: "#FFFFFF #E6F3FA #123F63 #54809C #1F6FC4 #FFFFFF #A6D3EA #FFFFFF #1859A3", on: "#0F4A82 #123F63 #2F6389 #C2257A", swatches: "#5FB4E5 #1F6FC4 #FFFFFF #E0348B",
    fonts: face("Marcellus", 0.95), frame: "window", events: "path", skin: { round: "1.5rem", head: "center", edge: "wave", tex: "none" }, starts: ["none", "petals", "evening"], more: { join: "and" } },
  lemongrove: { name: "Lemon Grove", tags: ["destination", "floral"], palette: "Lemon, leaf and tile blue", description: "Ripe lemons and hand-painted tiles for a sunny lunch wedding.",
    page: "#FFFDF4 #FFF3C4 #1F3F6E #5B7397 #2457A6 #FFFFFF #F6C324 #FFFFFF #2457A6", on: "#2457A6 #1F3F6E #5B7397 #3E7B45", swatches: "#FFD93B #3E7B45 #2457A6 #FFFDF4",
    fonts: face("Playfair Display", 0.95), frame: "scallop", events: "frame", skin: { round: "0", head: "center", edge: "scallop", tex: "none" }, starts: ["none", "leaves", "evening"], more: { join: "&" } },
  sakura: { name: "Blossom Moon", tags: ["floral", "minimal"], palette: "Pale pink and bark brown", description: "A blossoming branch across a rose-coloured moon.",
    page: "#FFF9F8 #FCE7EA #4A2C2E #8A6468 #B33B5B #FFFFFF #F3C0C9 #FFFFFF #A32F50", on: "#A32F50 #4A2C2E #7E565A #B33B5B", swatches: "#FBE3E6 #F7A8B4 #B33B5B #5B3A37",
    fonts: face("Sacramento", 1.36, SERIF), frame: "round", events: "timeline", skin: { round: "1rem", head: "left", edge: "hills", tex: "none" }, starts: ["scroll", "petals", "evening"], more: { align: "left", join: "&" } },
  meadow: { name: "Wildflower Meadow", tags: ["floral"], palette: "Cream, poppy and lavender", description: "Poppies, daisies and lavender growing up from the foot of the page.",
    page: "#FFFBEF #F0F1D2 #3E4A2A #77805A #C24A25 #FFFFFF #C9D09A #FFFFFF #57682F", on: "#57682F #3E4A2A #6D774D #C24A25", swatches: "#FDF1D2 #E4572E #8E7CC3 #6E8F47",
    fonts: face("Allura", 1.38, SERIF), frame: "leaf", events: "path", skin: { round: "1.5rem", head: "center", edge: "grass", tex: "none" }, starts: ["envelope", "petals", "evening"], more: { join: "&" } },
  tropical: { name: "Tropical Jungle", tags: ["floral", "destination"], palette: "Coral pink and jungle green", description: "Monstera, palm and hibiscus crowding in at the edges.",
    page: "#FFF5F3 #FFDDE1 #0A4539 #4A7A6C #D81E5B #FFFFFF #8CCFB0 #FFFFFF #0F5C4A", on: "#0A4539 #0A4539 #1B5A4A #B80F47", swatches: "#FF8FA3 #0F5C4A #1B7F62 #FFD166",
    fonts: face("Pacifico", 0.95), frame: "blob", events: "bento", skin: { round: "1.75rem", head: "center", edge: "wave", tex: "none" }, starts: ["none", "leaves", "garba"], more: { join: "&" } },
  elephants: { name: "Royal Procession", tags: ["royal", "playful"], palette: "Saffron, ruby and emerald", description: "Decorated elephants arriving at the palace gates.",
    page: "#FFF3D9 #FFDFA6 #5E1034 #93506A #D81E5B #FFFFFF #FFB347 #FFFBF0 #8C1D4A", on: "#8C1D4A #5E1034 #7C3550 #C2185B", swatches: "#FFB347 #D81E5B #1B998B #7C6A86",
    fonts: face("Chonburi", 0.8), frame: "arch", events: "ticket", skin: { round: ".75rem", head: "center", edge: "scallop", tex: "none" }, starts: ["doors", "marigold", "shehnai"], more: { blessing: "॥ श्री गणेशाय नमः ॥" } },
  balloons: { name: "Up and Away", tags: ["playful", "destination"], palette: "Dawn pastels and balloon stripes", description: "Striped balloons lifting off above the clouds.",
    page: "#FFFAF4 #E5EFF9 #3B3F66 #777A9C #D64576 #FFFFFF #C5D7EC #FFFFFF #4A4F86", on: "#3E4379 #3B3F66 #5D618A #C22F63", swatches: "#BFD9F2 #E4572E #2E8B8B #D64576",
    fonts: face("Lobster Two", 1.05), frame: "round", events: "polaroid", skin: { round: "1.25rem", head: "center", edge: "clouds", tex: "none" }, starts: ["none", "none", "evening"], more: { join: "&" } },
  rosegold: { name: "Rose Gold Facets", tags: ["modern", "royal"], palette: "Rose gold and blush", description: "Cut-gem facets around a six-sided frame.",
    page: "#FFFAF8 #F9E7E2 #5A2F28 #97695F #A85C48 #FFFFFF #E3AAA1 #FFFFFF #96503E", on: "#96503E #5A2F28 #8A5D53 #A85C48", swatches: "#EFC4BC #D69489 #B8735F #FFFAF8",
    fonts: face("Italiana", 1.05), frame: "hexagon", events: "frame", skin: { round: "0", head: "rule", edge: "zigzag", tex: "none" }, starts: ["envelope", "sparkle", "evening"], more: { join: "&" } },
  velvetrose: { name: "Velvet Rose", tags: ["floral", "royal"], palette: "Black cherry, wine and peach", description: "Moody roses and trailing leaves on near-black velvet.",
    page: "#1C0D15 #2A1420 #F8E6DA #C5A097 #E8A585 #1C0D15 #6B3245 #331827 #F6C9AE", on: "#F9D3BB #F8E6DA #D3AFA5 #E8A585", swatches: "#1C0D15 #8C2142 #E8A585 #3A5A40",
    fonts: face("Great Vibes", 1.28, SERIF), frame: "oval", events: "frame", skin: { round: "0", head: "center", edge: "none", tex: "none" }, starts: ["envelope", "petals", "maand"], more: { join: "&" } },
  chikankari: { name: "Chikankari", tags: ["craft", "minimal"], palette: "Mint and white thread", description: "White-on-white Lucknow embroidery with an eyelet edge.",
    page: "#FFFFFF #E3F1EE #274F48 #64877F #3F8478 #FFFFFF #A9D0C6 #FFFFFF #2F6B60", on: "#2F6B60 #274F48 #64877F #3F8478", swatches: "#BFDDD6 #7FB3A7 #FFFFFF #274F48",
    fonts: face("Amiri", 1.12, SERIF), frame: "scallop", events: "frame", skin: { round: "0", head: "center", edge: "scallop", tex: "weave" }, starts: ["envelope", "none", "evening"], more: { join: "and" } },
  henna: { name: "Henna Trails", tags: ["craft"], palette: "Henna brown on warm cream", description: "Paisleys and mandalas curling in as if just drawn.",
    page: "#FBF0DE #F1DCBD #5A2610 #93613F #9A4420 #FFFFFF #D9A877 #FFF8EC #7B3416", on: "#7B3416 #5A2610 #8A5A3A #9A4420", swatches: "#7B3416 #C98B52 #EBCFA8 #FBF0DE",
    fonts: face("Rozha One", 0.95, SERIF), frame: "ogee", events: "path", skin: { round: "0", head: "center", edge: "scallop", tex: "none" }, starts: ["scroll", "none", "maand"] },
  popart: { name: "Pop Art Shaadi", tags: ["playful", "modern"], palette: "Comic yellow, pink and cyan", description: "Halftone dots, a speech burst and absolutely no whispering.",
    page: "#FFFFFF #FFF1A8 #151515 #4A4A4A #E5185D #FFFFFF #151515 #FFFFFF #0084B4", on: "#E5185D #151515 #3A3A3A #0084B4", swatches: "#FFE24B #FF3D7F #00B2E3 #151515",
    fonts: face("Bangers", 1.05), frame: "stamp", events: "bento", skin: { round: "0", head: "tag", edge: "zigzag", tex: "halftone" }, starts: ["none", "confetti", "bhangra"], more: { join: "&" } },
  pixel: { name: "Player Two Found", tags: ["playful", "modern"], palette: "Arcade purple, pink and green", description: "An eight-bit kingdom for gamers who finished the quest.",
    page: "#1F1748 #2C1F63 #F9F0FF #BFB0E2 #FF5C8A #1F1748 #6A4BB0 #36277A #FFD75E", on: "#FFF3C4 #FFFFFF #DCCBF5 #FF9DBD", swatches: "#1B1340 #8A3F9E #FF3D6E #54B374",
    fonts: { display: `"Press Start 2P", "Mukta", monospace`, body: SANS, scale: 0.5 }, frame: "pixel", events: "stub", skin: { round: "0", head: "center", edge: "blocks", tex: "none" }, starts: ["none", "none", "bhangra"], more: { join: "&" } },
};

export const SCENE_IDS = Object.keys(ROWS) as SceneId[];

export function buildDesigns(): Record<SceneId, Template> {
  const out = {} as Record<SceneId, Template>;
  for (const id of SCENE_IDS) {
    const r = ROWS[id];
    const [bg, alt, ink, soft, accent, onAccent, lineColor, panel, title] = r.page.split(" ");
    const [name, text, quiet, mark] = r.on.split(" ");
    out[id] = {
      id, scene: id, name: r.name, tags: r.tags, palette: r.palette, description: r.description,
      colors: { bg, alt, ink, soft, accent, onAccent, line: lineColor, panel, title },
      on: { title: name, ink: text, soft: quiet, accent: mark },
      swatches: r.swatches.split(" "), blessing: "", events: r.events, frame: r.frame, skin: r.skin,
      starts: { opening: r.starts[0], effect: r.starts[1], tune: r.starts[2] }, fonts: r.fonts, ...r.more,
    };
  }
  return out;
}
