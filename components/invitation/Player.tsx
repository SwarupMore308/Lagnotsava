"use client";

import { fileUrl } from "@/lib/format";
import { playTune } from "@/lib/music";
import type { InvitationData } from "@/lib/schema";
import { Music, Pause, X } from "lucide-react";
import { useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";

export type PlayerHandle = { start: () => void };

/** Plays whichever kind of music the couple chose. */
export function Player({ music, label, ref }: { music: InvitationData["music"]; label: string; ref: React.Ref<PlayerHandle> }) {
  const [on, setOn] = useState(false);
  const stop = useRef<(() => void) | null>(null);
  const ctx = useRef<AudioContext | null>(null);
  const { kind, tune, path, videoId, title, start: from } = music;

  const start = useCallback(() => {
    if (stop.current) return;
    if (kind === "original") {
      ctx.current ??= new AudioContext();
      ctx.current.resume();
      stop.current = playTune(ctx.current, ctx.current.destination, tune);
    } else if (kind === "upload") {
      const a = new Audio(fileUrl({ path }));
      // Some browsers can only jump once they know how long the song is.
      if (from) a.addEventListener("loadedmetadata", () => { if (a.currentTime < from) a.currentTime = from; }, { once: true });
      // Loop back to the chosen moment rather than to the very beginning.
      a.addEventListener("ended", () => { a.currentTime = from; a.play().catch(() => {}); });
      a.volume = 0.8;
      a.play().catch(() => { stop.current = null; setOn(false); });
      stop.current = () => a.pause();
    } else stop.current = () => {};
    setOn(true);
  }, [kind, tune, path, from]);
  const halt = useCallback(() => { stop.current?.(); stop.current = null; setOn(false); }, []);

  useImperativeHandle(ref, () => ({ start }), [start]);
  useEffect(() => {
    // Be quiet when the guest switches apps.
    const hush = () => { if (document.hidden && kind !== "youtube") halt(); };
    document.addEventListener("visibilitychange", hush);
    return () => { document.removeEventListener("visibilitychange", hush); stop.current?.(); stop.current = null; ctx.current?.close(); ctx.current = null; };
  }, [kind, halt]);

  if (kind === "youtube" && on) {
    // YouTube's rules: its player stays visible, at least 200px each way, with nothing on top.
    return (
      <aside className="yt" aria-label={label}>
        <div><span>{title || label}</span><button type="button" onClick={halt} aria-label="Close player"><X size={18} aria-hidden="true" /></button></div>
        <iframe src={`https://www.youtube.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0&start=${from}&loop=1&playlist=${videoId}`} title={title || label} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      </aside>
    );
  }
  return (
    <button type="button" className="music" onClick={on ? halt : start} aria-pressed={on} aria-label={on ? "Pause music" : "Play music"}>
      {on ? <Pause size={18} aria-hidden="true" /> : <Music size={18} aria-hidden="true" />}
    </button>
  );
}
