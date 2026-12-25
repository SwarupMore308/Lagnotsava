"use client";

import { renderCard } from "@/lib/render/canvas";
import type { InvitationData } from "@/lib/schema";
import { useEffect, useRef, useState } from "react";

/** A small live card, drawn by the same code that makes the download. */
export function CardThumb({ data, className, w = 450, h = 800, label, withPhoto = true }: { data: InvitationData; className?: string; w?: number; h?: number; label: string; withPhoto?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const key = JSON.stringify(data);
  // Only draw what is on or near the screen: the design list holds dozens.
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "500px" });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!near) return;
    let live = true;
    // Draw off-screen first so a slow, older render can't overwrite a newer one.
    const buffer = document.createElement("canvas");
    renderCard(buffer, JSON.parse(key), w, h, withPhoto).then(() => {
      const el = ref.current;
      if (!live || !el) return;
      el.width = w;
      el.height = h;
      el.getContext("2d")!.drawImage(buffer, 0, 0);
    });
    return () => { live = false; };
  }, [near, key, w, h, withPhoto]);
  return <canvas ref={ref} width={w} height={h} className={className} role="img" aria-label={label} />;
}
