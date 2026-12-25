"use client";

import { TAGS, TEMPLATE_LIST, type Tag } from "@/lib/templates";

const count = (id: Tag) => TEMPLATE_LIST.filter((t) => t.tags.includes(id)).length;

/** Narrows the designs to one mood. */
export function TagFilter({ value, onChange }: { value: Tag | "all"; onChange: (t: Tag | "all") => void }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Kind of design">
      {[{ id: "all" as const, label: "All", n: TEMPLATE_LIST.length }, ...TAGS.map((t) => ({ ...t, n: count(t.id) }))].map((t) => (
        <button key={t.id} type="button" aria-pressed={value === t.id} onClick={() => onChange(t.id)} className={`min-h-11 rounded border px-4 ${value === t.id ? "border-maroon bg-maroon text-ivory" : "border-blush-deep bg-white hover:border-maroon"}`}>{t.label} <span className="opacity-70">{t.n}</span></button>
      ))}
    </div>
  );
}
