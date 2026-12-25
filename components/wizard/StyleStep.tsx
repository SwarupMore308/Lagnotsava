"use client";

import { api, uploadSong } from "@/lib/client";
import { fileUrl } from "@/lib/format";
import { EFFECTS } from "@/lib/effects";
import { LANGUAGES } from "@/lib/i18n";
import { playTune, TUNES, type TuneId } from "@/lib/music";
import { MOTIONS, OPENINGS, type InvitationData } from "@/lib/schema";
import { SONG_GROUPS, UPDATED, youtubeId } from "@/lib/songs";
import { TEMPLATES } from "@/lib/templates";
import { ExternalLink, Pause, Play, Search, Upload } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { useWizard, type Form } from "./context";
import { Bar, Text } from "./fields";
import { usePreviewDialog } from "./Preview";

type Song = { videoId: string; title: string; channel: string };
const h2 = "font-display text-2xl text-maroon";
const optionClass = (on: boolean) => `min-h-11 rounded border px-4 py-2 text-left ${on ? "border-maroon bg-maroon text-ivory" : "border-blush-deep bg-white hover:border-maroon"}`;

export function StyleStep() {
  const { control, setValue, register } = useFormContext<Form>();
  const data = useWatch({ control }) as Form;
  const { dialog, show } = usePreviewDialog();
  const set = <K extends "opening" | "effect" | "motion" | "language">(k: K, v: Form[K]) => setValue(k, v as never, { shouldDirty: true });
  return (
    <div className="grid gap-14">
      <MusicPicker music={data.music} />

      <section>
        <h2 className={h2}>Opening scene</h2>
        <p className="hint mt-1">What guests see first. They tap to open it, and the music starts at that moment.</p>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Opening scene">
          {OPENINGS.map((o) => <button key={o.id} type="button" className={optionClass(data.opening === o.id)} aria-pressed={data.opening === o.id} onClick={() => set("opening", o.id)}>{o.label}</button>)}
        </div>
      </section>
      <section>
        <h2 className={h2}>In the air</h2>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Falling effect">
          {EFFECTS.map((o) => <button key={o.id} type="button" className={optionClass(data.effect === o.id)} aria-pressed={data.effect === o.id} onClick={() => set("effect", o.id)}>{o.label}</button>)}
        </div>
      </section>
      <section>
        <h2 className={h2}>How sections appear</h2>
        <div className="mt-4 grid gap-2 sm:grid-cols-3" role="group" aria-label="Motion style">
          {MOTIONS.map((o) => <button key={o.id} type="button" className={optionClass(data.motion === o.id)} aria-pressed={data.motion === o.id} onClick={() => set("motion", o.id)}><span className="block font-semibold">{o.label}</span>{o.hint}</button>)}
        </div>
        <button type="button" className="btn btn-main mt-5" onClick={() => show(data)}><Play size={18} aria-hidden="true" /> Play the opening</button>
      </section>
      <section className="grid gap-5">
        <h2 className={h2}>Language and blessing</h2>
        <div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Language of headings">
            {LANGUAGES.map((o) => <button key={o.id} type="button" className={optionClass(data.language === o.id)} aria-pressed={data.language === o.id} onClick={() => set("language", o.id)}>{o.label}</button>)}
          </div>
          <p className="hint mt-2">Changes headings, dates and buttons. Names and messages stay exactly as you typed them.</p>
        </div>
        <label className="flex items-center gap-3"><input type="checkbox" className="h-5 w-5 accent-maroon" {...register("showBlessing")} /> Show a blessing above our names</label>
        {data.showBlessing && <Text name="blessing" label="Blessing" optional maxLength={80} placeholder={TEMPLATES[data.template].blessing || "॥ श्री गजानन प्रसन्न ॥"} hint={TEMPLATES[data.template].blessing ? "Leave blank to use the one shown." : "This design has none of its own, so nothing shows until you write one."} className="max-w-md" />}
      </section>
      {dialog}
    </div>
  );
}

const KINDS = [
  { id: "original", label: "Our own tunes", hint: "Free to use anywhere, including your video" },
  { id: "youtube", label: "A film or album song", hint: "Plays through YouTube" },
  { id: "upload", label: "Your own file", hint: "MP3 or M4A" },
  { id: "none", label: "No music", hint: "A quiet invitation" },
] as const;

function MusicPicker({ music }: { music: InvitationData["music"] }) {
  const { setValue } = useFormContext<Form>();
  const patch = useCallback((p: Partial<InvitationData["music"]>) => {
    for (const [k, v] of Object.entries(p)) setValue(`music.${k}` as "music.kind", v as never, { shouldDirty: true });
  }, [setValue]);
  return (
    <section>
      <h2 className={h2}>Music</h2>
      <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4" role="group" aria-label="Kind of music">
        {KINDS.map((k) => <button key={k.id} type="button" className={optionClass(music.kind === k.id)} aria-pressed={music.kind === k.id} onClick={() => patch({ kind: k.id })}><span className="block font-semibold">{k.label}</span>{k.hint}</button>)}
      </div>
      <div className="mt-6">
        {music.kind === "original" && <Tunes value={music.tune} onPick={(tune) => patch({ tune })} />}
        {music.kind === "youtube" && <Songs music={music} onPick={(s) => patch({ videoId: s.videoId, title: s.title.slice(0, 150), path: "" })} />}
        {music.kind === "upload" && <OwnFile path={music.path} title={music.title} onDone={(path, title) => patch({ path, title, videoId: "" })} />}
      </div>
    </section>
  );
}

function Tunes({ value, onPick }: { value: TuneId; onPick: (t: TuneId) => void }) {
  const [playing, setPlaying] = useState<TuneId | null>(null);
  const stop = useRef<(() => void) | null>(null);
  const ctx = useRef<AudioContext | null>(null);
  useEffect(() => () => { stop.current?.(); ctx.current?.close(); ctx.current = null; }, []);
  const toggle = (id: TuneId) => {
    stop.current?.();
    stop.current = null;
    if (playing === id) return setPlaying(null);
    ctx.current ??= new AudioContext();
    ctx.current.resume();
    stop.current = playTune(ctx.current, ctx.current.destination, id);
    setPlaying(id);
  };
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {TUNES.map((t) => (
        <li key={t.id} className={`flex items-center gap-3 rounded border bg-white p-2 ${value === t.id ? "border-maroon ring-1 ring-maroon" : "border-blush-deep"}`}>
          <button type="button" className="icon-btn shrink-0 bg-blush text-maroon" onClick={() => toggle(t.id)} aria-label={`${playing === t.id ? "Stop" : "Play"} ${t.label}`}>{playing === t.id ? <Pause size={18} /> : <Play size={18} />}</button>
          <span className="min-w-0 flex-1"><strong className="font-semibold">{t.label}</strong><br /><span className="hint">{t.region}</span></span>
          <button type="button" className={`btn ${value === t.id ? "btn-main" : ""}`} aria-pressed={value === t.id} onClick={() => onPick(t.id)}>{value === t.id ? "Chosen" : "Choose"}<span className="sr-only"> {t.label}</span></button>
        </li>
      ))}
    </ul>
  );
}

function Songs({ music, onPick }: { music: InvitationData["music"]; onPick: (s: Song) => void }) {
  const { ensureSession } = useWizard();
  const [q, setQ] = useState("");
  const [asked, setAsked] = useState("");
  const [link, setLink] = useState("");
  const [group, setGroup] = useState(SONG_GROUPS[0].id);
  const [state, setState] = useState<{ songs: Song[]; off?: boolean; busy?: boolean; error?: string } | null>(null);

  const ask = async (query: string) => {
    const s = await ensureSession();
    return api<{ songs: Song[]; searchOff?: boolean }>(`/api/invitations/${s.id}/songs?${query}`, { token: s.token });
  };
  const latest = useRef(0);
  const search = async (text: string) => {
    if (!text.trim()) return;
    const mine = ++latest.current; // ignore answers that arrive after a newer search
    setQ(text);
    setAsked(text);
    setState({ songs: [], busy: true });
    try {
      const r = await ask(`q=${encodeURIComponent(text)}`);
      if (mine === latest.current) setState({ songs: r.songs, off: r.searchOff });
    } catch (e) { if (mine === latest.current) setState({ songs: [], error: (e as Error).message }); }
  };
  const chooseLink = async (text: string) => {
    const videoId = youtubeId(text);
    if (!videoId) return setState({ songs: [], error: "That doesn't look like a YouTube link. In YouTube, press Share, then Copy link." });
    setState({ songs: [], busy: true });
    try {
      onPick((await ask(`v=${videoId}`)).songs[0]);
      setState(null);
      setLink("");
    } catch (e) { setState({ songs: [], error: (e as Error).message }); }
  };
  const current = SONG_GROUPS.find((g) => g.id === group)!;

  return (
    <div className="grid gap-6">
      {music.videoId && (
        <div className="rounded border border-maroon bg-white p-3">
          <p className="mb-2 font-semibold">{music.title || "Your song"}</p>
          <iframe key={music.videoId} src={`https://www.youtube.com/embed/${music.videoId}?rel=0&playsinline=1`} title={music.title || "Your song"} className="aspect-video w-full max-w-md" allow="encrypted-media; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
          <p className="hint mt-2">Press play to check it. If it says the video is unavailable, its owner blocks other sites: pick another upload of the same song.</p>
        </div>
      )}
      <div>
        <div className="field"><span aria-hidden="true">Search songs in any language</span>
          <span className="mt-1 flex gap-2">
            <input aria-label="Search songs in any language" className="input mt-0" type="search" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); search(q); } }} placeholder="Song, film or singer" />
            <button type="button" className="btn btn-main shrink-0" onClick={() => search(q)}><Search size={18} aria-hidden="true" /> Search</button>
          </span>
        </div>
        <div aria-live="polite">
          {state?.busy && <p className="hint mt-3">Searching</p>}
          {state?.error && <p className="err">{state.error}</p>}
          {state?.off && (
            <p className="mt-3 rounded bg-blush p-4">Search inside the app is off right now. <a className="font-semibold text-maroon underline underline-offset-4" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(asked)}`} target="_blank" rel="noopener">Find “{asked}” on YouTube <ExternalLink size={15} className="inline" aria-hidden="true" /></a>, copy the link, and paste it below.</p>
          )}
          {state && !state.busy && !state.off && !state.error && state.songs.length === 0 && <p className="hint mt-3">Nothing found. Try the film name, or fewer words.</p>}
          {!!state?.songs.length && (
            <ul className="mt-3 divide-y divide-blush-deep rounded border border-blush-deep bg-white">
              {state.songs.map((s) => (
                <li key={s.videoId} className="flex items-center gap-3 p-2.5">
                  <span className="min-w-0 flex-1"><span className="line-clamp-2 font-semibold">{s.title}</span><span className="hint">{s.channel} on YouTube</span></span>
                  <button type="button" className="btn shrink-0" aria-pressed={music.videoId === s.videoId} onClick={() => onPick(s)}>{music.videoId === s.videoId ? "Chosen" : "Choose"}<span className="sr-only"> {s.title}</span></button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="field"><span>Popular wedding songs</span>
            <select className="input w-60" value={group} onChange={(e) => setGroup(e.target.value)}>{SONG_GROUPS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}</select>
          </label>
          {group === "reels" && <p className="hint pb-2.5">List updated {UPDATED}</p>}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {current.songs.map(([title, from]) => <button key={title} type="button" className="rounded border border-blush-deep bg-white px-3 py-1.5 text-left hover:border-maroon" onClick={() => search(`${title} ${from}`)}><span className="font-semibold">{title}</span> <span className="hint">{from}</span></button>)}
        </div>
      </div>
      <div className="field"><span aria-hidden="true">Or paste a YouTube link</span>
        <span className="mt-1 flex gap-2">
          <input aria-label="YouTube link" className="input mt-0" type="url" value={link} onChange={(e) => setLink(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); chooseLink(link); } }} placeholder="https://youtu.be/..." />
          <button type="button" className="btn shrink-0" onClick={() => chooseLink(link)}>Use this song</button>
        </span>
      </div>
      <p className="hint">Guests see a small YouTube player while the song plays, and may see an ad: that is how the song stays licensed. For the same reason it can&apos;t go into your downloaded video. Your video uses one of our tunes, and you can add a trending song to it inside Instagram.</p>
    </div>
  );
}

function OwnFile({ path, title, onDone }: { path: string; title: string; onDone: (path: string, title: string) => void }) {
  const { ensureSession, trackUpload } = useWizard();
  const [rights, setRights] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const pick = async (file?: File) => {
    if (!file) return;
    setError("");
    setProgress(0);
    trackUpload(1);
    try {
      onDone(await uploadSong(await ensureSession(), file, setProgress), file.name.replace(/\.\w+$/, "").slice(0, 150));
    } catch (e) { setError((e as Error).message); }
    setProgress(null);
    trackUpload(-1);
  };
  return (
    <div className="grid gap-4">
      {path && <div><p className="mb-1 font-semibold">{title || "Your song"}</p><audio controls preload="none" src={fileUrl({ path })} className="w-full max-w-md" /></div>}
      <label className="flex items-start gap-3"><input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-maroon" checked={rights} onChange={(e) => setRights(e.target.checked)} /><span>I made this recording, or I have permission to use it on a public page. A film song downloaded from the internet doesn&apos;t count.</span></label>
      {progress !== null ? <Bar value={progress} label="Uploading song" /> : <button type="button" className="btn justify-self-start" disabled={!rights} onClick={() => input.current?.click()}><Upload size={18} aria-hidden="true" /> {path ? "Change song" : "Choose song"}</button>}
      <p className="hint">Up to 8 MB. A singer in the family, a live shehnai recording or a licensed track all work well.</p>
      {error && <p className="err" role="alert">{error}</p>}
      <input ref={input} type="file" accept=".mp3,.m4a,audio/mpeg,audio/mp4" hidden aria-label="Song file" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
    </div>
  );
}
