import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fail, handler, json } from "@/lib/server";
import { store, usingLocalStore } from "@/lib/store";
import { MEDIA_ROOT } from "@/lib/store/local";

// Local development only. With Supabase configured these routes answer 404.
type Ctx = { params: Promise<{ path: string[] }> };
const SAFE = /^[a-z0-9-]+\/[a-z0-9-]+\.(jpg|mp3|m4a)$/i;

async function resolve(ctx: Ctx) {
  const rel = (await ctx.params).path.join("/");
  if (!usingLocalStore() || !SAFE.test(rel)) return null;
  store(); // refuses to run in production without configuration
  return path.join(MEDIA_ROOT, rel);
}

const TYPES = { jpg: "image/jpeg", mp3: "audio/mpeg", m4a: "audio/mp4" } as Record<string, string>;
const typeOf = (file: string) => TYPES[file.split(".").pop()!.toLowerCase()];

export const GET = handler(async (_req: Request, ctx: Ctx) => {
  const file = await resolve(ctx);
  const bytes = file && (await readFile(/* turbopackIgnore: true */ file).catch(() => null));
  if (!file || !bytes) return fail("Not found", 404);
  return new Response(new Uint8Array(bytes), { headers: { "Content-Type": typeOf(file), "Cache-Control": "public, max-age=31536000, immutable" } });
});

export const PUT = handler(async (req: Request, ctx: Ctx) => {
  const file = await resolve(ctx);
  if (!file) return fail("Not found", 404);
  const bytes = Buffer.from(await req.arrayBuffer());
  const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8;
  if (bytes.length > 8_388_608 || (file.toLowerCase().endsWith(".jpg") && !jpeg)) return fail("Not a valid file", 400);
  await mkdir(/* turbopackIgnore: true */ path.dirname(file), { recursive: true });
  await writeFile(/* turbopackIgnore: true */ file, bytes, { flag: "wx" });
  return json({ ok: true });
});
