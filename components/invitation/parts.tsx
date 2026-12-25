"use client";

import { Art } from "@/components/Art";
import { ARCH, archPath, bananaLeaves, circle, crescent, decoFan, diya, gopuramPath, kolam, lantern, mandala, marigold, MARIGOLD, MARIGOLD_YELLOW, nightSky, ogeePath, palm, phulkari, PINK, seaside, spray, starLattice, toran, type Art as ArtData } from "@/lib/art/shapes";
import { fileUrl, initial, thumbUrl } from "@/lib/format";
import { THUMB_WIDTH, type MotionId, type Photo } from "@/lib/schema";
import type { Template } from "@/lib/templates";
import { motion } from "framer-motion";
import { createContext, useContext, useId, useState } from "react";

export const ART = {
  spray: spray(PINK),
  diya: diya(),
  toran: toran(4),
  leaves: bananaLeaves(),
  embroidery: phulkari(30),
  sky: nightSky("#FFC46B"),
  moon: crescent("#FFC46B"),
  sea: seaside(),
  palm: palm(),
  ring: ((): ArtData => {
    const shapes = Array.from({ length: 26 }, (_, i) => {
      const a = (Math.PI * 2 * i) / 26;
      return marigold(Math.round(15000 + 13400 * Math.cos(a)) / 100, Math.round(15000 + 13400 * Math.sin(a)) / 100, 14, i % 2 ? MARIGOLD : MARIGOLD_YELLOW);
    }).flat();
    return { w: 300, h: 300, shapes };
  })(),
};
const TINTED = { mandala, fan: decoFan, kolam, lantern, lattice: (c: string) => starLattice(c, 12, 8) };
const cache = new Map<string, ArtData>();
export function tinted(kind: keyof typeof TINTED, color: string) {
  const key = kind + color;
  if (!cache.has(key)) cache.set(key, TINTED[kind](color));
  return cache.get(key)!;
}

export function Img({ photo, alt, className, eager, sizes = "100vw" }: { photo: Photo; alt: string; className?: string; eager?: boolean; sizes?: string }) {
  // Photos are already resized at upload, so a plain img avoids image-service costs.
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={fileUrl(photo)} srcSet={photo.thumb && photo.w > THUMB_WIDTH ? `${thumbUrl(photo)} ${THUMB_WIDTH}w, ${fileUrl(photo)} ${photo.w}w` : undefined} sizes={sizes} width={photo.w} height={photo.h} alt={alt} className={className} loading={eager ? "eager" : "lazy"} decoding="async" />
  );
}

export const MotionStyle = createContext<MotionId>("gentle");

/** Animates in on arrival and out on leaving. Scrolling itself is never touched. */
export function Reveal({ children, className, delay = 0, from = "up" }: { children: React.ReactNode; className?: string; delay?: number; from?: "up" | "left" | "right" | "scale" }) {
  const style = useContext(MotionStyle);
  const side = from === "left" ? -1 : from === "right" ? 1 : 0;
  const hidden = {
    gentle: { opacity: 0, x: side * 44, y: from === "up" ? 36 : 0, scale: from === "scale" ? 0.93 : 1, rotate: 0, filter: "blur(0px)" },
    cinematic: { opacity: 0, x: side * 20, y: 0, scale: 1.09, rotate: 0, filter: "blur(10px)" },
    playful: { opacity: 0, x: side * 90, y: from === "up" ? 70 : 20, scale: 0.82, rotate: side * 7 || (from === "scale" ? -5 : 2), filter: "blur(0px)" },
  }[style];
  const transition = style === "playful" ? { type: "spring" as const, stiffness: 130, damping: 13, delay } : { duration: style === "cinematic" ? 1.5 : 0.9, delay, ease: [0.2, 0.7, 0.2, 1] as const };
  // Only the first arrival moves. Leaving just fades: if it moved too, the element
  // could push itself back across the trigger line and flicker for ever.
  const [seen, setSeen] = useState<"before" | "here" | "gone">("before");
  const shown = { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0, filter: "blur(0px)" };
  return (
    <motion.div className={className} initial={hidden} animate={seen === "here" ? shown : seen === "gone" ? { ...shown, opacity: 0 } : hidden} onViewportEnter={() => setSeen("here")} onViewportLeave={() => setSeen((s) => (s === "before" ? s : "gone"))} viewport={{ amount: 0.1 }} transition={transition} data-reveal>
      {children}
    </motion.div>
  );
}

export function Heading({ t, children }: { t: Template; children: React.ReactNode }) {
  return (
    <Reveal className="inv-heading">
      {t.id === "traditional" && <Art art={ART.diya} className="inv-heading-diya" />}
      <h2>{children}</h2>
      {(t.id === "royal" || t.id === "temple" || t.id === "nikah") && <Divider t={t} />}
      {t.id === "phulkari" && <span className="inv-stitch" aria-hidden="true" />}
      {t.id === "luxury" && <span className="inv-heading-rule" aria-hidden="true" />}
    </Reveal>
  );
}

export function Divider({ t }: { t: Template }) {
  const c = t.colors.accent;
  return (
    <svg viewBox="0 0 240 24" className="inv-divider" aria-hidden="true">
      <path d="M0 12H92M148 12H240" stroke={c} strokeWidth="1" />
      <path d="M120 2C124 8 130 10 138 12C130 14 124 16 120 22C116 16 110 14 102 12C110 10 116 8 120 2Z" fill={c} />
      <path d={circle(94, 12, 2.4) + circle(146, 12, 2.4)} fill={c} />
    </svg>
  );
}

const OUTLINE = { arch: archPath, gopuram: gopuramPath, ogee: ogeePath };
/** A framed photo in the template's own shape, or a monogram if there is none. */
export function Portrait({ t, photo, name, className = "" }: { t: Template; photo: Photo | null; name: string; className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (t.frame === "arch" || t.frame === "gopuram" || t.frame === "ogee") {
    const path = OUTLINE[t.frame];
    return (
      <svg viewBox={`0 0 ${ARCH.w} ${ARCH.h}`} className={`inv-portrait ${className}`} role="img" aria-label={name}>
        <clipPath id={id}><path d={path(16)} /></clipPath>
        <path d={path(1.5)} fill="none" stroke={t.colors.accent} strokeWidth="1.2" />
        <path d={path(8)} fill="none" stroke={t.colors.accent} strokeWidth="2.6" />
        <g clipPath={`url(#${id})`}>
          <rect width="300" height="420" fill={t.colors.panel} />
          {photo ? (
            <image href={thumbUrl(photo)} x="14" y="14" width="272" height="392" preserveAspectRatio="xMidYMid slice" />
          ) : (
            <>
              <g opacity="0.3" transform="translate(-30 60) scale(0.6)">
                {tinted(t.id === "temple" ? "kolam" : "mandala", t.colors.accent).shapes.map((s, i) => <path key={i} d={s.d} fill={s.fill ?? "none"} stroke={s.stroke} strokeWidth={2} />)}
              </g>
              <text x="150" y="285" textAnchor="middle" className="inv-monogram" fill={t.colors.title} fontSize="130">{initial(name)}</text>
            </>
          )}
        </g>
      </svg>
    );
  }
  return (
    <div className={`inv-portrait inv-portrait-box ${className}`} data-frame={t.frame}>
      <div className="inv-portrait-clip">
        {photo ? <Img photo={photo} alt={name} sizes="(min-width: 760px) 20rem, 90vw" /> : <span className="inv-monogram" aria-hidden="true">{initial(name)}</span>}
      </div>
      {t.frame === "garland" && <Art art={ART.ring} className="inv-ring" />}
    </div>
  );
}
