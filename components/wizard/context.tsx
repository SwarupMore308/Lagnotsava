"use client";

import type { Session } from "@/lib/client";
import type { InvitationData } from "@/lib/schema";
import { createContext, useContext } from "react";

export const WizardContext = createContext<{
  /** Creates the server-side draft on first use, then returns it. */
  ensureSession: () => Promise<Session>;
  /** Tracks running uploads so nobody generates a half-uploaded invitation. */
  trackUpload: (delta: 1 | -1) => void;
  goTo: (step: number) => void;
}>(null!);
export const useWizard = () => useContext(WizardContext);
export type Form = InvitationData;
