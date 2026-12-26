"use client";

import { CardThumb } from "@/components/CardThumb";
import { emptyEvent, emptyInvitation, plainCustom, MAX_EVENTS, MAX_MEMBERS, RELATIONS, type TemplateId } from "@/lib/schema";
import { TEMPLATE_LIST, TEMPLATES, type Tag } from "@/lib/templates";
import { ArrowDown, ArrowUp, Check, Monitor, Plus, Smartphone, Trash2 } from "lucide-react";
import { useState } from "react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { TagFilter } from "../TagFilter";
import { useWizard, type Form } from "./context";
import { Customise } from "./Customise";
import { Area, PhotoField, Text } from "./fields";
import { PreviewFrame, usePreviewDialog } from "./Preview";

const two = "grid gap-5 sm:grid-cols-2";

export function CoupleStep() {
  return (
    <div className="grid gap-10">
      <div className="grid gap-10 md:grid-cols-2">
        {(["groom", "bride"] as const).map((p) => (
          <fieldset key={p} className="grid content-start gap-5">
            <legend className="mb-4 font-display text-2xl text-maroon">{p === "groom" ? "Groom" : "Bride"}</legend>
            <Text name={`couple.${p}Name`} label="Full name" maxLength={80} autoComplete="off" />
            <Text name={`couple.${p}Nick`} label="Nickname" optional maxLength={40} hint="Used in the big title instead of the first name." />
            <PhotoField name={`couple.${p}Photo`} label={`${p === "groom" ? "Groom" : "Bride"}'s photo`} />
          </fieldset>
        ))}
      </div>
      <Area name="couple.intro" label="A few words about you two" optional maxLength={600} hint="How you met, or anything your guests would smile at." />
      <Text name="couple.hashtag" label="Wedding hashtag" optional maxLength={60} placeholder="#RahulWedsPriya" className="max-w-sm" />
    </div>
  );
}

export function FamilyStep() {
  return (
    <div className="grid gap-12 md:grid-cols-2">
      <Side side="groom" />
      <Side side="bride" />
    </div>
  );
}
function Side({ side }: { side: "groom" | "bride" }) {
  const { control, register } = useFormContext<Form>();
  const { fields, append, remove } = useFieldArray({ control, name: `family.${side}.members` });
  const who = side === "groom" ? "Groom" : "Bride";
  return (
    <fieldset className="grid content-start gap-5">
      <legend className="mb-4 font-display text-2xl text-maroon">{who}&apos;s family</legend>
      <Text name={`family.${side}.father`} label="Father's name" maxLength={80} placeholder="Shri Vikram Rathore" />
      <Text name={`family.${side}.mother`} label="Mother's name" maxLength={80} placeholder="Smt. Sunita Rathore" hint="Leave a name blank if you'd rather not include it." />
      <PhotoField name={`family.${side}.photo`} label={`${who}'s family photo`} />
      <div>
        <p className="font-semibold">Grandparents, siblings and others <span className="hint font-normal">(optional)</span></p>
        <ul className="mt-2 grid gap-3">
          {fields.map((f, i) => (
            <li key={f.id} className="grid grid-cols-[8.5rem_1fr_auto] items-start gap-2">
              <select className="input" aria-label={`Relation ${i + 1}`} {...register(`family.${side}.members.${i}.relation`)}>{RELATIONS.map((r) => <option key={r}>{r}</option>)}</select>
              <div className="[&_.field>span:first-child]:sr-only"><Text name={`family.${side}.members.${i}.name`} label={`Name ${i + 1}`} placeholder="Name" maxLength={80} /></div>
              <button type="button" className="icon-btn mt-1.5" onClick={() => remove(i)} aria-label={`Remove family member ${i + 1}`}><Trash2 size={18} /></button>
            </li>
          ))}
        </ul>
        <button type="button" className="btn mt-3" disabled={fields.length >= MAX_MEMBERS} onClick={() => append({ relation: fields.at(-1)?.relation ?? "Grandfather", name: "" })}><Plus size={18} aria-hidden="true" /> Add family member</button>
      </div>
    </fieldset>
  );
}

const EVENT_IDEAS = ["Engagement", "Haldi", "Mehendi", "Sangeet", "Wedding ceremony", "Reception"];

export function EventsStep() {
  const { control, getValues, setValue } = useFormContext<Form>();
  const { fields, append, remove, move } = useFieldArray({ control, name: "events", keyName: "key" });
  const live = useWatch({ control, name: "events" }) ?? [];
  const unused = EVENT_IDEAS.filter((n) => !live.some((e) => e?.name === n));
  const sameVenue = (i: number) => {
    const p = getValues(`events.${i - 1}`);
    for (const k of ["venue", "address", "mapsUrl"] as const) setValue(`events.${i}.${k}`, p[k], { shouldDirty: true, shouldValidate: true });
  };
  return (
    <div className="grid gap-8">
      <div>
        <p className="font-semibold">Add an event</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {[...unused, "Something else"].map((n) => (
            <button key={n} type="button" className="btn" disabled={fields.length >= MAX_EVENTS} onClick={() => append(emptyEvent(n === "Something else" ? "" : n))}><Plus size={16} aria-hidden="true" /> {n}</button>
          ))}
        </div>
      </div>
      {fields.length === 0 && <p className="hint">Nothing added yet. If there is only the wedding itself, you can skip to the next step.</p>}
      <ol className="grid gap-8">
        {fields.map((f, i) => {
          const name = live[i]?.name || `Event ${i + 1}`;
          return (
            <li key={f.key} className="rounded border border-blush-deep bg-white p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h3 className="font-display text-2xl text-maroon">{name}</h3>
                <div className="flex shrink-0">
                  <button type="button" className="icon-btn" disabled={i === 0} onClick={() => move(i, i - 1)} aria-label={`Move ${name} up`}><ArrowUp size={18} /></button>
                  <button type="button" className="icon-btn" disabled={i === fields.length - 1} onClick={() => move(i, i + 1)} aria-label={`Move ${name} down`}><ArrowDown size={18} /></button>
                  <button type="button" className="icon-btn" onClick={() => remove(i)} aria-label={`Delete ${name}`}><Trash2 size={18} /></button>
                </div>
              </div>
              <div className="grid gap-5">
                <div className={two}>
                  <Text name={`events.${i}.name`} label="Event name" maxLength={80} />
                  <Text name={`events.${i}.date`} label="Date" type="date" max="2100-12-31" />
                  <Text name={`events.${i}.startTime`} label="Starts at" type="time" />
                  <Text name={`events.${i}.endTime`} label="Ends at" type="time" optional />
                </div>
                {i > 0 && <button type="button" className="btn justify-self-start" onClick={() => sameVenue(i)}>Same venue as {live[i - 1]?.name || `event ${i}`}</button>}
                <div className={two}>
                  <Text name={`events.${i}.venue`} label="Venue name" maxLength={120} />
                  <Text name={`events.${i}.mapsUrl`} label="Google Maps link" type="url" optional placeholder="https://maps.app.goo.gl/..." />
                </div>
                <Text name={`events.${i}.address`} label="Full address" optional maxLength={300} />
                <Area name={`events.${i}.description`} label="Note for guests" optional maxLength={400} rows={2} />
                <PhotoField name={`events.${i}.photo`} label={`Photo for ${name}`} />
              </div>
            </li>
          );
        })}
      </ol>
      {fields.length > 1 && <p className="hint">Guests always see events in date and time order. Your own order decides between events that start together.</p>}
    </div>
  );
}

export function DetailsStep() {
  const { control, setValue } = useFormContext<Form>();
  const events = useWatch({ control, name: "events" }) ?? [];
  const main = events.find((e) => /wedding|ceremony|shaadi|vivah|lagna/i.test(e?.name ?? "") && e.date && e.venue);
  const fill = () => {
    if (!main) return;
    const set = (k: "date" | "time" | "venue" | "address" | "mapsUrl", v: string) => v && setValue(`details.${k}`, v, { shouldDirty: true, shouldValidate: true });
    set("date", main.date); set("time", main.startTime); set("venue", main.venue); set("address", main.address); set("mapsUrl", main.mapsUrl);
  };
  return (
    <div className="grid gap-6">
      {main && <button type="button" className="btn justify-self-start" onClick={fill}>Copy from {main.name}</button>}
      <div className={two}>
        <Text name="details.date" label="Wedding date" type="date" max="2100-12-31" hint="The countdown runs to this moment." />
        <Text name="details.time" label="Wedding time" type="time" />
        <Text name="details.venue" label="Venue" maxLength={120} />
        <Text name="details.address" label="Full address" maxLength={300} />
        <Text name="details.city" label="City" maxLength={80} />
        <Text name="details.state" label="State" optional maxLength={80} />
        <Text name="details.country" label="Country" optional maxLength={80} />
        <Text name="details.mapsUrl" label="Google Maps link" type="url" optional placeholder="https://maps.app.goo.gl/..." hint="Without it, directions search for the address." />
      </div>
      <Area name="details.message" label="Invitation message" optional maxLength={800} hint="Leave blank and we'll use a warm, traditional line with your names." />
      <div className={two}>
        <Text name="details.rsvpPhone" label="RSVP phone number" type="tel" optional maxLength={20} placeholder="+91 98765 43210" hint="Anyone with the invitation link can see this." />
        <Text name="details.dressCode" label="Dress code" optional maxLength={120} />
        <Text name="details.liveUrl" label="Live stream link" type="url" optional placeholder="https://youtube.com/live/..." hint="For family who can't travel." />
      </div>
      <Text name="details.rsvpMessage" label="RSVP message" optional maxLength={300} placeholder="Please reply by 10 January" />
      <TimeZone />
    </div>
  );
}
function TimeZone() {
  const { register, getValues } = useFormContext<Form>();
  const zones = ["Asia/Kolkata", "Asia/Dubai", "Asia/Singapore", "Asia/Kathmandu", "Europe/London", "America/New_York", "America/Chicago", "America/Los_Angeles", "America/Toronto", "Australia/Sydney"];
  const own = getValues("details.timezone");
  const list = zones.includes(own) ? zones : [own, ...zones];
  return (
    <label className="field max-w-sm"><span>Time zone of the wedding</span>
      <select className="input" {...register("details.timezone")}>{list.map((z) => <option key={z} value={z}>{z === "Asia/Kolkata" ? "India (IST)" : z.split("/").pop()!.replace(/_/g, " ")}</option>)}</select>
    </label>
  );
}

export function DesignStep() {
  const { control, setValue } = useFormContext<Form>();
  const data = useWatch({ control }) as Form;
  const { dialog, show } = usePreviewDialog();
  /** Brings the design's own scene, effect and tune along, unless the couple already changed them. */
  const withStarts = (id: TemplateId): Form => {
    const was = TEMPLATES[data.template].starts;
    const now = TEMPLATES[id].starts;
    const fresh = { ...emptyInvitation() };
    const keep = <T,>(v: T, ...untouched: T[]) => !untouched.includes(v);
    return {
      ...data,
      template: id,
      // Another design starts as it was drawn; re-choosing the same one keeps the changes.
      custom: id === data.template ? data.custom : plainCustom(),
      opening: keep(data.opening, was.opening, fresh.opening) ? data.opening : now.opening,
      effect: keep(data.effect, was.effect, fresh.effect) ? data.effect : now.effect,
      music: { ...data.music, tune: keep(data.music.tune, was.tune, fresh.music.tune) ? data.music.tune : now.tune },
    };
  };
  const plain = plainCustom();
  const [tag, setTag] = useState<Tag | "all">("all");
  const list = TEMPLATE_LIST.filter((t) => tag === "all" || t.tags.includes(tag));
  const choose = (id: TemplateId) => {
    const next = withStarts(id);
    for (const k of ["template", "custom", "opening", "effect", "music"] as const) setValue(k, next[k], { shouldDirty: true });
  };
  return (
    <>
      <p className="mb-4"><a href="#designs" className="link inline-flex min-h-11 items-center underline">Browse all {TEMPLATE_LIST.length} designs</a></p>
      <Customise onPreview={() => show(data)} />
      <h2 id="designs" className="mb-4 scroll-mt-32 font-display text-2xl text-maroon">All designs</h2>
      <TagFilter value={tag} onChange={setTag} />
      <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
        {list.map((t) => {
          const chosen = data.template === t.id;
          return (
            <li key={t.id} className="flex flex-col">
              <button type="button" onClick={() => show(withStarts(t.id))} aria-label={`Preview ${t.name}`} className={`block overflow-hidden rounded border-2 bg-white p-1 ${chosen ? "border-maroon ring-2 ring-maroon" : "border-blush-deep hover:border-maroon"}`}>
                <CardThumb data={{ ...data, template: t.id, custom: chosen ? data.custom : plain }} w={360} h={640} label={`${t.name} card with your names`} className="w-full" />
              </button>
              <h3 className="mt-2.5 font-display text-lg leading-tight text-maroon">{t.name}</h3>
              <p className="hint leading-snug">{t.palette}</p>
              <div className="mt-2 flex flex-wrap gap-2 pt-0.5">
                <button type="button" className={`btn px-3 ${chosen ? "btn-main" : ""}`} aria-pressed={chosen} onClick={() => choose(t.id)}>{chosen ? <><Check size={18} aria-hidden="true" /> Selected</> : "Select"}<span className="sr-only"> {t.name}</span></button>
                {chosen && <button type="button" className="btn px-3" onClick={() => document.getElementById("customise")?.scrollIntoView({ block: "center" })}>Customise</button>}
                <button type="button" className="btn px-3" onClick={() => show(withStarts(t.id))}>Preview<span className="sr-only"> {t.name}</span></button>
              </div>
            </li>
          );
        })}
      </ul>
      {dialog}
    </>
  );
}

export function PreviewStep() {
  const { control } = useFormContext<Form>();
  const data = useWatch({ control }) as Form;
  const { goTo } = useWizard();
  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Preview size" className="flex gap-2">
          <button type="button" className={`btn ${device === "mobile" ? "btn-main" : ""}`} aria-pressed={device === "mobile"} onClick={() => setDevice("mobile")}><Smartphone size={18} aria-hidden="true" /> Mobile</button>
          <button type="button" className={`btn ${device === "desktop" ? "btn-main" : ""}`} aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")}><Monitor size={18} aria-hidden="true" /> Desktop</button>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn" onClick={() => goTo(0)}>Edit details</button>
          <button type="button" className="btn" onClick={() => goTo(4)}>Change photos</button>
          <button type="button" className="btn" onClick={() => goTo(5)}>Change design</button>
          <button type="button" className="btn" onClick={() => goTo(6)}>Change music</button>
        </div>
      </div>
      <PreviewFrame data={data} device={device} />
    </div>
  );
}
