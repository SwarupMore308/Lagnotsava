import { DATE_WORDS, WORDS, type Lang } from "./i18n";
import { thumbPath, type InvitationData, type Photo, type WeddingEvent } from "./schema";

// Dates are formatted by hand so the server and every browser print the same text.
export function dateParts(iso: string, lang: Lang = "en") {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const [y, mo, d] = [+m[1], +m[2], +m[3]];
  const weekday = DATE_WORDS[lang].days[new Date(Date.UTC(y, mo - 1, d)).getUTCDay()];
  return { day: d, month: DATE_WORDS[lang].months[mo - 1], year: y, weekday };
}
export function formatDate(iso: string, lang: Lang = "en") {
  const p = dateParts(iso, lang);
  if (!p) return "";
  return `${p.weekday}, ${p.day} ${p.month} ${p.year}`;
}
export function formatTime(t: string) {
  const m = /^(\d{2}):(\d{2})$/.exec(t);
  if (!m) return "";
  const h = +m[1];
  return `${h % 12 || 12}:${m[2]} ${h < 12 ? "AM" : "PM"}`;
}
export function formatTimeRange(a: string, b: string, lang: Lang = "en") {
  return [formatTime(a), formatTime(b)].filter(Boolean).join(` ${WORDS[lang].to} `);
}

/** Convert a wall-clock time in an IANA zone to a UTC timestamp. */
export function zonedToUtc(date: string, time: string, zone: string): number {
  const naive = Date.parse(`${date}T${time || "00:00"}:00Z`);
  if (Number.isNaN(naive)) return NaN;
  const offsetAt = (ts: number) => {
    try {
      const parts = Object.fromEntries(
        new Intl.DateTimeFormat("en-US", {
          timeZone: zone || "Asia/Kolkata", hourCycle: "h23",
          year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric",
        }).formatToParts(ts).map((p) => [p.type, p.value]),
      );
      return Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second) - ts;
    } catch {
      return 5.5 * 3600e3;
    }
  };
  const first = naive - offsetAt(naive);
  return naive - offsetAt(first); // second pass settles daylight-saving edges
}

export function sortEvents(events: WeddingEvent[]) {
  // Array.prototype.sort is stable, so the couple's own order breaks ties.
  return [...events].sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));
}

export const firstName = (full: string) => full.trim().split(/\s+/)[0] ?? "";
export const groomShort = (d: InvitationData) => d.couple.groomNick || firstName(d.couple.groomName) || "Groom";
export const brideShort = (d: InvitationData) => d.couple.brideNick || firstName(d.couple.brideName) || "Bride";
export const initial = (name: string) => Array.from(name.trim())[0]?.toUpperCase() ?? "";

export function hashtag(d: InvitationData) {
  const t = d.couple.hashtag.replace(/[#\s]/g, "");
  return t ? `#${t}` : "";
}

export function cityLine(d: InvitationData) {
  return [d.details.city, d.details.state, d.details.country].filter(Boolean).join(", ");
}
export function directionsUrl(mapsUrl: string, ...parts: string[]) {
  if (mapsUrl.startsWith("https://")) return mapsUrl;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(parts.filter(Boolean).join(", "))}`;
}
export function mapEmbedUrl(...parts: string[]) {
  return `https://www.google.com/maps?q=${encodeURIComponent(parts.filter(Boolean).join(", "))}&output=embed`;
}

export function parentsLine(f: { father: string; mother: string }) {
  return [f.father, f.mother].filter(Boolean).join(" & ");
}
export function invitationMessage(d: InvitationData) {
  return d.details.message || WORDS[d.language].message(groomShort(d), brideShort(d));
}

const HEADLINE: Record<Lang, string> = { en: "The Wedding Chronicle", hi: "विवाह समाचार", mr: "लग्न समाचार" };
/** The details a scene may letter into its picture. */
export function sceneInfo(d: InvitationData) {
  const p = dateParts(d.details.date, d.language);
  return { g: groomShort(d), b: brideShort(d), day: p ? String(p.day) : "", month: p?.month ?? "", year: p ? String(p.year) : "", city: d.details.city, headline: HEADLINE[d.language], hue: d.custom.hue, plain: !d.custom.symbol };
}

/** Public address of an uploaded photo or song. */
export function fileUrl(p: { path: string }) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "");
  return base ? `${base}/storage/v1/object/public/invitation-photos/${p.path}` : `/api/media/${p.path}`;
}

export const thumbUrl = (p: Photo) => fileUrl({ path: p.thumb ? thumbPath(p.path) : p.path });

/** Best photos for full-screen use, most suitable first. */
export function heroPhotos(d: InvitationData): Photo[] {
  const rank = { couple: 0, prewedding: 1, other: 2, family: 3, groom: 4, bride: 4 } as const;
  return [...d.gallery].sort((a, b) => rank[a.category] - rank[b.category]).filter((p) => rank[p.category] < 3);
}

export function slugify(s: string) {
  return s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/, "");
}

/** Calendar entries for one event: a Google link, and an .ics file for everything else. */
export function calendar(e: { name: string; date: string; startTime: string; endTime: string; venue: string; address: string }, zone: string, names: string, url: string) {
  const start = zonedToUtc(e.date, e.startTime, zone);
  if (Number.isNaN(start)) return null;
  let end = e.endTime ? zonedToUtc(e.date, e.endTime, zone) : start + 3 * 3600e3;
  if (end <= start) end += 86400e3; // runs past midnight
  const stamp = (t: number) => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const title = `${e.name}: ${names}`;
  const place = [e.venue, e.address].filter(Boolean).join(", ");
  const esc = (v: string) => v.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, "\\n");
  return {
    google: `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${stamp(start)}/${stamp(end)}&location=${encodeURIComponent(place)}&details=${encodeURIComponent(url)}`,
    ics: ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Lagnotsava//EN", "BEGIN:VEVENT", `UID:${stamp(start)}-${slugify(title) || "event"}@lagnotsava`, `DTSTAMP:${stamp(Date.now())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`, `SUMMARY:${esc(title)}`, `LOCATION:${esc(place)}`, `DESCRIPTION:${esc(url)}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n"),
  };
}
