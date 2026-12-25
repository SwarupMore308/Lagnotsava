"use client";

import type { InvitationData } from "@/lib/schema";
import { X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

const SIZES = { mobile: { w: 390, h: 780 }, desktop: { w: 1280, h: 800 } };

/** The real invitation in a real frame, so screen-size rules apply for real. */
export function PreviewFrame({ data, device }: { data: InvitationData; device: keyof typeof SIZES }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const latest = useRef(data);
  const [scale, setScale] = useState(1);
  const size = SIZES[device];

  useEffect(() => {
    const send = () => frame.current?.contentWindow?.postMessage({ type: "wm:data", data: latest.current }, window.location.origin);
    latest.current = data;
    send();
    const onReady = (e: MessageEvent) => {
      if (e.source === frame.current?.contentWindow && e.data?.type === "wm:ready") send();
    };
    window.addEventListener("message", onReady);
    return () => window.removeEventListener("message", onReady);
  }, [data]);

  useEffect(() => {
    const el = holder.current!;
    const ro = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / size.w)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [size.w]);

  return (
    <div ref={holder} className="w-full min-w-0 overflow-hidden">
      <div className="mx-auto overflow-hidden rounded border border-blush-deep" style={{ width: size.w * scale, height: size.h * scale }}>
        <iframe ref={frame} src="/preview" title={`Invitation preview, ${device}`} style={{ width: size.w, height: size.h, transform: `scale(${scale})`, transformOrigin: "0 0", border: 0 }} />
      </div>
    </div>
  );
}

/** A phone-sized preview in a dialog. */
export function usePreviewDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const [data, setData] = useState<InvitationData | null>(null);
  const show = useCallback((d: InvitationData) => { setData(d); ref.current?.showModal(); }, []);
  const dialog = (
    <dialog ref={ref} aria-label="Design preview" onClose={() => setData(null)} onClick={(e) => e.target === e.currentTarget && ref.current?.close()} className="w-[min(26rem,96vw)] rounded bg-ivory p-3 backdrop:bg-black/60">
      <div className="mb-2 flex justify-end"><button type="button" className="icon-btn" onClick={() => ref.current?.close()} aria-label="Close preview"><X /></button></div>
      {data && <PreviewFrame data={data} device="mobile" />}
    </dialog>
  );
  return { dialog, show };
}
