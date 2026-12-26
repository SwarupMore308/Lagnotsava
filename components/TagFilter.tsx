"use client";

import { TAGS, TEMPLATE_LIST, type Tag } from "@/lib/templates";

const count = (id: Tag) => TEMPLATE_LIST.filter((t) => t.tags.includes(id)).length;

/** Narrows the designs to one mood. */
export function TagFilter({ value, onChange }: { value: Tag | "all"; onChange: (t: Tag | "all") => void }) {
  const all = [{ id: "all" as const, label: "All", n: TEMPLATE_LIST.length }, ...TAGS.map((t) => ({ ...t, n: count(t.id) }))];
  const row = (name: string, items: typeof all) => (
    <div className="flex flex-wrap gap-2" role="group" aria-label={name}>
      {items.map((t) => (
        <button key={t.id} type="button" aria-pressed={value === t.id} onClick={() => onChange(t.id)} className="chip">{t.label} <small>{t.n}</small></button>
      ))}
    </div>
  );
  return (
    <div className="grid gap-4">
      <div><p className="mb-2 font-semibold">Style</p>{row("Style of design", all.filter((t) => !("faith" in t)))}</div>
      <div><p className="mb-2 font-semibold">Inspired by a tradition</p>{row("Tradition", all.filter((t) => "faith" in t))}</div>
    </div>
  );
}
