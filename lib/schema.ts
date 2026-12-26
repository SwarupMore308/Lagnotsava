import { z } from "zod";
import type { SceneId } from "./art/scenes";
import { SCENE_IDS } from "./designs";
import { EFFECTS, type EffectId } from "./effects";
import { TUNE_IDS } from "./music";

/**
 * One schema shape, two strictness levels:
 *  - draftSchema   accepts half-finished work (used by autosave)
 *  - publishSchema requires everything a real invitation needs
 */

const CLASSIC_IDS = ["royal", "minimal", "floral", "traditional", "luxury", "temple", "phulkari", "nikah", "midnight", "coastal"] as const;
export type TemplateId = SceneId | (typeof CLASSIC_IDS)[number];
export const TEMPLATE_IDS = [...SCENE_IDS, ...CLASSIC_IDS] as TemplateId[] as [TemplateId, ...TemplateId[]];

export const PHOTO_CATEGORIES = [
  { id: "couple", label: "Couple" },
  { id: "groom", label: "Groom" },
  { id: "bride", label: "Bride" },
  { id: "family", label: "Family" },
  { id: "prewedding", label: "Pre-wedding" },
  { id: "other", label: "Other" },
] as const;
const CATEGORY_IDS = ["couple", "groom", "bride", "family", "prewedding", "other"] as const;

export const RELATIONS = [
  "Grandfather", "Grandmother", "Brother", "Sister", "Brother-in-law", "Sister-in-law",
  "Uncle", "Aunt", "Nephew", "Niece", "Other",
] as const;

export const MAX_GALLERY = 40;
export const MAX_EVENTS = 12;
export const MAX_MEMBERS = 30;

export const photoSchema = z.object({
  /** Storage path, always "<invitation id>/<file>.jpg". Never a full URL. */
  path: z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+\.jpg$/i, "Invalid photo"),
  w: z.number().int().positive().max(10000),
  h: z.number().int().positive().max(10000),
  /** True when a 640px copy exists beside it, at thumbPath(). */
  thumb: z.boolean().optional(),
});
export type Photo = z.infer<typeof photoSchema>;
export const THUMB_WIDTH = 640;
export const thumbPath = (path: string) => path.replace(/\.jpg$/i, "-s.jpg");

export const OPENINGS = [
  { id: "envelope", label: "Sealed envelope" },
  { id: "curtain", label: "Velvet curtains" },
  { id: "doors", label: "Palace doors" },
  { id: "lamp", label: "Lighting the lamp" },
  { id: "scroll", label: "Royal scroll" },
  { id: "none", label: "None" },
] as const;
export const MOTIONS = [
  { id: "gentle", label: "Gentle", hint: "Sections fade up softly" },
  { id: "cinematic", label: "Cinematic", hint: "Slow focus and zoom" },
  { id: "playful", label: "Playful", hint: "Sections spring and tilt into place" },
] as const;
/** How fast the page scrolls by itself once opened. */
export const AUTO_SCROLL = [
  { id: "slow", label: "Slow" },
  { id: "normal", label: "Medium" },
  { id: "fast", label: "Fast" },
  { id: "off", label: "Off" },
] as const;
export type AutoScrollId = (typeof AUTO_SCROLL)[number]["id"];
export type OpeningId = (typeof OPENINGS)[number]["id"];
export type MotionId = (typeof MOTIONS)[number]["id"];
const ids = <T extends string>(list: readonly { id: T }[]) => list.map((x) => x.id) as [T, ...T[]];

/** Storage path of an uploaded song. */
const audioPath = z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+\.(mp3|m4a)$/i, "Invalid song");

const dateRe = /^\d{4}-\d{2}-\d{2}$/;
const timeRe = /^\d{2}:\d{2}$/;

function isHttpsUrl(v: string) {
  try {
    return new URL(v).protocol === "https:";
  } catch {
    return false;
  }
}

function build(strict: boolean) {
  const opt = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters`);
  const req = (max: number, msg: string) => (strict ? opt(max).min(1, msg) : opt(max));
  const date = (msg: string) =>
    strict
      ? z.string().regex(dateRe, msg).refine((v) => !Number.isNaN(Date.parse(v)), msg)
      : z.string().max(10);
  const time = (msg: string) => (strict ? z.string().regex(timeRe, msg) : z.string().max(5));
  const optTime = z.union([z.literal(""), z.string().regex(timeRe, "Enter a valid time")]);
  const maps = strict
    ? opt(1000).refine((v) => v === "" || isHttpsUrl(v), "Paste the full link, starting with https://")
    : opt(1000);

  const member = z.object({ relation: opt(40), name: req(80, "Enter a name or remove this row") });
  const family = z.object({
    father: opt(80),
    mother: opt(80),
    members: z.array(member).max(MAX_MEMBERS),
    photo: photoSchema.nullable(),
  });

  return z.object({
    template: z.enum(TEMPLATE_IDS),
    language: z.enum(["en", "hi", "mr"]),
    opening: z.enum(ids<OpeningId>(OPENINGS)),
    effect: z.enum(ids<EffectId>(EFFECTS)),
    motion: z.enum(ids<MotionId>(MOTIONS)),
    autoScroll: z.enum(ids<AutoScrollId>(AUTO_SCROLL)),
    /** The couple's own adjustments to the design. Empty means as designed. */
    custom: z.object({
      hue: z.union([0, 45, 90, 135, 180, 225, 270, 315].map((v) => z.literal(v)) as [z.ZodLiteral<number>, z.ZodLiteral<number>]),
      lettering: z.enum(["", "rozha", "playfair", "cinzel", "forum", "vibes", "parisienne", "caveat", "lobster", "josefin", "abril", "yatra"]),
      frame: z.enum(["", "arch", "ogee", "window", "round", "oval", "pill", "octagon", "scallop", "flower", "leaf", "blob", "polaroid", "rect"]),
      events: z.enum(["", "frame", "ticket", "table", "path", "timeline", "bento", "poster", "polaroid", "stub", "arch"]),
      join: z.enum(["", "weds", "&", "and"]),
      symbol: z.boolean(),
      drawings: z.boolean(),
      still: z.boolean(),
    }),
    showBlessing: z.boolean(),
    /** Line above the names. Empty means the design's own. */
    blessing: opt(80),
    music: z
      .object({
        kind: z.enum(["none", "original", "youtube", "upload"]),
        tune: z.enum(TUNE_IDS),
        videoId: z.union([z.literal(""), z.string().regex(/^[\w-]{11}$/)]),
        title: opt(150),
        path: z.union([z.literal(""), audioPath]),
        /** Second of the song to begin from. */
        start: z.number().int().min(0).max(3600),
      })
      .refine((m) => !strict || m.kind !== "youtube" || m.videoId, { path: ["kind"], message: "Choose a song, or pick another kind of music" })
      .refine((m) => !strict || m.kind !== "upload" || m.path, { path: ["kind"], message: "Upload a song, or pick another kind of music" }),
    couple: z.object({
      groomName: req(80, "Enter the groom's name"),
      brideName: req(80, "Enter the bride's name"),
      groomNick: opt(40),
      brideNick: opt(40),
      groomPhoto: photoSchema.nullable(),
      bridePhoto: photoSchema.nullable(),
      intro: opt(600),
      hashtag: opt(60),
    }),
    family: z.object({ groom: family, bride: family }),
    events: z
      .array(
        z.object({
          id: z.string().max(40),
          name: req(80, "Enter the event name"),
          date: date("Choose the date"),
          startTime: time("Choose the start time"),
          endTime: strict ? optTime : z.string().max(5),
          venue: req(120, "Enter the venue"),
          address: opt(300),
          mapsUrl: maps,
          description: opt(400),
          photo: photoSchema.nullable(),
        }),
      )
      .max(MAX_EVENTS),
    details: z.object({
      date: date("Choose the wedding date"),
      time: time("Choose the wedding time"),
      timezone: z.string().max(60),
      venue: req(120, "Enter the venue"),
      address: req(300, "Enter the address"),
      city: req(80, "Enter the city"),
      state: opt(80),
      country: opt(80),
      mapsUrl: maps,
      rsvpPhone: strict
        ? opt(20).refine((v) => v === "" || /^\+?[\d\s()-]{7,20}$/.test(v), "Enter a valid phone number")
        : opt(20),
      rsvpMessage: opt(300),
      message: opt(800),
      dressCode: opt(120),
      liveUrl: maps,
    }),
    gallery: z.array(photoSchema.extend({ category: z.enum(CATEGORY_IDS) })).max(MAX_GALLERY),
  });
}

export const draftSchema = build(false);
export const publishSchema = build(true);
export type InvitationData = z.infer<typeof draftSchema>;
export type WeddingEvent = InvitationData["events"][number];
export type Family = InvitationData["family"]["groom"];

export const rsvpSchema = z
  .object({
    name: z.string().trim().min(1, "Enter your name").max(80),
    phone: z
      .string()
      .trim()
      .refine((v) => v === "" || /^\+?[\d\s()-]{7,20}$/.test(v), "Enter a valid phone number"),
    attending: z.enum(["yes", "no", "maybe"], { error: "Tell the family whether you can come" }),
    message: z.string().trim().max(300, "Keep this under 300 characters"),
    guests: z.number({ error: "Enter a number" }).int().min(0).max(20, "At most 20"),
  })
  // The form sends 0 guests for "no", so 0 is only wrong for the other answers.
  .refine((v) => v.attending === "no" || v.guests >= 1, { path: ["guests"], message: "At least 1" })
  .transform((v) => ({ ...v, guests: v.attending === "no" ? 0 : v.guests }));
export type RsvpInput = z.output<typeof rsvpSchema>;
export type Rsvp = RsvpInput & { id: string; created_at: string; approved: boolean };
export type Wish = { name: string; message: string };

export function uid() {
  // crypto.randomUUID is missing on plain-http LAN addresses, so avoid it.
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function emptyEvent(name = ""): WeddingEvent {
  return {
    id: uid(), name, date: "", startTime: "", endTime: "", venue: "", address: "",
    mapsUrl: "", description: "", photo: null,
  };
}

export const plainCustom = (): InvitationData["custom"] => ({ hue: 0, lettering: "", frame: "", events: "", join: "", symbol: true, drawings: true, still: false });

export function emptyInvitation(): InvitationData {
  const family = (): Family => ({ father: "", mother: "", members: [], photo: null });
  return {
    template: "royal",
    language: "en",
    opening: "doors",
    effect: "none",
    motion: "gentle",
    autoScroll: "normal",
    custom: plainCustom(),
    showBlessing: true,
    blessing: "",
    music: { kind: "original", tune: "shehnai", videoId: "", title: "", path: "", start: 0 },
    couple: {
      groomName: "", brideName: "", groomNick: "", brideNick: "",
      groomPhoto: null, bridePhoto: null, intro: "", hashtag: "",
    },
    family: { groom: family(), bride: family() },
    events: [],
    details: {
      date: "", time: "", timezone: "Asia/Kolkata", venue: "", address: "", city: "", state: "",
      country: "India", mapsUrl: "", rsvpPhone: "", rsvpMessage: "", message: "", dressCode: "", liveUrl: "",
    },
    gallery: [],
  };
}

/** Fills in anything added since an invitation was saved, so old ones keep working. */
export function upgrade(raw: unknown): InvitationData {
  const base = emptyInvitation();
  const d = (raw && typeof raw === "object" ? raw : {}) as Partial<InvitationData> & { music?: unknown };
  const music = typeof d.music === "object" && d.music ? { ...base.music, ...d.music } : { ...base.music, kind: d.music === false ? ("none" as const) : base.music.kind };
  // Invitations from before opening scenes existed keep opening straight away.
  const older = raw !== null && typeof raw === "object" && !("opening" in raw);
  return { ...base, ...(older ? { opening: "none" as const } : {}), ...d, music, custom: { ...base.custom, ...d.custom }, details: { ...base.details, ...d.details } };
}

/** Every storage path an invitation refers to: photos, their small copies, and the song. */
export function filePaths(d: InvitationData): string[] {
  return [
    d.couple.groomPhoto, d.couple.bridePhoto, d.family.groom.photo, d.family.bride.photo,
    ...d.events.map((e) => e.photo), ...d.gallery,
  ].flatMap((p) => (p ? [p.path, ...(p.thumb ? [thumbPath(p.path)] : [])] : [])).concat(d.music.path ? [d.music.path] : []);
}
