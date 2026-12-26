"use client";

import type { InvitationData, TemplateId } from "@/lib/schema";
import { saveStart } from "@/lib/start-note";
import { TEMPLATES } from "@/lib/templates";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";

export type Names = { groom: string; bride: string };

const LiveCard = dynamic(() => import("./LiveCard"), { ssr: false });

/** A design's card: a ready-made picture, or drawn live once there are names or choices to show. */
export function DesignPicture({ id, names, custom, className = "", eager }: { id: TemplateId; names?: Names; custom?: InvitationData["custom"]; className?: string; eager?: boolean }) {
  const [missing, setMissing] = useState(false);
  const t = TEMPLATES[id];
  if (missing || custom || (names?.groom && names.bride)) return <LiveCard id={id} groom={names?.groom} bride={names?.bride} custom={custom} className={className} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/designs/${id}.webp`} width={540} height={960} alt={`${t.name}: ${t.description}`} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async" onError={() => setMissing(true)} className={className} style={{ background: t.colors.bg }} />;
}

export function UseDesign({ id, names, custom, className = "btn", children = "Use this design" }: { id: TemplateId; names?: Names; custom?: InvitationData["custom"]; className?: string; children?: React.ReactNode }) {
  return <Link href="/create" className={className} onClick={() => saveStart({ template: id, ...names, custom })}>{children}<span className="sr-only">: {TEMPLATES[id].name}</span></Link>;
}

export function DesignCard({ id, names, about }: { id: TemplateId; names?: Names; about?: boolean }) {
  const t = TEMPLATES[id];
  return (
    <article className="flex h-full flex-col">
      <Link href={`/demo/${id}`} className="group block">
        <span className="block aspect-[9/16] overflow-hidden rounded-lg border border-line"><DesignPicture id={id} names={names} className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]" /></span>
        <h3 className="mt-3 font-display text-lg leading-snug font-medium text-maroon group-hover:underline group-hover:underline-offset-4">{t.name}</h3>
      </Link>
      {about && <p className="hint mt-1 leading-snug">{t.description}</p>}
      <div className="mt-auto pt-3"><UseDesign id={id} names={names} className="btn w-full px-2" /></div>
    </article>
  );
}

/** Two boxes that put a couple's names on every card below. */
export function NamesForm({ onNames }: { onNames: (n: Names) => void }) {
  const [v, setV] = useState<Names>({ groom: "", bride: "" });
  const change = (k: keyof Names, value: string) => { const n = { ...v, [k]: value }; setV(n); onNames({ groom: n.groom.trim(), bride: n.bride.trim() }); };
  return (
    <fieldset className="grid gap-4 sm:grid-cols-2">
      <legend className="mb-3 font-semibold">See them with your names</legend>
      <label className="field"><span>Groom</span><input className="input" value={v.groom} maxLength={80} autoComplete="off" placeholder="Rahul" onChange={(e) => change("groom", e.target.value)} /></label>
      <label className="field"><span>Bride</span><input className="input" value={v.bride} maxLength={80} autoComplete="off" placeholder="Priya" onChange={(e) => change("bride", e.target.value)} /></label>
    </fieldset>
  );
}
