import { randomUUID } from "node:crypto";
import { draftSchema, filePaths } from "@/lib/schema";
import { anHourAgo, fail, handler, hashToken, ipHash, json, newToken, readJson } from "@/lib/server";
import { store } from "@/lib/store";

/** Create a draft. The edit key is returned once; only its hash is stored. */
export const POST = handler(async (req: Request) => {
  const parsed = draftSchema.safeParse(await readJson(req));
  if (!parsed.success || filePaths(parsed.data).length) return fail("Some details could not be read.", 400);
  const ip = ipHash(req);
  if ((await store().countRecentInvitations(ip, anHourAgo())) >= 20) {
    return fail("Too many new invitations from this connection. Try again in an hour.", 429);
  }
  const id = randomUUID();
  const token = newToken();
  await store().createInvitation({ id, edit_token_hash: hashToken(token), ip_hash: ip, draft: parsed.data });
  return json({ id, token }, 201);
});
