"use client";

import { Art } from "@/components/Art";
import { CardThumb } from "@/components/CardThumb";
import { archPath, toran } from "@/lib/art/shapes";
import { brideShort, groomShort } from "@/lib/format";
import { sampleInvitation } from "@/lib/sample";
import type { Family } from "@/lib/schema";
import { TEMPLATE_LIST } from "@/lib/templates";
import { useMounted } from "@/lib/useMounted";
import { motion } from "framer-motion";
import Link from "next/link";
import { useMemo, useState } from "react";

const ORDER = ["floral", "temple", "royal", "midnight", "traditional"] as const;
// The arch cuts the top corners, so the long line of parents' names is left out.
const NO_NAMES: Family = { father: "", mother: "", members: [], photo: null };
const garland = toran(10);
const garlandSmall = toran(4);

/** The hero picture: a pink haveli front with a different wedding in each window. */
export function Haveli() {
  // Sample dates depend on today, so the cards are drawn only in the browser.
  const mounted = useMounted();
  const samples = useMemo(() => (mounted ? ORDER.map((t) => ({ ...sampleInvitation(t), family: { groom: NO_NAMES, bride: NO_NAMES } })) : []), [mounted]);
  return (
    <div className="haveli">
      <svg width="0" height="0" className="absolute" aria-hidden="true"><clipPath id="arch" clipPathUnits="objectBoundingBox"><path d={archPath(0)} transform={`scale(${1 / 300} ${1 / 420})`} /></clipPath></svg>
      <div className="haveli-toran" aria-hidden="true"><Art art={garland} className="hidden md:block" /><Art art={garlandSmall} className="md:hidden" /></div>
      <ul className="haveli-row" tabIndex={0} aria-label="Sample invitations, one in each window">
        {ORDER.map((id, i) => {
          const d = samples[i];
          const t = TEMPLATE_LIST.find((x) => x.id === id)!;
          return (
            <motion.li key={id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9, delay: 0.15 + Math.abs(i - 2) * 0.18 }}>
              <Link href={`/demo/${id}`} className="haveli-window">
                <span className="haveli-frame">
                  <span className="haveli-glass" style={{ background: t.colors.bg }}>
                    {d && <CardThumb data={d} withPhoto={false} w={360} h={560} label={`${groomShort(d)} and ${brideShort(d)}: ${t.name} sample`} className="h-full w-full object-cover" />}
                  </span>
                </span>
              </Link>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}

export function Designs() {
  const mounted = useMounted();
  const samples = useMemo(() => (mounted ? TEMPLATE_LIST.map((t) => sampleInvitation(t.id)) : []), [mounted]);
  return (
    <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-5">
      {TEMPLATE_LIST.map((t, i) => (
        <li key={t.id}>
          <Link href={`/demo/${t.id}`} className="group block">
            <span className="block aspect-[9/16]" style={{ background: t.colors.bg }}>{samples[i] && <CardThumb data={samples[i]} withPhoto={false} label={`${t.name} card`} className="w-full" />}</span>
            <h3 className="mt-3 font-display text-xl leading-tight text-maroon group-hover:underline">{t.name}</h3>
          </Link>
          <p className="mt-1">{t.description}</p>
        </li>
      ))}
    </ul>
  );
}

export function SamplePhone() {
  const [id, setId] = useState(TEMPLATE_LIST[0].id);
  return (
    <div className="grid items-center gap-10 md:grid-cols-[1fr_auto] md:gap-20">
      <div>
        <h2 className="font-display text-4xl text-maroon sm:text-5xl">Scroll through a real one</h2>
        <p className="mt-4 max-w-md">These are complete invitations with made-up couples. Pick one, tap to open it inside the phone, and scroll just as your guests will.</p>
        <div className="mt-7 grid items-start gap-1 sm:grid-cols-2" role="group" aria-label="Choose a sample">
          {TEMPLATE_LIST.map((t) => (
            <button key={t.id} type="button" aria-pressed={id === t.id} onClick={() => setId(t.id)} className={`flex min-h-11 items-center gap-3 rounded px-3 text-lg ${id === t.id ? "bg-maroon text-ivory" : "hover:bg-blush-deep"}`}>
              <i className="h-4 w-4 rounded-full ring-1 ring-black/20" style={{ background: t.colors.accent }} aria-hidden="true" />{t.name}
            </button>
          ))}
        </div>
        <Link href={`/demo/${id}`} className="btn mt-6">Open full screen</Link>
      </div>
      <div className="mx-auto h-[41rem] w-[20.5rem] max-w-full overflow-hidden rounded-[2.6rem] border-[10px] border-ink bg-ink">
        <iframe key={id} src={`/demo/${id}`} title="Sample invitation" loading="lazy" className="h-full w-full rounded-[2rem] bg-ivory" />
      </div>
    </div>
  );
}
