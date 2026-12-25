import { draftSchema, filePaths, upgrade } from "@/lib/schema";
import { authorize, denied, fail, handler, json, readJson } from "@/lib/server";
import { store } from "@/lib/store";

type Ctx = { params: Promise<{ id: string }> };

export const GET = handler(async (req: Request, { params }: Ctx) => {
  const row = await authorize(req, (await params).id);
  if (!row) return denied();
  return json({ id: row.id, slug: row.slug, draft: upgrade(row.draft), published: row.published && upgrade(row.published), publishedAt: row.published_at });
});

export const PATCH = handler(async (req: Request, { params }: Ctx) => {
  const row = await authorize(req, (await params).id);
  if (!row) return denied();
  const parsed = draftSchema.safeParse(await readJson(req));
  if (!parsed.success) return fail("Some details could not be saved.", 400);
  if (filePaths(parsed.data).some((p) => !p.startsWith(`${row.id}/`))) return fail("Unknown photo.", 400);
  await store().saveDraft(row.id, parsed.data);
  return json({ ok: true });
});

export const DELETE = handler(async (req: Request, { params }: Ctx) => {
  const row = await authorize(req, (await params).id);
  if (!row) return denied();
  // Photos first: if that fails the owner can still retry the delete.
  await store().removeFiles((await store().listFiles(row.id)).map((f) => f.path));
  await store().deleteInvitation(row.id);
  return json({ ok: true });
});
