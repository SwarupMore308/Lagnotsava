import { emptyInvitation, plainCustom, type InvitationData, type TemplateId } from "./schema";
import type { Start } from "./start-note";
import { TEMPLATES } from "./templates";

/** Brings a design's own opening, effect and tune along, unless the couple already changed them. */
export function withDesign(d: InvitationData, id: TemplateId): InvitationData {
  const was = TEMPLATES[d.template].starts;
  const now = TEMPLATES[id].starts;
  const fresh = emptyInvitation();
  const keep = <T,>(v: T, ...untouched: T[]) => !untouched.includes(v);
  return {
    ...d,
    template: id,
    // Another design starts as it was drawn; re-choosing the same one keeps the changes.
    custom: id === d.template ? d.custom : plainCustom(),
    opening: keep(d.opening, was.opening, fresh.opening) ? d.opening : now.opening,
    effect: keep(d.effect, was.effect, fresh.effect) ? d.effect : now.effect,
    music: { ...d.music, tune: keep(d.music.tune, was.tune, fresh.music.tune) ? d.music.tune : now.tune },
  };
}

export function applyStart(d: InvitationData, s: Start): InvitationData {
  const next = withDesign(d, s.template);
  return {
    ...next,
    custom: s.custom ?? next.custom,
    couple: { ...next.couple, groomName: next.couple.groomName || (s.groom ?? "").slice(0, 80), brideName: next.couple.brideName || (s.bride ?? "").slice(0, 80) },
  };
}
