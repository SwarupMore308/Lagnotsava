"use client";

import { Bar } from "@/components/site/Bar";
import { api, download, findKey, manageUrl, type Session } from "@/lib/client";
import { brideShort, formatDate, groomShort } from "@/lib/format";
import { WORDS } from "@/lib/i18n";
import { CARD_FORMATS, canvasBlob, renderCard } from "@/lib/render/canvas";
import { recordVideo, videoType } from "@/lib/render/video";
import type { InvitationData, Rsvp } from "@/lib/schema";
import { Copy, Download, ExternalLink, Share2 } from "lucide-react";
import Link from "next/link";
import QRCode from "qrcode";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { CardThumb } from "../CardThumb";

type Row = { id: string; slug: string | null; published: InvitationData | null };

export function Manage({ id }: { id: string }) {
  const [state, setState] = useState<{ session: Session; row: Row } | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const token = findKey(id);
    Promise.resolve()
      .then(() => {
        if (!token) throw new Error("This page needs your private edit link. Open the full link you saved when you made the invitation.");
        return api<Row>(`/api/invitations/${id}`, { token });
      })
      .then((row) => setState({ session: { id, token: token! }, row }), (e: Error) => setError(e.message));
  }, [id]);

  return (
    <div className="min-h-svh bg-ivory">
      <Bar />
      {error && <p className="mx-auto max-w-lg p-12 text-center text-lg" role="alert">{error}</p>}
      {!error && !state && <p className="p-10 text-center text-soft">Opening your invitation</p>}
      {state && (state.row.published && state.row.slug
        ? <Dashboard session={state.session} slug={state.row.slug} d={state.row.published} />
        : <div className="p-10 text-center"><p>This invitation hasn&apos;t been generated yet.</p><Link className="btn btn-main mt-4" href={`/create?id=${id}`}>Continue editing</Link></div>)}
    </div>
  );
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      setTimeout(() => setDone(false), 2000);
    } catch {
      window.prompt("Copy this link", text);
    }
  };
  return <button type="button" className="btn" onClick={copy}><Copy size={18} aria-hidden="true" /> <span aria-live="polite">{done ? "Copied" : label}</span></button>;
}

function Dashboard({ session, slug, d }: { session: Session; slug: string; d: InvitationData }) {
  const url = `${window.location.origin}/invite/${slug}`;
  const names = `${groomShort(d)} and ${brideShort(d)}`;
  const text = d.language === "en"
    ? `You're invited to the wedding of ${names} on ${formatDate(d.details.date)} at ${d.details.venue}, ${d.details.city}.\n${url}`
    : `${WORDS[d.language].message(groomShort(d), brideShort(d))}\n${formatDate(d.details.date, d.language)}, ${d.details.venue}, ${d.details.city}\n${url}`;
  const canShare = typeof navigator !== "undefined" && !!navigator.share;
  return (
    <main className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)] gap-6 px-5 pt-12 pb-20">
      <section className="mb-4">
        <h1 className="title">Your invitation is ready</h1>
        <p className="mt-6 text-lg"><a href={url} target="_blank" className="font-semibold break-all text-link">{url.replace(/^https?:\/\//, "")}</a></p>
        <div className="mt-5 flex flex-wrap gap-2">
          <a className="btn btn-main" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">Share on WhatsApp</a>
          <CopyButton text={url} label="Copy link" />
          {canShare && <button type="button" className="btn" onClick={() => navigator.share({ title: `${names}'s wedding`, text: text.replace(`\n${url}`, ""), url }).catch(() => {})}><Share2 size={18} aria-hidden="true" /> More ways to share</button>}
          <a className="btn" href={url} target="_blank"><ExternalLink size={18} aria-hidden="true" /> Open</a>
        </div>
        <div className="mt-8 rounded-lg border border-gold bg-blush p-5 sm:p-6">
          <p className="font-semibold">Save your private edit link</p>
          <p className="mt-1 max-w-prose">It&apos;s the only way to edit the invitation or read replies from another phone or computer. Anyone who has it can do the same, so don&apos;t send it to guests.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <CopyButton text={manageUrl(session)} label="Copy private link" />
            <Link href={`/create?id=${session.id}`} className="btn">Edit invitation</Link>
          </div>
        </div>
      </section>
      <nav aria-label="On this page" className="sticky top-0 z-10 -mx-5 overflow-x-auto border-b border-line bg-ivory px-5">
        <ul className="flex gap-6">{SECTIONS.map(([id, label]) => <li key={id}><a href={`#${id}`} className="inline-flex min-h-12 items-center whitespace-nowrap hover:text-maroon hover:underline hover:underline-offset-4">{label}</a></li>)}</ul>
      </nav>
      <Personal url={url} text={text} dear={WORDS[d.language].dear} />
      <Cards d={d} slug={slug} />
      <Video d={d} slug={slug} />
      <Qr url={url} slug={slug} />
      <Replies session={session} slug={slug} />
      <Remove session={session} />
    </main>
  );
}

const h2 = "subtitle";
const panel = "panel scroll-mt-16 p-5 sm:p-8";
const SECTIONS = [["guests", "Guests by name"], ["cards", "Cards"], ["film", "Video"], ["qr", "QR code"], ["replies", "Replies"]] as const;

/** Phones can hand the file straight to Instagram or WhatsApp. */
async function shareFile(blob: Blob, name: string) {
  const file = new File([blob], name, { type: blob.type });
  if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] }).catch(() => {});
  else download(blob, name);
}
const canShareFiles = () => {
  try { return !!navigator.canShare?.({ files: [new File([], "a.png", { type: "image/png" })] }); } catch { return false; }
};

/** One link per family, greeting them by name. Nothing here is stored. */
function Personal({ url, text, dear }: { url: string; text: string; dear: string }) {
  const [names, setNames] = useState("");
  const list = [...new Set(names.split(/\n|,/).map((n) => n.trim().slice(0, 60)).filter(Boolean))].slice(0, 300);
  const link = (n: string) => `${url}?to=${encodeURIComponent(n)}`;
  const message = (n: string) => `${dear} ${n},\n${text.replace(url, link(n))}`;
  return (
    <section id="guests" className={panel}>
      <h2 className={h2}>Invite people by name</h2>
      <p className="mt-2 max-w-prose">Type each guest or family on its own line. Each gets a link that opens with their name on it, ready to send on WhatsApp.</p>
      <label className="field mt-4 max-w-md"><span>Guest names</span><textarea className="input" rows={4} value={names} onChange={(e) => setNames(e.target.value)} placeholder={"Kale family\nMeena aunty"} /></label>
      {list.length > 0 && (
        <ul className="mt-4 max-h-96 divide-y divide-line overflow-y-auto border-y border-line">
          {list.map((n) => (
            <li key={n} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span className="min-w-0 truncate font-semibold">{n}</span>
              <span className="flex gap-2">
                <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(message(n))}`} target="_blank" rel="noopener noreferrer">WhatsApp<span className="sr-only"> {n}</span></a>
                <CopyButton text={link(n)} label="Copy link" />
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Cards({ d, slug }: { d: InvitationData; slug: string }) {
  const hasPhoto = d.gallery.some((p) => ["couple", "prewedding", "other"].includes(p.category));
  const [withPhoto, setWithPhoto] = useState(hasPhoto);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const make = async (f: (typeof CARD_FORMATS)[number], share: boolean) => {
    setBusy(f.id);
    setError("");
    try {
      const canvas = document.createElement("canvas");
      await renderCard(canvas, d, f.w, f.h, withPhoto);
      const blob = await canvasBlob(canvas);
      const name = `${slug}-${f.id}.png`;
      if (share) await shareFile(blob, name); else download(blob, name);
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy("");
  };
  return (
    <section id="cards" className={panel}>
      <h2 className={h2}>Invitation cards</h2>
      {hasPhoto && <label className="mt-3 inline-flex items-center gap-3"><input type="checkbox" className="h-5 w-5" checked={withPhoto} onChange={(e) => setWithPhoto(e.target.checked)} /> Include our photo</label>}
      {error && <p className="err" role="alert">{error}</p>}
      <ul className="mt-6 grid grid-cols-2 items-end gap-x-6 gap-y-10 md:grid-cols-4">
        {CARD_FORMATS.map((f) => (
          <li key={f.id}>
            <CardThumb data={d} withPhoto={withPhoto} w={Math.round(f.w / 2.4)} h={Math.round(f.h / 2.4)} label={`${f.label} invitation card`} className="w-full" />
            <h3 className="mt-3 text-lg font-semibold">{f.label}</h3>
            <p className="hint">{f.use}<br />{f.w} × {f.h}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className="btn" disabled={!!busy} onClick={() => make(f, false)}><Download size={18} aria-hidden="true" /> {busy === f.id ? "Preparing" : "Download"}<span className="sr-only"> {f.label} card</span></button>
              {canShareFiles() && <button type="button" className="btn" disabled={!!busy} onClick={() => make(f, true)} aria-label={`Share ${f.label} card`}><Share2 size={18} /></button>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Video({ d, slug }: { d: InvitationData; slug: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stop = useRef<AbortController | null>(null);
  const [music, setMusic] = useState(true);
  const [progress, setProgress] = useState<number | null>(null);
  const [result, setResult] = useState<{ blob: Blob; ext: string; url: string; safe: boolean } | null>(null);
  const [error, setError] = useState("");
  const type = videoType(music);
  useEffect(() => () => stop.current?.abort(), []);

  const make = async () => {
    setError("");
    if (result) URL.revokeObjectURL(result.url);
    setResult(null);
    setProgress(0);
    stop.current = new AbortController();
    try {
      const r = await recordVideo(canvas.current!, d, { music, signal: stop.current.signal, onProgress: setProgress });
      setResult({ ...r, url: URL.createObjectURL(r.blob) });
    } catch (e) {
      if ((e as Error).name !== "AbortError") setError((e as Error).message);
    }
    setProgress(null);
  };

  return (
    <section id="film" className={panel}>
      <h2 className={h2}>Video invitation</h2>
      <div className="mt-6 grid items-start gap-8 sm:grid-cols-[15rem_1fr]">
        <div className="w-60 max-w-full">
          <canvas ref={canvas} width={720} height={1280} className={`w-full bg-blush ${progress === null ? "hidden" : ""}`} aria-label="Video being made" />
          {result && <video src={result.url} controls playsInline className="w-full" />}
          {progress === null && !result && <CardThumb data={d} label="Video invitation" className="w-full" withPhoto={false} />}
        </div>
        <div>
          <p className="max-w-prose">A vertical video with your names, photos, events and venue, sized for WhatsApp and Instagram. It is made on this device while you watch, which takes under a minute. Keep this tab open.</p>
          {!type && <p className="err">This browser can&apos;t make videos. Open this page in Chrome, Edge or Safari on a computer.</p>}
          {(result ? !result.safe : type && !type.safe) && <p className="hint mt-3 max-w-prose">This browser saves video in a format that WhatsApp, Instagram and iPhones may refuse. For one that plays everywhere, use the latest Chrome or Edge on Windows or Mac, or Safari{music ? ", or try without music" : ""}.</p>}
          <label className="mt-4 flex items-center gap-3"><input type="checkbox" className="h-5 w-5" checked={music} disabled={progress !== null} onChange={(e) => setMusic(e.target.checked)} /> {d.music.kind === "upload" ? "Add your song" : "Add music"}</label>
          {d.music.kind === "youtube" && <p className="hint mt-1 max-w-prose">The YouTube song plays on your invitation page only. The video uses our own tune instead.</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            {progress === null
              ? <button type="button" className={`btn ${result ? "" : "btn-main"}`} disabled={!type} onClick={make}>{result ? "Make it again" : "Make video"}</button>
              : <button type="button" className="btn" onClick={() => stop.current?.abort()}>Cancel</button>}
            {result && <button type="button" className="btn btn-main" onClick={() => download(result.blob, `${slug}.${result.ext}`)}><Download size={18} aria-hidden="true" /> Download video</button>}
            {result && canShareFiles() && <button type="button" className="btn" onClick={() => shareFile(result.blob, `${slug}.${result.ext}`)}><Share2 size={18} aria-hidden="true" /> Share</button>}
          </div>
          <div className="mt-6 max-w-prose border-t border-line pt-4">
            <p className="font-semibold">Want a trending song on Instagram?</p>
            <p className="mt-1">Make the video without music, start a Reel with it, and add the song from Instagram&apos;s own music library. A personal account sees the widest choice; business accounts see fewer songs.</p>
          </div>
          {progress !== null && <p className="mt-3" role="status">Making your video: {Math.round(progress * 100)}%</p>}
          {error && <p className="err" role="alert">{error}</p>}
        </div>
      </div>
    </section>
  );
}

function Qr({ url, slug }: { url: string; slug: string }) {
  const [src, setSrc] = useState("");
  useEffect(() => { QRCode.toDataURL(url, { width: 1200, margin: 3, errorCorrectionLevel: "M", color: { dark: "#4f1f2c", light: "#ffffff" } }).then(setSrc); }, [url]);
  return (
    <section id="qr" className={panel}>
      <h2 className={h2}>QR code</h2>
      <div className="mt-6 flex flex-wrap items-center gap-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {src && <img src={src} alt="QR code that opens the invitation" className="w-44 border border-line" />}
        <div>
          <p className="max-w-sm">Print it on paper cards so guests can open the invitation with their phone camera.</p>
          <a className="btn mt-4" href={src || undefined} download={`${slug}-qr.png`}><Download size={18} aria-hidden="true" /> Download QR code</a>
        </div>
      </div>
    </section>
  );
}

const ANSWER = { yes: "Attending", maybe: "Maybe", no: "Can't attend" } as const;

function Replies({ session, slug }: { session: Session; slug: string }) {
  const [list, setList] = useState<Rsvp[] | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(() => {
    api<{ rsvps: Rsvp[] }>(`/api/invitations/${session.id}/rsvps`, { token: session.token }).then((r) => { setList(r.rsvps); setError(""); }, (e: Error) => setError(e.message));
  }, [session]);
  useEffect(load, [load]);

  const approve = async (rsvpId: string, approved: boolean) => {
    const mark = (v: boolean) => setList((l) => l && l.map((r) => (r.id === rsvpId ? { ...r, approved: v } : r)));
    mark(approved);
    try {
      await api(`/api/invitations/${session.id}/rsvps`, { method: "PATCH", token: session.token, body: { rsvpId, approved } });
    } catch (e) {
      mark(!approved);
      setError((e as Error).message);
    }
  };

  const csv = () => {
    // A leading = + - @ would run as a formula when opened in Excel.
    const cell = (v: string | number) => { const s = String(v); return `"${(/^[=+\-@\t\r]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`; };
    const rows = [["Name", "Phone", "Reply", "Guests", "Message", "Received"], ...(list ?? []).map((r) => [r.name, r.phone, ANSWER[r.attending], r.guests, r.message, new Date(r.created_at).toLocaleString("en-IN")])];
    download(new Blob(["\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv" }), `${slug}-replies.csv`);
  };
  const guests = (a: Rsvp["attending"]) => (list ?? []).filter((r) => r.attending === a).reduce((n, r) => n + r.guests, 0);

  return (
    <section id="replies" className={panel}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={h2}>Guest replies</h2>
        <div className="flex gap-2">
          <button type="button" className="btn" onClick={load}>Refresh</button>
          {!!list?.length && <button type="button" className="btn" onClick={csv}><Download size={18} aria-hidden="true" /> Download list</button>}
        </div>
      </div>
      {error && <p className="err" role="alert">{error}</p>}
      {list?.length === 0 && <p className="mt-4">No replies yet. They appear here as guests fill in the RSVP form.</p>}
      {!!list?.length && (
        <>
          <p className="mt-4 text-lg"><strong>{guests("yes")}</strong> guests coming, <strong>{guests("maybe")}</strong> maybe, <strong>{list.filter((r) => r.attending === "no").length}</strong> can&apos;t attend</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left">
              <thead><tr className="border-b border-maroon">{["Name", "Reply", "Guests", "Phone", "Received"].map((x) => <th key={x} className="py-2 pr-4 font-semibold">{x}</th>)}</tr></thead>
              <tbody>{list.map((r) => (
                <tr key={r.id} className="border-b border-line"><td className="py-2.5 pr-4">{r.name}</td><td className="pr-4">{ANSWER[r.attending]}</td><td className="pr-4 tabular-nums">{r.guests}</td><td className="pr-4">{r.phone || "Not given"}</td><td>{new Date(r.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</td></tr>
              ))}</tbody>
            </table>
          </div>
          {list.some((r) => r.message) && (
            <div className="mt-10">
              <h3 className="text-xl font-semibold">Blessings and messages</h3>
              <p className="hint">Tick the ones you&apos;d like on the invitation. Guests see the name and the message.</p>
              <ul className="mt-3 divide-y divide-line border-y border-line">
                {list.filter((r) => r.message).map((r) => (
                  <li key={r.id}><label className="flex items-start gap-3 py-3"><input type="checkbox" className="mt-1 h-5 w-5 shrink-0" checked={r.approved} onChange={(e) => approve(r.id, e.target.checked)} /><span className="min-w-0 break-words whitespace-pre-line">{r.message}<br /><span className="hint">{r.name}</span></span></label></li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function Remove({ session }: { session: Session }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const remove = async () => {
    if (!window.confirm("Delete this invitation, its photos and all replies? This can't be undone, and the link will stop working.")) return;
    try {
      await api(`/api/invitations/${session.id}`, { method: "DELETE", token: session.token });
      router.push("/");
    } catch (e) {
      setError((e as Error).message);
    }
  };
  return (
    <section className="mt-6 px-1">
      <button type="button" className="btn" onClick={remove}>Delete invitation</button>
      <p className="hint mt-2">Removes the page, the photos and every reply.</p>
      {error && <p className="err" role="alert">{error}</p>}
    </section>
  );
}
