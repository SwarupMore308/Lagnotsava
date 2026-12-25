import { rsvpSchema } from "@/lib/schema";
import { anHourAgo, fail, handler, ipHash, json, readJson } from "@/lib/server";
import { store } from "@/lib/store";

export const POST = handler(async (req: Request, { params }: { params: Promise<{ slug: string }> }) => {
  const body = (await readJson(req, 5000)) as Record<string, unknown> | undefined;
  // Hidden field that only bots fill in. Pretend it worked.
  if (body?.website) return json({ ok: true }, 201);
  const parsed = rsvpSchema.safeParse(body);
  if (!parsed.success) return fail(parsed.error.issues[0].message, 400);
  const row = await store().getPublished((await params).slug);
  if (!row) return fail("This invitation is no longer available.", 404);
  // Generous limit: many guests can share one mobile-network address.
  const ip = ipHash(req);
  if ((await store().countRecentRsvps(row.id, ip, anHourAgo())) >= 40) {
    return fail("Too many replies from this connection. Try again in an hour.", 429);
  }
  await store().addRsvp(row.id, ip, parsed.data);
  return json({ ok: true }, 201);
});
