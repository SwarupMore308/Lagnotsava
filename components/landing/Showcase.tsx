"use client";

import type { TemplateId } from "@/lib/schema";
import { useDeferredValue, useState } from "react";
import { DesignCard, NamesForm, type Names } from "./DesignCard";

const PICKS: TemplateId[] = ["lotuspond", "palace", "kalash", "chuppah", "peacock", "noorgeometry", "goldenwater", "papercut", "madhubani", "stupadawn"];

/** Ten designs that show the range: a swipeable row on phones, a grid on larger screens. */
export function Showcase() {
  const [names, setNames] = useState<Names>({ groom: "", bride: "" });
  const shown = useDeferredValue(names);
  return (
    <>
      <div className="mt-9 max-w-xl"><NamesForm onNames={setNames} /></div>
      <ul className="rail mt-10" aria-label="Ten of our designs">{PICKS.map((id) => <li key={id}><DesignCard id={id} names={shown} /></li>)}</ul>
    </>
  );
}
