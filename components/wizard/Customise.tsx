"use client";

import { shift } from "@/lib/color";
import { plainCustom } from "@/lib/schema";
import { blessingLine, HAS_SYMBOL, HUES, LETTERING, TEMPLATES } from "@/lib/templates";
import { Eye, RotateCcw } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
import { CardThumb } from "../CardThumb";
import type { Form } from "./context";
import { Text } from "./fields";

const FRAMES = { arch: "Arch", ogee: "Pointed arch", window: "Window", round: "Circle", oval: "Oval", pill: "Pill", octagon: "Octagon", scallop: "Scalloped", flower: "Flower", leaf: "Leaf", blob: "Soft blob", polaroid: "Instant photo", rect: "Plain" };
const EVENTS = { frame: "Framed cards", ticket: "Tickets", table: "Simple list", path: "Winding path", timeline: "Timeline", bento: "Tiles", poster: "Posters", polaroid: "Instant photos", stub: "Ticket stubs", arch: "Arches" };

/** The parts of a design a couple may change. Everything else stays as drawn, so no choice can break the layout. */
export function Customise({ onPreview }: { onPreview: () => void }) {
  const { control, register, setValue } = useFormContext<Form>();
  const data = useWatch({ control }) as Form;
  const t = TEMPLATES[data.template];
  const c = data.custom;
  const names = `${data.couple.groomName.split(" ")[0] || "Rahul"} & ${data.couple.brideName.split(" ")[0] || "Priya"}`;
  const reset = () => { setValue("custom", plainCustom(), { shouldDirty: true }); setValue("blessing", "", { shouldDirty: true }); setValue("showBlessing", true, { shouldDirty: true }); };
  const tick = (name: "custom.symbol" | "custom.drawings" | "showBlessing", label: string) => (
    <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="h-5 w-5 shrink-0 accent-maroon" {...register(name)} /> {label}</label>
  );
  const pick = (name: "custom.frame" | "custom.events", label: string, options: Record<string, string>) => (
    <label className="field"><span>{label}</span><select className="input" {...register(name)}><option value="">As designed</option>{Object.entries(options).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
  );
  return (
    <section aria-labelledby="customise" className="mb-10 grid gap-6 rounded border border-blush-deep bg-white p-4 sm:grid-cols-[13rem_1fr] sm:p-6">
      <div className="mx-auto w-40 sm:w-full">
        <CardThumb data={data} w={360} h={640} label="Your card as it looks now" className="w-full rounded" />
        <button type="button" className="btn mt-3 w-full" onClick={onPreview}><Eye size={18} aria-hidden="true" /> See the full page</button>
      </div>
      <div className="grid min-w-0 content-start gap-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><h2 id="customise" className="font-display text-2xl text-maroon">Make {t.name} yours</h2><p className="hint">Changes show on your page, cards and video.</p></div>
          <button type="button" className="btn px-3" onClick={reset}><RotateCcw size={18} aria-hidden="true" /> Reset</button>
        </div>
        {t.scene && (
          <fieldset><legend className="mb-2 font-semibold">Colours</legend>
            <div className="flex flex-wrap gap-2">
              {HUES.map((hue) => (
                <button key={hue} type="button" aria-pressed={c.hue === hue} aria-label={hue ? `Colour set ${hue / 45 + 1}` : "Original colours"} onClick={() => setValue("custom.hue", hue, { shouldDirty: true })} className={`flex h-11 w-16 overflow-hidden rounded border-2 ${c.hue === hue ? "border-maroon ring-2 ring-maroon" : "border-blush-deep"}`}>
                  {t.swatches.map((s, i) => <span key={i} className="flex-1" style={{ background: shift(s, hue) }} />)}
                </button>
              ))}
            </div>
          </fieldset>
        )}
        <fieldset><legend className="mb-2 font-semibold">Lettering for your names</legend>
          <div className="flex flex-wrap gap-2">
            {[["", { label: "As designed", display: "" }] as const, ...Object.entries(LETTERING)].map(([id, l]) => (
              <button key={id} type="button" aria-pressed={c.lettering === id} onClick={() => setValue("custom.lettering", id as Form["custom"]["lettering"], { shouldDirty: true })} className={`min-h-11 rounded border px-3 py-1 text-left ${c.lettering === id ? "border-maroon bg-maroon text-ivory" : "border-blush-deep hover:border-maroon"}`}>
                <span className="block text-xl leading-tight" style={{ fontFamily: l.display ? `"${l.display}"` : t.fonts.display }}>{names}</span><span className="text-sm opacity-80">{l.label}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {pick("custom.frame", "Photo frame", FRAMES)}
          {pick("custom.events", "Event layout", EVENTS)}
          <label className="field"><span>Between your names</span><select className="input" {...register("custom.join")}><option value="">As designed</option><option value="weds">weds</option><option value="&">&amp;</option><option value="and">and</option></select></label>
        </div>
        <div className="grid gap-x-5 sm:grid-cols-2">
          {HAS_SYMBOL.includes(t.id) && tick("custom.symbol", "Show the religious symbol")}
          {t.scene && tick("custom.drawings", "Small drawings through the page")}
          {t.scene && <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="h-5 w-5 shrink-0 accent-maroon" checked={!c.still} onChange={(e) => setValue("custom.still", !e.target.checked, { shouldDirty: true })} /> Moving artwork</label>}
          {tick("showBlessing", "Line above your names")}
        </div>
        {data.showBlessing && <Text name="blessing" label="Line above your names" optional maxLength={80} placeholder={blessingLine({ ...data, blessing: "" }) || "Write your own"} className="max-w-md" />}
      </div>
    </section>
  );
}
