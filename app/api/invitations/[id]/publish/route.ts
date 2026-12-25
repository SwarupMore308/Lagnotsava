import { randomBytes } from "node:crypto";
import { brideShort, groomShort, slugify } from "@/lib/format";
import { filePaths, photoSchema, publishSchema } from "@/lib/schema";
import { authorize, denied, fail, handler, json, readJson } from "@/lib/server";
import { store } from "@/lib/store";

export const POST = handler(async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const row = await authorize(req, (await params).id);
  if (!row) return denied();
  const body = (await readJson(req)) as { data?: unknown; ogImage?: unknown } | undefined;
  const parsed = publishSchema.safeParse(body?.data);
  if (!parsed.success) {
    return fail("Some required details are missing.", 400, {
      issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
    });
  }
  const data = parsed.data;
  const mine = (p: string) => p.startsWith(`${row.id}/`);
  if (!filePaths(data).every(mine)) return fail("Unknown photo.", 400);
  const ogPath = photoSchema.shape.path.safeParse(body?.ogImage);
  const og = ogPath.success && mine(ogPath.data) ? ogPath.data : null;

  // A published link never changes, so messages already sent keep working.
  let slug = row.slug;
  if (slug) {
    await store().publish(row.id, slug, data, og);
  } else {
    // Names in Devanagari and other scripts leave nothing to slugify.
    const g = slugify(groomShort(data));
    const b = slugify(brideShort(data));
    const base = g && b ? `${g}-weds-${b}` : `wedding-${data.details.date}`;
    for (let n = 0; n < 6 && !slug; n++) {
      const suffix = n === 1 ? data.details.date.slice(0, 4) : randomBytes(2 + n).toString("hex");
      const candidate = n === 0 && g && b ? base : `${base}-${suffix}`;
      if (await store().publish(row.id, candidate, data, og)) slug = candidate;
    }
    if (!slug) return fail("Couldn't reserve a web address. Try again.", 500);
  }

  // Remove photos no longer used. Skip recent ones: another tab may be mid-edit.
  const keep = new Set([...filePaths(data), ...(og ? [og] : [])]);
  try {
    const old = (await store().listFiles(row.id)).filter((f) => !keep.has(f.path) && f.createdAt < Date.now() - 3600e3);
    await store().removeFiles(old.map((f) => f.path));
  } catch (e) {
    console.error("Photo cleanup failed", e);
  }
  return json({ slug });
});
