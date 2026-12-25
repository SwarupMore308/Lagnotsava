"use client";

import { Invitation } from "@/components/invitation/Invitation";
import type { InvitationData } from "@/lib/schema";
import { useEffect, useState } from "react";

/** Shown inside the wizard's preview frame. The parent page posts the data in. */
export default function PreviewPage() {
  const [data, setData] = useState<InvitationData | null>(null);
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin === window.location.origin && e.data?.type === "wm:data") setData(e.data.data);
    };
    window.addEventListener("message", onMessage);
    window.parent.postMessage({ type: "wm:ready" }, window.location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, []);
  return data ? <Invitation key={data.template} data={data} /> : <p className="p-8 text-center text-soft">Loading preview</p>;
}
