import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Rsvp } from "../schema";
import type { InvitationRow, Store } from "./types";

/**
 * Development-only store: a JSON file and a folder, so the whole app runs
 * before Supabase is set up. Not for hosting: Vercel's disk is not permanent.
 */
const ROOT = path.join(/* turbopackIgnore: true */ process.cwd(), ".data");
export const MEDIA_ROOT = path.join(ROOT, "media");
const DB = path.join(ROOT, "db.json");

type Db = {
  invitations: (InvitationRow & { ip_hash: string })[];
  rsvps: (Rsvp & { invitation_id: string; ip_hash: string })[];
};

async function read(): Promise<Db> {
  try {
    return JSON.parse(await readFile(DB, "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return { invitations: [], rsvps: [] };
    throw e;
  }
}

// One write at a time, across hot reloads.
const g = globalThis as unknown as { __wmLock?: Promise<unknown> };
function mutate<T>(fn: (db: Db) => T): Promise<T> {
  const run = (g.__wmLock ?? Promise.resolve()).catch(() => {}).then(async () => {
    const db = await read();
    const out = fn(db);
    await mkdir(ROOT, { recursive: true });
    await writeFile(DB + ".tmp", JSON.stringify(db));
    await rename(DB + ".tmp", DB);
    return out;
  });
  g.__wmLock = run;
  return run;
}

export function localStore(): Store {
  const now = () => new Date().toISOString();
  return {
    createInvitation: (r) =>
      mutate((db) => {
        db.invitations.push({ ...r, slug: null, published: null, og_image: null, published_at: null, created_at: now(), updated_at: now() });
      }),
    getInvitation: async (id) => (await read()).invitations.find((i) => i.id === id) ?? null,
    getPublished: async (slug) => (await read()).invitations.find((i) => i.slug === slug && i.published) ?? null,
    saveDraft: (id, draft) =>
      mutate((db) => {
        const row = db.invitations.find((i) => i.id === id);
        if (row) Object.assign(row, { draft, updated_at: now() });
      }),
    publish: (id, slug, data, og_image) =>
      mutate((db) => {
        if (db.invitations.some((i) => i.slug === slug && i.id !== id)) return false;
        const row = db.invitations.find((i) => i.id === id);
        if (row) Object.assign(row, { slug, draft: data, published: data, og_image, published_at: now(), updated_at: now() });
        return true;
      }),
    deleteInvitation: (id) =>
      mutate((db) => {
        db.invitations = db.invitations.filter((i) => i.id !== id);
        db.rsvps = db.rsvps.filter((r) => r.invitation_id !== id);
      }),
    countRecentInvitations: async (ip, since) =>
      (await read()).invitations.filter((i) => i.ip_hash === ip && i.created_at >= since).length,
    addRsvp: (invitation_id, ip_hash, r) =>
      mutate((db) => {
        db.rsvps.push({ ...r, id: randomUUID(), invitation_id, ip_hash, approved: false, created_at: now() });
      }),
    setApproved: (id, rsvpId, approved) =>
      mutate((db) => {
        const r = db.rsvps.find((x) => x.id === rsvpId && x.invitation_id === id);
        if (r) r.approved = approved;
      }),
    listWishes: async (id) =>
      (await read()).rsvps.filter((r) => r.invitation_id === id && r.approved && r.message).reverse().slice(0, 60).map(({ name, message }) => ({ name, message })),
    listRsvps: async (id) =>
      (await read()).rsvps
        .filter((r) => r.invitation_id === id)
        .sort((a, b) => b.created_at.localeCompare(a.created_at))
        .map(({ id, name, phone, attending, guests, message = "", approved = false, created_at }) => ({ id, name, phone, attending, guests, message, approved, created_at })),
    countRecentRsvps: async (id, ip, since) =>
      (await read()).rsvps.filter((r) => r.invitation_id === id && r.ip_hash === ip && r.created_at >= since).length,
    createUploadUrl: async (p) => `/api/media/${p}`,
    listFiles: async (id) => {
      const dir = path.join(MEDIA_ROOT, id);
      const names = await readdir(dir).catch(() => [] as string[]);
      return Promise.all(names.map(async (n) => ({ path: `${id}/${n}`, createdAt: (await stat(path.join(dir, n))).mtimeMs })));
    },
    removeFiles: async (paths) => {
      await Promise.all(paths.map((p) => rm(path.join(MEDIA_ROOT, p), { force: true })));
    },
  };
}
