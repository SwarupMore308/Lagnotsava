import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { supabaseSecret } from "./env";
import { store } from "./store";
import type { InvitationRow } from "./store/types";

export const newToken = () => randomBytes(24).toString("base64url");
export const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");

export function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}
export const fail = (message: string, status: number, extra?: object) => json({ error: message, ...extra }, status);

/** Wrap a handler so an unexpected failure becomes a readable message. */
export function handler<A extends unknown[]>(fn: (...a: A) => Promise<Response>) {
  return async (...a: A) => {
    try {
      return await fn(...a);
    } catch (e) {
      console.error(e);
      const setup = e instanceof Error && /not configured|is missing/.test(e.message);
      return fail(setup ? "The site's database is not set up yet." : "Something went wrong on our side. Try again in a moment.", 500);
    }
  };
}

export async function readJson(req: Request, maxBytes = 200_000): Promise<unknown> {
  const text = await req.text();
  if (text.length > maxBytes) return undefined;
  try {
    // Postgres cannot store the null character, in text or in JSON.
    return JSON.parse(text.replace(/\\u0000/g, ""));
  } catch {
    return undefined;
  }
}

/** Salted hash: enough to rate-limit by address without storing the address. */
export function ipHash(req: Request) {
  // Vercel sets the first header itself; visitors could write their own second one.
  const ip = req.headers.get("x-vercel-forwarded-for") || req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  return createHash("sha256").update(`${supabaseSecret() ?? "local"}:${ip}`).digest("hex").slice(0, 32);
}
export const anHourAgo = () => new Date(Date.now() - 3600e3).toISOString();

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Load an invitation if the request carries its secret edit key. */
export async function authorize(req: Request, id: string): Promise<InvitationRow | null> {
  const token = req.headers.get("x-edit-token");
  if (!token || !UUID.test(id)) return null;
  const row = await store().getInvitation(id);
  if (!row) return null;
  const a = Buffer.from(hashToken(token));
  const b = Buffer.from(row.edit_token_hash);
  return a.length === b.length && timingSafeEqual(a, b) ? row : null;
}
export const denied = () => fail("This edit link isn't valid. Open the private link you saved when you made the invitation.", 403);
