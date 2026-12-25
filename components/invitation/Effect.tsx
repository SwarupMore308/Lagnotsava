"use client";

import { createEffect, type EffectId } from "@/lib/effects";
import { useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

/** One fixed canvas over the page. Stops when the tab is hidden or motion is unwanted. */
export function EffectLayer({ effect }: { effect: EffectId }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || effect === "none" || still) return;
    const ctx = el.getContext("2d")!;
    let draw = createEffect(effect, 1, 1);
    let frame = 0;
    let last = 0;
    const size = () => {
      const k = Math.min(2, window.devicePixelRatio || 1);
      el.width = window.innerWidth * k;
      el.height = window.innerHeight * k;
      draw = createEffect(effect, el.width, el.height);
    };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < 30) return; // about 30 a second is plenty for drifting petals
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, el.width, el.height);
      draw(ctx, dt);
    };
    // Phones resize the window as the address bar hides; only width changes matter.
    let width = window.innerWidth;
    const onResize = () => { if (window.innerWidth !== width) { width = window.innerWidth; size(); } };
    size();
    frame = requestAnimationFrame(loop);
    window.addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("resize", onResize); };
  }, [effect, still]);
  return effect === "none" || still ? null : <canvas ref={ref} className="effect" aria-hidden="true" />;
}
