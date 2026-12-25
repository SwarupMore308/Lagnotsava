"use client";

import { Art } from "@/components/Art";
import { archPath } from "@/lib/art/shapes";
import { brideShort, formatDate, groomShort, initial } from "@/lib/format";
import { WORDS } from "@/lib/i18n";
import type { InvitationData } from "@/lib/schema";
import type { Template } from "@/lib/templates";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { ART, tinted } from "./parts";

const slow = [0.7, 0, 0.2, 1] as const;

/**
 * The cover a guest taps to open. It is also what lets music start: browsers
 * only allow sound after the visitor touches the page.
 */
export function Opening({ d, t, guest, onOpen }: { d: InvitationData; t: Template; guest: string; onOpen: () => void }) {
  const [stage, setStage] = useState<"closed" | "opening" | "gone">("closed");
  const still = useReducedMotion();
  const button = useRef<HTMLButtonElement>(null);
  const L = WORDS[d.language];
  const g = groomShort(d);
  const b = brideShort(d);
  const kind = d.opening;
  const covering = kind !== "none" && stage !== "gone";

  // Hold the page still only while something is actually covering it.
  useEffect(() => {
    if (!covering) return;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    return () => { root.style.overflow = ""; };
  }, [covering]);
  useEffect(() => button.current?.focus({ preventScroll: true }), []);

  if (!covering) return null;
  const open = stage === "opening";
  const seconds = still ? 0.4 : { envelope: 2.5, curtain: 2, doors: 2.1, lamp: 1.9, scroll: 1.9 }[kind];
  const start = () => {
    if (open) return;
    setStage("opening");
    onOpen();
    setTimeout(() => setStage("gone"), seconds * 1000);
  };
  const T = { duration: seconds, ease: slow };
  const emblem = t.id === "temple" ? "kolam" : "mandala";

  const words = (
    <motion.div className="op-words" animate={open ? { opacity: 0, y: -12 } : { opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
      <p className="op-to">{guest ? `${L.dear} ${guest},` : L.invited}</p>
      <p className="op-names">{g} <span>&amp;</span> {b}</p>
      <p>{formatDate(d.details.date, d.language)}</p>
      <button ref={button} type="button" className="inv-button" onClick={start}>{L.open}</button>
    </motion.div>
  );

  let scene: React.ReactNode;
  if (still) scene = <motion.div className="op-plain" animate={{ opacity: open ? 0 : 1 }} transition={{ duration: 0.4 }}>{words}</motion.div>;
  else if (kind === "curtain") {
    scene = (
      <>
        {(["left", "right"] as const).map((s) => (
          <motion.div key={s} className={`op-curtain ${s}`} style={{ originX: s === "left" ? 0 : 1 }} animate={open ? { scaleX: 0.06, x: s === "left" ? "-8%" : "8%" } : { scaleX: 1, x: 0 }} transition={T} />
        ))}
        <motion.div className="op-pelmet" animate={{ y: open ? "-110%" : 0 }} transition={{ ...T, delay: 0.35 }} />
        {words}
      </>
    );
  } else if (kind === "doors") {
    scene = (
      <div className="op-doors">
        {(["left", "right"] as const).map((s) => (
          <motion.div key={s} className={`op-door ${s}`} style={{ originX: s === "left" ? 0 : 1 }} animate={open ? { rotateY: s === "left" ? -104 : 104, opacity: [1, 1, 0] } : { rotateY: 0 }} transition={T}>
            <svg viewBox="0 0 300 420" preserveAspectRatio="none" aria-hidden="true">
              {[10, 24, 34].map((n) => <path key={n} d={archPath(n)} fill="none" stroke={t.colors.accent} strokeWidth={n === 24 ? 0.8 : 1.8} vectorEffect="non-scaling-stroke" />)}
            </svg>
            <Art art={tinted(emblem, t.colors.accent)} className="op-door-art" />
            <i className="op-ring" />
          </motion.div>
        ))}
        {words}
      </div>
    );
  } else if (kind === "lamp") {
    scene = (
      <>
        <motion.div className="op-dark" initial={false} animate={{ "--hole": open ? "160%" : "-14%" } as never} transition={{ ...T, ease: [0.6, 0, 0.7, 1] }} />
        <motion.div className="op-flame" animate={open ? { scale: 2.2, opacity: 0 } : { scale: 1, opacity: 1 }} transition={{ duration: 1 }}><i /><Art art={ART.diya} /></motion.div>
        {words}
      </>
    );
  } else if (kind === "scroll") {
    scene = (
      <>
        <motion.div className="op-dim" animate={{ opacity: open ? 0 : 1 }} transition={{ duration: 0.8, delay: seconds - 0.9 }} />
        <motion.div className="op-scroll" initial={{ height: 90 }} animate={open ? { height: "100svh", width: "100vw", opacity: [1, 1, 0] } : { height: "min(31rem, 82svh)" }} transition={open ? T : { duration: 1.5, ease: slow, delay: 0.2 }}>
          <i className="op-rod" /><div>{words}</div><i className="op-rod" />
        </motion.div>
      </>
    );
  } else {
    scene = (
      <>
        <motion.div className="op-dim" animate={{ opacity: open ? 0 : 1 }} transition={{ duration: 0.8, delay: seconds - 0.9 }} />
        <motion.div className="op-envelope" initial={{ y: 80, opacity: 0 }} animate={open ? { y: [0, 40, 240], opacity: [1, 1, 0] } : { y: 0, opacity: 1 }} transition={open ? { duration: seconds, times: [0, 0.6, 1] } : { duration: 0.9 }}>
          <div className="op-env-back" />
          <motion.div className="op-letter" animate={open ? { y: "-62%", scale: 1.06 } : { y: "0%" }} transition={{ duration: 1.1, delay: 0.75, ease: slow }}><p>{g} <span>&amp;</span> {b}</p></motion.div>
          <div className="op-env-front" />
          <motion.div className="op-flap" animate={{ rotateX: open ? 180 : 0, zIndex: open ? 0 : 3 }} transition={{ duration: 0.8, ease: slow, zIndex: { delay: 0.4 } }} />
          <motion.button type="button" tabIndex={-1} aria-hidden="true" className="op-seal" onClick={start} animate={open ? { scale: 1.5, opacity: 0 } : { scale: 1 }} transition={{ duration: 0.4 }}>{initial(g)}{initial(b)}</motion.button>
        </motion.div>
        {words}
      </>
    );
  }
  return <div className="opening" data-kind={still ? "plain" : kind} role="dialog" aria-modal="true" aria-label={L.invited}>{scene}</div>;
}
