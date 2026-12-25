import { z } from "zod";
import { authorize, denied, fail, handler, json, readJson } from "@/lib/server";
import { store } from "@/lib/store";

export const GET = handler(async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const row = await authorize(req, (await params).id);
  if (!row) return denied();
  return json({ rsvps: await store().listRsvps(row.id) });
});

/** Show or hide one guest message on the invitation. */
export const PATCH = handler(async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const row = await authorize(req, (await params).id);
  if (!row) return denied();
  const p = z.object({ rsvpId: z.uuid(), approved: z.boolean() }).safeParse(await readJson(req, 500));
  if (!p.success) return fail("That message could not be updated.", 400);
  await store().setApproved(row.id, p.data.rsvpId, p.data.approved);
  return json({ ok: true });
});
