import type { InvitationData, TemplateId } from "./schema";
import { TEMPLATES } from "./templates";

/** What someone picked on the public pages, carried to the first step in this tab only. */
export type Start = { template: TemplateId; groom?: string; bride?: string; custom?: InvitationData["custom"] };
const KEY = "wm:start";
export const saveStart = (s: Start) => { try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage is off: they choose again */ } };

export function takeStart(): Start | null {
  try {
    const s = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Start | null;
    sessionStorage.removeItem(KEY);
    return s && s.template in TEMPLATES ? s : null;
  } catch { return null; }
}
