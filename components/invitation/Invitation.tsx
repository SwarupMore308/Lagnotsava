"use client";

import { sceneSpace, SceneArt } from "@/components/SceneArt";
import { Art } from "@/components/Art";
import { brideShort, calendar, cityLine, dateParts, directionsUrl, firstName, formatDate, formatTime, formatTimeRange, groomShort, hashtag, heroPhotos, invitationMessage, mapEmbedUrl, parentsLine, sceneInfo, sortEvents, zonedToUtc } from "@/lib/format";
import { WORDS, type Words } from "@/lib/i18n";
import type { Family, InvitationData, WeddingEvent, Wish } from "@/lib/schema";
import { pictureVars, designOf, templateVars, type Template } from "@/lib/templates";
import { motion, MotionConfig, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { CalendarPlus, MapPin, Phone, Radio } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AutoScroll } from "./AutoScroll";
import { EffectLayer } from "./Effect";
import { Gallery } from "./Gallery";
import { Hero } from "./Hero";
import { Opening } from "./Opening";
import { ART, Divider, Flourish, Heading, Img, MotionStyle, Portrait, Reveal, tinted } from "./parts";
import { Player, type PlayerHandle } from "./Player";
import { RsvpForm } from "./Rsvp";

/** `slug` is present only on the real public page; previews don't save replies. */
export function Invitation({ data: d, slug, guest = "", wishes = [] }: { data: InvitationData; slug?: string; guest?: string; wishes?: Wish[] }) {
  const L = WORDS[d.language];
  const player = useRef<PlayerHandle>(null);
  // Which opening scene the visitor has tapped through. Keyed by scene, so
  // choosing another one in the wizard's preview covers the page again.
  const [opened, setOpened] = useState("none");
  const t = designOf(d);
  const g = groomShort(d);
  const b = brideShort(d);
  const names = `${g} ${L.and} ${b}`;
  const events = sortEvents(d.events);
  const sections = [
    ["welcome", L.invited], ["invitation", L.invitation], ["couple", L.couple], ["family", L.families],
    ...(events.length ? [["events", L.events]] : []),
    ...(d.gallery.length ? [["gallery", L.gallery]] : []),
    ["countdown", L.countdown], ["location", L.venue], ["rsvp", L.rsvp],
    ...(wishes.length ? [["wishes", L.wishes]] : []),
    ["closing", names],
  ] as [string, string][];

  return (
    <MotionConfig reducedMotion="user">
      <MotionStyle value={d.motion}>
      <div className="inv" data-t={t.id} data-ev={t.events} data-scene={t.scene ? "" : undefined} data-head={t.skin?.head} data-edge={t.skin?.edge} data-tex={t.skin?.tex} data-still={d.custom.still || undefined} lang={d.language} style={templateVars(t)}>
        <noscript><style>{`[data-reveal],.hero *{opacity:1!important;transform:none!important;filter:none!important}.opening{display:none!important}`}</style></noscript>
        <Progress />
        <SectionDots sections={sections} />
        <EffectLayer effect={d.effect} />
        {d.music.kind !== "none" && <Player ref={player} music={d.music} label={L.song} />}
        <Opening key={d.opening} d={d} t={t} guest={guest} onOpen={() => { setOpened(d.opening); player.current?.start(); }} />

        <AutoScroll key={d.autoScroll} speed={d.autoScroll} ready={d.opening === "none" || opened === d.opening} labels={{ play: L.scrollOn, pause: L.scrollOff }} />

        <main inert={opened !== d.opening && d.opening !== "none"}>
          <Hero d={d} t={t} />
          <Message d={d} t={t} guest={guest} />
          <Couple d={d} t={t} />
          <section id="family" className="inv-section alt">
            <Heading t={t}>{L.families}</Heading>
            <div className="families">
              <FamilyBlock f={d.family.groom} words={L} title={L.familyOf(firstName(d.couple.groomName) || g)} from="left" />
              <FamilyBlock f={d.family.bride} words={L} title={L.familyOf(firstName(d.couple.brideName) || b)} from="right" />
            </div>
          </section>
          {events.length > 0 && (
            <section id="events" className="inv-section">
              <Heading t={t}>{L.events}</Heading>
              <ol className="events">{events.map((e, i) => <EventItem key={e.id} e={e} i={i} d={d} names={names} />)}</ol>
              {d.details.dressCode && <Reveal className="dress"><p>{L.dress}: {d.details.dressCode}</p></Reveal>}
            </section>
          )}
          {d.gallery.length > 0 && (
            <section id="gallery" className="inv-section alt wide">
              <Heading t={t}>{L.gallery}</Heading>
              <Gallery photos={d.gallery} names={names} />
            </section>
          )}
          <Countdown d={d} t={t} />
          <Location d={d} t={t} />
          <section id="rsvp" className="inv-section alt">
            <Flourish t={t} side="right" />
            <Heading t={t}>{L.rsvp}</Heading>
            <Reveal className="rsvp-wrap">
              {d.details.rsvpMessage && <p className="rsvp-intro">{d.details.rsvpMessage}</p>}
              <RsvpForm slug={slug} names={names} words={L} guest={guest} />
              {d.details.rsvpPhone && (
                <p className="rsvp-call"><Phone size={16} aria-hidden="true" /> {L.call} <a href={`tel:${d.details.rsvpPhone.replace(/[^\d+]/g, "")}`}>{d.details.rsvpPhone}</a></p>
              )}
            </Reveal>
          </section>
          {wishes.length > 0 && (
            <section id="wishes" className="inv-section">
              <Heading t={t}>{L.wishes}</Heading>
              <ul className="wishes">
                {wishes.map((w, i) => <li key={i}><Reveal delay={(i % 3) * 0.08}><blockquote>{w.message}</blockquote><p>{w.name}</p></Reveal></li>)}
              </ul>
            </section>
          )}
          <Closing d={d} t={t} names={names} />
        </main>
      </div>
      </MotionStyle>
    </MotionConfig>
  );
}

function Message({ d, t, guest }: { d: InvitationData; t: Template; guest: string }) {
  const L = WORDS[d.language];
  const gp = parentsLine(d.family.groom);
  const bp = parentsLine(d.family.bride);
  return (
    <section id="invitation" className="inv-section message">
      <Reveal>
        {(t.id === "royal" || t.id === "temple" || t.id === "nikah") && <Divider t={t} />}
        {(gp || bp) && (
          <div className="hosts">
            {gp && <p>{gp}</p>}
            {gp && bp && <span>{L.with}</span>}
            {bp && <p>{bp}</p>}
          </div>
        )}
        {guest && <p className="message-guest">{L.dear} {guest},</p>}
        <p className="message-text">{invitationMessage(d)}</p>
        <p className="message-date">{formatDate(d.details.date, d.language)}{d.details.time && `, ${formatTime(d.details.time)}`}</p>
      </Reveal>
    </section>
  );
}

function Couple({ d, t }: { d: InvitationData; t: Template }) {
  const L = WORDS[d.language];
  const c = d.couple;
  const card = (name: string, photo: typeof c.groomPhoto, f: Family, kind: string, from: "left" | "right") => {
    const parents = parentsLine(f);
    return (
      <Reveal from={from} className="person">
        <Portrait t={t} photo={photo} name={name} />
        <h3>{name}</h3>
        {parents && <p>{kind} {parents}</p>}
      </Reveal>
    );
  };
  return (
    <section id="couple" className="inv-section">
      <Flourish t={t} side="right" />
      <Heading t={t}>{L.couple}</Heading>
      <div className="couple">
        {card(c.groomName || "Groom", c.groomPhoto, d.family.groom, L.sonOf, "left")}
        <span className="couple-and" aria-hidden="true">&amp;</span>
        {card(c.brideName || "Bride", c.bridePhoto, d.family.bride, L.daughterOf, "right")}
      </div>
      {c.intro && <Reveal className="couple-intro"><p>{c.intro}</p></Reveal>}
    </section>
  );
}

function FamilyBlock({ f, title, from, words: L }: { f: Family; title: string; words: Words; from: "left" | "right" }) {
  const parents = [f.father && [L.father, f.father], f.mother && [L.mother, f.mother]].filter(Boolean) as [string, string][];
  const groups = new Map<string, string[]>();
  f.members.forEach((m) => m.name && groups.set(m.relation, [...(groups.get(m.relation) ?? []), m.name]));
  return (
    <Reveal from={from} className="family">
      {f.photo && <Img photo={f.photo} alt={title} className="family-photo" sizes="(min-width: 760px) 40vw, 90vw" />}
      <h3>{title}</h3>
      <dl>
        {parents.map(([k, v]) => <div key={k} className="lead"><dt>{k}</dt><dd>{v}</dd></div>)}
        {[...groups].map(([k, v]) => <div key={k}><dt>{L.relations[k] ?? k}</dt><dd>{v.join(", ")}</dd></div>)}
      </dl>
    </Reveal>
  );
}

function EventItem({ e, i, d, names }: { e: WeddingEvent; i: number; d: InvitationData; names: string }) {
  const L = WORDS[d.language];
  const p = dateParts(e.date, d.language);
  return (
    <li className="event">
      <Reveal delay={(i % 2) * 0.08} className="event-in">
        {p && <div className="event-date" aria-hidden="true"><b>{p.day}</b><span>{d.language === "en" ? p.month.slice(0, 3) : p.month}</span></div>}
        {e.photo && <Img photo={e.photo} alt={e.name} className="event-photo" sizes="(min-width: 760px) 36vw, 90vw" />}
        <div className="event-body">
          <h3>{e.name}</h3>
          <p className="event-when">{formatDate(e.date, d.language)}<br />{formatTimeRange(e.startTime, e.endTime, d.language)}</p>
          <p className="event-where"><strong>{e.venue}</strong>{e.address && <><br />{e.address}</>}</p>
          {e.description && <p className="event-note">{e.description}</p>}
          <p className="event-links">
            <a className="inv-link" href={directionsUrl(e.mapsUrl, e.venue, e.address)} target="_blank" rel="noopener noreferrer"><MapPin size={16} aria-hidden="true" /> {L.directions}<span className="sr-only">: {e.name}</span></a>
            <CalendarLink e={e} d={d} names={names} />
          </p>
        </div>
      </Reveal>
    </li>
  );
}

/** Apple devices get a calendar file; everyone else gets Google Calendar. */
function CalendarLink({ e, d, names }: { e: Parameters<typeof calendar>[0]; d: InvitationData; names: string }) {
  const add = () => {
    const c = calendar(e, d.details.timezone, names, window.location.href.split(/[?#]/)[0]);
    if (!c) return;
    if (/iPhone|iPad|Macintosh/.test(navigator.userAgent)) {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([c.ics], { type: "text/calendar" }));
      a.download = "wedding.ics";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30_000);
    } else window.open(c.google, "_blank", "noopener");
  };
  return <button type="button" className="inv-link" onClick={add}><CalendarPlus size={16} aria-hidden="true" /> {WORDS[d.language].calendar}<span className="sr-only">: {e.name}</span></button>;
}

function Countdown({ d, t }: { d: InvitationData; t: Template }) {
  const L = WORDS[d.language];
  const target = zonedToUtc(d.details.date, d.details.time, d.details.timezone);
  // Starts empty: the server's clock and the guest's clock never agree.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  const left = now === null || Number.isNaN(target) ? null : Math.max(0, Math.floor((target - now) / 1000));
  const photo = heroPhotos(d)[1];
  const units: [string, number][] = left === null ? [[L.days, 0], [L.hours, 0], [L.minutes, 0], [L.seconds, 0]]
    : [[L.days, Math.floor(left / 86400)], [L.hours, Math.floor(left / 3600) % 24], [L.minutes, Math.floor(left / 60) % 60], [L.seconds, left % 60]];
  return (
    <section id="countdown" className="inv-section countdown" data-photo={!!photo || undefined}>
      {photo && <Parallax><Img photo={photo} alt="" /></Parallax>}
      <div className="countdown-in">
        {left === 0 ? (
          <Reveal>
            <h2>{L.married}</h2>
            <p className="countdown-sub">{L.thanks}</p>
          </Reveal>
        ) : (
          <>
            <Heading t={t}>{L.countdown}</Heading>
            <div className="clock" role="timer" aria-label={left === null ? undefined : `${units[0][1]} ${L.days}`}>
              {units.map(([label, v]) => <div key={label}><b>{left === null ? "--" : String(v).padStart(2, "0")}</b><span>{label}</span></div>)}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function Parallax({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], still ? ["0%", "0%"] : ["-10%", "10%"]);
  return <div ref={ref} className="parallax"><motion.div style={{ y }}>{children}</motion.div></div>;
}

function Location({ d, t }: { d: InvitationData; t: Template }) {
  const { venue, address, mapsUrl, liveUrl } = d.details;
  const L = WORDS[d.language];
  return (
    <section id="location" className="inv-section">
      <Flourish t={t} side="left" />
      <Heading t={t}>{L.venue}</Heading>
      <div className="venue">
        <Reveal className="venue-text">
          <h3>{venue}</h3>
          <p>{address}<br />{cityLine(d)}</p>
          <a className="inv-button" href={directionsUrl(mapsUrl, venue, address, cityLine(d))} target="_blank" rel="noopener noreferrer"><MapPin size={18} aria-hidden="true" /> {L.getDirections}</a>
          {liveUrl.startsWith("https://") && <a className="inv-button ghost" href={liveUrl} target="_blank" rel="noopener noreferrer"><Radio size={18} aria-hidden="true" /> {L.live}</a>}
          <p><CalendarLink e={{ ...d.details, name: L.wedding, startTime: d.details.time, endTime: "", address: [address, cityLine(d)].join(", ") }} d={d} names={`${groomShort(d)} & ${brideShort(d)}`} /></p>
        </Reveal>
        <Reveal from="scale" className="venue-map">
          <iframe title={`Map showing ${venue}`} src={mapEmbedUrl(venue, address, cityLine(d))} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </Reveal>
      </div>
    </section>
  );
}

function Closing({ d, t, names }: { d: InvitationData; t: Template; names: string }) {
  const L = WORDS[d.language];
  const share = () => {
    // Leave out ?to=, which belongs to this guest alone.
    const text = `${L.invited}: ${names}, ${formatDate(d.details.date, d.language)}\n${window.location.href.split(/[?#]/)[0]}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };
  const space = t.scene ? sceneSpace(t.scene, sceneInfo(d), groomShort(d), brideShort(d)).vars : {};
  return (
    <section id="closing" className={`inv-section closing ${t.scene ? "scene" : ""}`} data-plate={t.plate} data-align={t.align} style={{ ...space, ...pictureVars(t) }}>
      {t.scene && <SceneArt id={t.scene} info={sceneInfo(d)} late />}
      {t.id === "royal" && <div className="closing-art"><Art art={tinted("mandala", t.colors.accent)} /></div>}
      {t.id === "floral" && <div className="closing-spray"><Art art={ART.spray} /></div>}
      {t.id === "luxury" && <div className="closing-fan"><Art art={tinted("fan", t.colors.accent)} /></div>}
      {t.id === "temple" && <div className="closing-art"><Art art={tinted("kolam", t.colors.accent)} /></div>}
      {t.id === "nikah" && <div className="closing-art"><Art art={tinted("lattice", t.colors.accent)} /></div>}
      {t.id === "midnight" && <div className="closing-sky"><Art art={ART.sky} preserve="xMidYMid slice" className="twinkle" /></div>}
      {t.id === "coastal" && <div className="closing-sea"><Art art={ART.sea} preserve="xMidYMid slice" /></div>}
      {t.id === "phulkari" && <div className="closing-stitch"><Art art={ART.embroidery} preserve="xMidYMid slice" /></div>}
      {t.id === "traditional" && <div className="closing-diyas"><Art art={ART.diya} /><Art art={ART.diya} /><Art art={ART.diya} /><Art art={ART.diya} /><Art art={ART.diya} /></div>}
      <Reveal className="closing-in">
        <p className="closing-text">{L.closing}</p>
        <p className="closing-names">{names}</p>
        {hashtag(d) && <p className="closing-tag">{hashtag(d)}</p>}
        <button type="button" className="inv-button" onClick={share}>{L.share}</button>
      </Reveal>
    </section>
  );
}

function Progress() {
  const { scrollYProgress } = useScroll();
  return <motion.div className="inv-progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />;
}

function SectionDots({ sections }: { sections: [string, string][] }) {
  const [active, setActive] = useState("welcome");
  const ids = sections.map((s) => s[0]).join();
  useEffect(() => {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-50% 0px -50% 0px" });
    ids.split(",").forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [ids]);
  return (
    <nav className="dots" aria-label="Sections">
      {sections.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={active === id ? "true" : undefined}><span>{label}</span></a>)}
    </nav>
  );
}
