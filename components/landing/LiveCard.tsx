"use client";

import { CardThumb } from "@/components/CardThumb";
import { sampleInvitation } from "@/lib/sample";
import type { InvitationData, TemplateId } from "@/lib/schema";
import { TEMPLATES } from "@/lib/templates";
import { useMemo } from "react";

type Props = { id: TemplateId; groom?: string; bride?: string; custom?: InvitationData["custom"]; className?: string };

/** A sample card drawn on the spot. Loaded only when a visitor changes something, to keep the public pages light. */
export default function LiveCard({ id, groom = "", bride = "", custom, className }: Props) {
  const data = useMemo(() => {
    const d = sampleInvitation(id);
    if (custom) d.custom = custom;
    if (!groom || !bride) return d;
    // Their names, so none of the made-up family should be standing next to them.
    const alone = <T extends object>(side: T) => ({ ...side, father: "", mother: "" });
    return { ...d, couple: { ...d.couple, groomName: groom, brideName: bride, hashtag: "" }, family: { groom: alone(d.family.groom), bride: alone(d.family.bride) } };
  }, [id, groom, bride, custom]);
  return <CardThumb data={data} withPhoto={false} w={540} h={960} label={`${TEMPLATES[id].name} card`} className={className} />;
}
