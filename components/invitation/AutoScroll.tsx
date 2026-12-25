"use client";

import type { AutoScrollId } from "@/lib/schema";
import { useReducedMotion } from "framer-motion";
import { ArrowDownToLine, Pause } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

/** Pixels a second on a phone; taller screens go a little faster. */
const SPEED = { slow: 38, normal: 62, fast: 100, off: 0 } as const;

/**
 * Glides down the page once the invitation is open. A touch, wheel or key from
 * the guest always wins: scrolling stops at once and only the button restarts it.
 */
export function AutoScroll({ speed, ready, labels }: { speed: AutoScrollId; ready: boolean; labels: { play: string; pause: string } }) {
  const [on, setOn] = useState(false);
  const still = useReducedMotion();
  const begun = useRef(false);
  const button = useRef<HTMLButtonElement>(null);
  const stop = useCallback(() => setOn(false), []);

  // Give the opening scene and the names a moment before moving.
  useEffect(() => {
    if (!ready || still || begun.current || speed === "off") return;
    const id = setTimeout(() => { begun.current = true; setOn(true); }, 4500);
    // A guest who starts exploring before then has already chosen their own pace.
    const cancel = (e: Event) => { if (!button.current?.contains(e.target as Node)) { begun.current = true; clearTimeout(id); } };
    const early = setTimeout(() => ["wheel", "touchmove", "keydown"].forEach((k) => window.addEventListener(k, cancel, { passive: true })), 1500);
    return () => { clearTimeout(id); clearTimeout(early); ["wheel", "touchmove", "keydown"].forEach((k) => window.removeEventListener(k, cancel)); };
  }, [ready, still, speed]);

  useEffect(() => {
    if (!on) return;
    const rate = SPEED[speed] * Math.max(1, window.innerHeight / 900);
    let frame = 0;
    let last = performance.now();
    let at = window.scrollY;
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // Moved by something else, such as a link or the photo viewer: carry on from there.
      if (Math.abs(window.scrollY - at) > 4) at = window.scrollY;
      at += rate * dt;
      const end = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: at, behavior: "instant" });
      if (at >= end - 1) return setOn(false);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    const halt = (e: Event) => { if (!button.current?.contains(e.target as Node)) stop(); };
    const kinds = ["wheel", "touchstart", "pointerdown", "keydown", "focusin"];
    kinds.forEach((k) => window.addEventListener(k, halt, { passive: true }));
    return () => { cancelAnimationFrame(frame); kinds.forEach((k) => window.removeEventListener(k, halt)); };
  }, [on, speed, stop]);

  if (speed === "off" || !ready) return null;
  return (
    <button ref={button} type="button" className="autoscroll" aria-pressed={on} aria-label={on ? labels.pause : labels.play} title={on ? labels.pause : labels.play}
      onClick={() => {
        begun.current = true;
        // From the very end, start the walk again.
        if (!on && window.scrollY >= document.documentElement.scrollHeight - window.innerHeight - 4) window.scrollTo({ top: 0, behavior: "instant" });
        setOn((v) => !v);
      }}>
      {on ? <Pause size={18} aria-hidden="true" /> : <ArrowDownToLine size={18} aria-hidden="true" />}
    </button>
  );
}
