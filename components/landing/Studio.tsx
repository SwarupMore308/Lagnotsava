"use client";

import { shift } from "@/lib/color";
import type { TemplateId } from "@/lib/schema";
import { HUES, LETTERING, plainCustom, TEMPLATES } from "@/lib/templates";
import { useState } from "react";
import { DesignPicture, UseDesign } from "./DesignCard";

const ID: TemplateId = "lotuspond";
const FACES = ["", "vibes", "rozha", "cinzel", "lobster", "caveat"] as const;
const JOINS = [["", "As designed"], ["weds", "weds"], ["&", "&"], ["and", "and"]] as const;

/** The real design controls on a sample card. What is chosen here goes along to the first step. */
export function Studio() {
  const [custom, setCustom] = useState(plainCustom);
  const changed = !!(custom.hue || custom.lettering || custom.join);
  const t = TEMPLATES[ID];
  const set = (c: Partial<typeof custom>) => setCustom((v) => ({ ...v, ...c }));
  return (
    <div className="grid items-center gap-10 md:grid-cols-[minmax(0,20rem)_1fr] lg:gap-20">
      <div className="mx-auto aspect-[9/16] w-64 overflow-hidden rounded-xl border border-line md:w-full"><DesignPicture id={ID} custom={changed ? custom : undefined} className="w-full" /></div>
      <div className="min-w-0">
        <h2 className="title">Change the parts that make it yours</h2>
        <p className="lead mt-4">Try it on this card. Your choices follow through to the website, the cards and the video, and the layout always holds together.</p>
        <div className="mt-8 grid gap-7">
          <div role="group" aria-labelledby="st-c"><p id="st-c" className="mb-3 font-semibold">Colours</p>
            <div className="flex flex-wrap gap-2.5">{HUES.map((hue) => (
              <button key={hue} type="button" aria-pressed={custom.hue === hue} aria-label={hue ? `Colour set ${hue / 45 + 1}` : "Original colours"} onClick={() => set({ hue })} className={`flex h-11 w-15 overflow-hidden rounded-md border-2 ${custom.hue === hue ? "border-maroon ring-2 ring-maroon ring-offset-2 ring-offset-ivory" : "border-line hover:border-maroon"}`}>{t.swatches.map((s, i) => <span key={i} className="flex-1" style={{ background: shift(s, hue) }} />)}</button>
            ))}</div>
          </div>
          <div role="group" aria-labelledby="st-l"><p id="st-l" className="mb-3 font-semibold">Lettering</p>
            <div className="flex flex-wrap gap-2.5">{FACES.map((f) => <button key={f} type="button" className="chip" aria-pressed={custom.lettering === f} onClick={() => set({ lettering: f })}>{f ? LETTERING[f].label : "As designed"}</button>)}</div>
          </div>
          <div role="group" aria-labelledby="st-j"><p id="st-j" className="mb-3 font-semibold">Between the names</p>
            <div className="flex flex-wrap gap-2.5">{JOINS.map(([v, l]) => <button key={v} type="button" className="chip" aria-pressed={custom.join === v} onClick={() => set({ join: v })}>{l}</button>)}</div>
          </div>
        </div>
        <p className="mt-7 max-w-xl text-soft">When you make your own you can also change the photo frame, the event layout, the line above your names, and whether a religious symbol appears.</p>
        <UseDesign id={ID} custom={custom} className="btn btn-main mt-6">Start with this card</UseDesign>
      </div>
    </div>
  );
}
