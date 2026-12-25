"use client";

import type { Words } from "@/lib/i18n";
import { rsvpSchema } from "@/lib/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { z } from "zod";

export function RsvpForm({ slug, names, words: L, guest }: { slug?: string; names: string; words: Words; guest: string }) {
  const [sent, setSent] = useState<"yes" | "no" | "maybe" | null>(null);
  const [error, setError] = useState("");
  const { register, handleSubmit, control, reset, setValue, formState: { errors, isSubmitting } } = useForm<z.input<typeof rsvpSchema>, unknown, z.output<typeof rsvpSchema>>({
    resolver: zodResolver(rsvpSchema),
    defaultValues: { name: guest, phone: "", message: "", guests: 1 },
  });
  const attending = useWatch({ control, name: "attending" });

  const submit = handleSubmit(async (values, e) => {
    setError("");
    if (!slug) return setSent(values.attending); // preview: nothing is stored
    const website = (e?.target as HTMLFormElement).website?.value ?? "";
    try {
      const res = await fetch(`/api/invite/${slug}/rsvp`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...values, website }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      setSent(values.attending);
    } catch (err) {
      setError(err instanceof Error && !(err instanceof TypeError) ? err.message : "Your reply didn't go through. Check your connection and send it again.");
    }
  });

  if (sent) {
    return (
      <div className="rsvp-done" role="status">
        <p className="rsvp-done-title">{sent === "no" ? L.missed : sent === "maybe" ? L.noted : L.seeYou}</p>
        <p>{slug ? L.replied(names) : "This is a preview, so the reply was not saved."}</p>
        <button type="button" className="inv-link" onClick={() => { reset(); setSent(null); }}>{L.again}</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rsvp" noValidate>
      <label>{L.name}
        <input {...register("name")} autoComplete="name" maxLength={80} aria-invalid={!!errors.name} />
        {errors.name && <em role="alert">{errors.name.message}</em>}
      </label>
      <label>{L.phone}
        <input {...register("phone")} type="tel" autoComplete="tel" maxLength={20} aria-invalid={!!errors.phone} />
        {errors.phone && <em role="alert">{errors.phone.message}</em>}
      </label>
      <fieldset>
        <legend>{L.will}</legend>
        <div className="rsvp-choices">
          {([["yes", L.yes], ["no", L.no], ["maybe", L.maybe]] as const).map(([v, label]) => (
            <label key={v}><input type="radio" value={v} {...register("attending", {
              // The guest count is hidden for "no", so it must never hold a hidden error.
              onChange: (e) => { if (e.target.value === "no") setValue("guests", 1, { shouldValidate: true }); },
            })} /><span>{label}</span></label>
          ))}
        </div>
        {errors.attending && <em role="alert">{errors.attending.message}</em>}
      </fieldset>
      {attending !== "no" && (
        <label>{L.guests}
          <input type="number" min={1} max={20} inputMode="numeric" {...register("guests", { valueAsNumber: true })} aria-invalid={!!errors.guests} />
          {errors.guests && <em role="alert">{errors.guests.message}</em>}
        </label>
      )}
      <label>{L.wish}
        <textarea rows={3} maxLength={300} {...register("message")} aria-invalid={!!errors.message} />
        {errors.message && <em role="alert">{errors.message.message}</em>}
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="rsvp-trap" />
      {error && <p className="rsvp-error" role="alert">{error}</p>}
      <button type="submit" className="inv-button" disabled={isSubmitting}>{isSubmitting ? L.sending : L.send}</button>
    </form>
  );
}
