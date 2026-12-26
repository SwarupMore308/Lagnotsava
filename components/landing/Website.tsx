"use client";

import type { TemplateId } from "@/lib/schema";
import { TEMPLATES } from "@/lib/templates";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { DesignPicture } from "./DesignCard";

const SAMPLES: TemplateId[] = ["palace", "lotuspond", "minaret", "whitechapel", "kesri", "marigoldpop"];
const PARTS = [
  ["Every event in order", "Haldi to reception, each with its own time, venue, directions and an add-to-calendar button."],
  ["Replies on the page", "Guests answer without an account. You see the head count and can download the list for the caterer."],
  ["Your photos and your story", "Up to 40 photos in a gallery, both families, and the few words you want everyone to read."],
  ["A countdown to the minute", "It runs to the exact moment wherever your guests are, then turns into a thank-you."],
];

/** The real invitation, running inside a phone. It loads only when the section is close. */
export function Website() {
  const [id, setId] = useState<TemplateId>(SAMPLES[0]);
  const [near, setNear] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "300px" });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  return (
    <div className="grid items-center gap-12 lg:grid-cols-[1fr_auto] lg:gap-20">
      <div className="min-w-0">
        <h2 className="title">A wedding website your guests will want to scroll</h2>
        <p className="lead mt-4">One link opens it on any phone. This is a complete invitation with a made-up couple: tap to open it, then scroll just as your guests will.</p>
        <dl className="mt-9 grid gap-x-10 gap-y-7 sm:grid-cols-2">
          {PARTS.map(([t, d]) => <div key={t} className="border-t border-gold pt-4"><dt className="font-semibold">{t}</dt><dd className="mt-1 text-soft">{d}</dd></div>)}
        </dl>
        <div className="mt-9">
          <p className="font-semibold" id="samples">Try another sample</p>
          <div className="mt-3 flex flex-wrap gap-3" role="group" aria-labelledby="samples">
            {SAMPLES.map((s) => (
              <button key={s} type="button" aria-pressed={id === s} aria-label={TEMPLATES[s].name} title={TEMPLATES[s].name} onClick={() => setId(s)} className={`h-20 w-14 overflow-hidden rounded-md border-2 ${id === s ? "border-maroon ring-2 ring-maroon ring-offset-2 ring-offset-blush" : "border-line hover:border-maroon"}`}><DesignPicture id={s} className="h-full w-full object-cover object-bottom" /></button>
            ))}
          </div>
          <Link href={`/demo/${id}`} className="btn mt-6">Open {TEMPLATES[id].name} full screen</Link>
        </div>
      </div>
      <div ref={box} className="mx-auto h-[41rem] max-h-[86svh] w-[20rem] max-w-full rounded-[2.75rem] bg-ink p-2.5 shadow-[0_30px_60px_-30px_rgb(53_39_32/.55)]">
        {near && <iframe key={id} src={`/demo/${id}`} title={`${TEMPLATES[id].name} sample invitation`} className="h-full w-full rounded-[2.15rem] bg-ivory" />}
      </div>
    </div>
  );
}
