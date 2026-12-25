import type { InvitationData, Rsvp, RsvpInput, Wish } from "../schema";

export type InvitationRow = {
  id: string;
  slug: string | null;
  edit_token_hash: string;
  draft: InvitationData;
  published: InvitationData | null;
  og_image: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export interface Store {
  createInvitation(r: { id: string; edit_token_hash: string; ip_hash: string; draft: InvitationData }): Promise<void>;
  getInvitation(id: string): Promise<InvitationRow | null>;
  getPublished(slug: string): Promise<InvitationRow | null>;
  saveDraft(id: string, draft: InvitationData): Promise<void>;
  /** Returns false if the slug is already taken by another invitation. */
  publish(id: string, slug: string, data: InvitationData, ogImage: string | null): Promise<boolean>;
  deleteInvitation(id: string): Promise<void>;
  countRecentInvitations(ipHash: string, sinceIso: string): Promise<number>;

  addRsvp(invitationId: string, ipHash: string, r: RsvpInput): Promise<void>;
  listRsvps(invitationId: string): Promise<Rsvp[]>;
  /** Shows or hides one guest message on the public page. */
  setApproved(invitationId: string, rsvpId: string, approved: boolean): Promise<void>;
  listWishes(invitationId: string): Promise<Wish[]>;
  countRecentRsvps(invitationId: string, ipHash: string, sinceIso: string): Promise<number>;

  /** A URL the browser can PUT one JPEG to. */
  createUploadUrl(path: string): Promise<string>;
  listFiles(id: string): Promise<{ path: string; createdAt: number }[]>;
  removeFiles(paths: string[]): Promise<void>;
}
