import { randomUUID } from "node:crypto";
import { thumbPath } from "@/lib/schema";
import { authorize, denied, fail, handler, json } from "@/lib/server";
import { store } from "@/lib/store";

const MAX_FILES = 250;

/** Hands out one-time upload URLs, so files go straight to storage. */
export const POST = handler(async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
  const row = await authorize(req, (await params).id);
  if (!row) return denied();
  if ((await store().listFiles(row.id)).length >= MAX_FILES) {
    return fail("This invitation has reached its photo limit.", 409);
  }
  const kind = new URL(req.url).searchParams.get("kind");
  const ext = kind === "mp3" || kind === "m4a" ? kind : "jpg";
  const path = `${row.id}/${randomUUID()}.${ext}`;
  const [url, thumbUrl] = await Promise.all([
    store().createUploadUrl(path),
    kind === "photo" ? store().createUploadUrl(thumbPath(path)) : undefined,
  ]);
  return json({ path, url, thumbUrl });
});
