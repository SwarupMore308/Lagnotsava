import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Rsvp, Wish } from "../schema";
import type { InvitationRow, Store } from "./types";

const BUCKET = "invitation-photos";
const COLUMNS = "id,slug,edit_token_hash,draft,published,og_image,published_at,created_at,updated_at";

export function supabaseStore(url: string, secretKey: string): Store {
  // The secret key bypasses row-level security, so this client is server-only.
  const db = createClient(url, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const check = (error: { message: string } | null) => {
    if (error) throw new Error(`Supabase: ${error.message}`);
  };

  return {
    async createInvitation(r) {
      const { error } = await db.from("invitations").insert(r);
      check(error);
    },
    async getInvitation(id) {
      const { data, error } = await db.from("invitations").select(COLUMNS).eq("id", id).maybeSingle();
      check(error);
      return data as InvitationRow | null;
    },
    async getPublished(slug) {
      const { data, error } = await db
        .from("invitations").select(COLUMNS).eq("slug", slug).not("published", "is", null).maybeSingle();
      check(error);
      return data as InvitationRow | null;
    },
    async saveDraft(id, draft) {
      const { error } = await db.from("invitations").update({ draft }).eq("id", id);
      check(error);
    },
    async publish(id, slug, data, ogImage) {
      const { error } = await db
        .from("invitations")
        .update({ slug, draft: data, published: data, og_image: ogImage, published_at: new Date().toISOString() })
        .eq("id", id);
      if (error?.code === "23505") return false; // unique violation: slug taken
      check(error);
      return true;
    },
    async deleteInvitation(id) {
      const { error } = await db.from("invitations").delete().eq("id", id);
      check(error);
    },
    async countRecentInvitations(ipHash, sinceIso) {
      const { count, error } = await db
        .from("invitations").select("id", { count: "exact", head: true }).eq("ip_hash", ipHash).gte("created_at", sinceIso);
      check(error);
      return count ?? 0;
    },
    async addRsvp(invitation_id, ip_hash, r) {
      const { error } = await db.from("rsvps").insert({ invitation_id, ip_hash, ...r });
      check(error);
    },
    async listRsvps(id) {
      // Supabase returns at most 1000 rows per request, so page through.
      const all: Rsvp[] = [];
      for (let from = 0; ; from += 1000) {
        const { data, error } = await db
          .from("rsvps").select("id,name,phone,attending,guests,message,approved,created_at").eq("invitation_id", id)
          .order("created_at", { ascending: false }).order("id").range(from, from + 999);
        check(error);
        all.push(...((data ?? []) as Rsvp[]));
        if (!data || data.length < 1000) return all;
      }
    },
    async setApproved(id, rsvpId, approved) {
      const { error } = await db.from("rsvps").update({ approved }).eq("id", rsvpId).eq("invitation_id", id);
      check(error);
    },
    async listWishes(id) {
      const { data, error } = await db
        .from("rsvps").select("name,message").eq("invitation_id", id).eq("approved", true).neq("message", "")
        .order("created_at", { ascending: false }).limit(60);
      check(error);
      return (data ?? []) as Wish[];
    },
    async countRecentRsvps(id, ipHash, sinceIso) {
      const { count, error } = await db
        .from("rsvps").select("id", { count: "exact", head: true })
        .eq("invitation_id", id).eq("ip_hash", ipHash).gte("created_at", sinceIso);
      check(error);
      return count ?? 0;
    },
    async createUploadUrl(path) {
      const { data, error } = await db.storage.from(BUCKET).createSignedUploadUrl(path);
      check(error);
      return data!.signedUrl;
    },
    async listFiles(id) {
      const { data, error } = await db.storage.from(BUCKET).list(id, { limit: 1000 });
      check(error);
      return (data ?? []).map((f) => ({ path: `${id}/${f.name}`, createdAt: Date.parse(f.created_at ?? "") || 0 }));
    },
    async removeFiles(paths) {
      if (!paths.length) return;
      const { error } = await db.storage.from(BUCKET).remove(paths);
      check(error);
    },
  };
}
