"use client";

import { TagFilter } from "@/components/TagFilter";
import { TEMPLATE_LIST, type Tag } from "@/lib/templates";
import { useDeferredValue, useState } from "react";
import { DesignCard, NamesForm, type Names } from "./DesignCard";

const PAGE = 20;

export function Gallery({ start }: { start: Tag | "all" }) {
  const [tag, setTag] = useState(start);
  const [names, setNames] = useState<Names>({ groom: "", bride: "" });
  const shownNames = useDeferredValue(names);
  const [count, setCount] = useState(PAGE);
  const list = TEMPLATE_LIST.filter((t) => tag === "all" || t.tags.includes(tag));
  const pick = (t: Tag | "all") => { setTag(t); setCount(PAGE); window.history.replaceState(null, "", t === "all" ? "/designs" : `/designs?for=${t}`); };
  return (
    <>
      <div className="panel mt-10 grid gap-8 p-5 sm:p-7 lg:grid-cols-[1fr_1.7fr] lg:gap-12"><NamesForm onNames={setNames} /><TagFilter value={tag} onChange={pick} /></div>
      <h2 className="sr-only">Designs</h2>
      <p className="hint mt-8" role="status">{list.length} {list.length === 1 ? "design" : "designs"}</p>
      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
        {list.slice(0, count).map((t) => <li key={t.id}><DesignCard id={t.id} names={shownNames} about /></li>)}
      </ul>
      {count < list.length && <button type="button" className="btn btn-big mx-auto mt-14 flex" onClick={() => setCount(count + PAGE)}>Show more designs</button>}
    </>
  );
}
