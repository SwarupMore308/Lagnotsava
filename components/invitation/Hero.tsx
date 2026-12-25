"use client";

import { outlineOf } from "@/lib/art/frames";
import { sceneSpace, SceneArt } from "@/components/SceneArt";
import { Art } from "@/components/Art";
import { brideShort, cityLine, dateParts, formatDate, groomShort, heroPhotos, initial, sceneInfo } from "@/lib/format";
import type { InvitationData } from "@/lib/schema";
import { joiner } from "@/lib/render/canvas";
import { blessingLine, pictureVars, type Template } from "@/lib/templates";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useRef } from "react";
import { ART, Img, Portrait, tinted } from "./parts";

const ease = [0.2, 0.7, 0.2, 1] as const;

/** Names arrive word by word; script and Devanagari must never be split by letter. */
function Name({ children, delay }: { children: string; delay: number }) {
  return (
    <span className="hero-name">
      {children.split(/\s+/).map((w, i) => (
        <motion.span key={i} initial={{ opacity: 0, y: "0.35em", filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1.3, delay: delay + i * 0.15, ease }}>
          {w}{" "}
        </motion.span>
      ))}
    </span>
  );
}
function Soft({ children, delay, className, style }: { children: React.ReactNode; delay: number; className?: string; style?: React.CSSProperties }) {
  return (
    <motion.div className={className} style={style} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2, delay }}>
      {children}
    </motion.div>
  );
}

export function Hero({ d, t }: { d: InvitationData; t: Template }) {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const slow = useTransform(scrollYProgress, [0, 1], ["0%", still ? "0%" : "22%"]);
  const fade = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const turn = useTransform(scrollYProgress, [0, 1], [0, still ? 0 : 50]);

  const g = groomShort(d);
  const b = brideShort(d);
  const photo = heroPhotos(d)[0] ?? null;
  const p = dateParts(d.details.date, d.language);
  const date = formatDate(d.details.date, d.language);
  const blessing = blessingLine(d);
  const place = [d.details.venue, d.details.city].filter(Boolean).join(", ");
  const long = Math.max(g.length, b.length) > 9;

  const join = joiner(d);
  const bless = blessing && <Soft delay={0.5} className="hero-blessing"><p dir="auto">{blessing}</p></Soft>;
  const title = (
    <h1 className="hero-title" data-long={long || undefined} data-indic={/[\u0900-\u0DFF]/.test(g + b) || undefined}>
      <Name delay={0.35}>{g}</Name>
      <motion.span className="hero-joiner" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.95, duration: 1 }}>{join}</motion.span>
      <Name delay={0.75}>{b}</Name>
    </h1>
  );

  if (t.scene) {
    const cover = t.frame === "cover" && !!photo;
    const info = { ...sceneInfo(d), cover };
    const { vars, row, narrow } = sceneSpace(t.scene, info, g, b, t.fonts.scale);
    return (
      <section ref={ref} id="welcome" className="hero scene" data-align={t.align} data-row={row || undefined} data-narrow={narrow || undefined} data-photo={(photo && !cover) || undefined} data-caps={t.caps} data-plate={t.plate} data-cover={cover || undefined} style={{ ...vars, ...pictureVars(t) }}>
        {cover && <motion.div className="hero-cover" style={{ y: slow }}><Img photo={photo} alt="" eager /></motion.div>}
        <SceneArt id={t.scene} info={info} />
        <motion.div className="scene-words" style={{ opacity: fade }}>
          {photo && !cover && <Soft delay={0.15} className="scene-photo" style={{ aspectRatio: 300 / (outlineOf(t.frame)?.h ?? 400) }}><Portrait t={t} photo={photo} name={`${g} and ${b}`} /></Soft>}
          <div className="scene-text">
            {bless}
            {title}
            <Soft delay={1.3} className="hero-meta"><p>{date}</p><p>{place}</p></Soft>
          </div>
        </motion.div>
        <a href="#invitation" className="hero-scroll" aria-label="Scroll to the invitation"><ChevronDown aria-hidden="true" /></a>
      </section>
    );
  }

  let body: React.ReactNode;
  switch (t.id) {
    case "royal":
      body = (
        <>
          <motion.div className="hero-mandala" style={{ rotate: turn }}><Art art={tinted("mandala", t.colors.accent)} /></motion.div>
          <motion.div className="hero-royal" style={{ y: slow, opacity: fade }}>
            {photo && <Soft delay={0.1} className="hero-arch"><Portrait t={t} photo={photo} name={`${g} and ${b}`} /></Soft>}
            <div>
              {bless}
              {title}
              <Soft delay={1.3} className="hero-meta"><p>{date}</p><p>{place}</p></Soft>
            </div>
          </motion.div>
        </>
      );
      break;
    case "minimal":
      body = (
        <motion.div className="hero-minimal" data-photo={!!photo || undefined} style={{ opacity: fade }}>
          <div className="hero-minimal-text">
            {bless}
            {title}
            <Soft delay={1.2} className="hero-meta"><p>{date}</p><p>{place}</p></Soft>
          </div>
          {photo && (
            <motion.div className="hero-minimal-photo" initial={{ clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }} transition={{ duration: 1.4, ease }}>
              <motion.div style={{ y: slow }}><Img photo={photo} alt={`${g} and ${b}`} eager /></motion.div>
            </motion.div>
          )}
        </motion.div>
      );
      break;
    case "floral":
      body = (
        <>
          <motion.div className="hero-spray a" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.6, ease }}><Art art={ART.spray} /></motion.div>
          <motion.div className="hero-spray b" initial={{ opacity: 0, scale: 0.85, rotate: 180 }} animate={{ opacity: 1, scale: 1, rotate: 180 }} transition={{ duration: 1.6, delay: 0.2, ease }}><Art art={ART.spray} /></motion.div>
          <motion.div className="hero-floral" style={{ y: slow, opacity: fade }}>
            {bless}
            {photo && <Soft delay={0.1} className="hero-oval"><Img photo={photo} alt={`${g} and ${b}`} eager /></Soft>}
            {title}
            <Soft delay={1.3} className="hero-meta"><p>{date}</p><p>{place}</p></Soft>
          </motion.div>
        </>
      );
      break;
    case "traditional":
      body = (
        <>
          <motion.div className="hero-toran" initial={{ y: "-100%" }} animate={{ y: 0 }} transition={{ duration: 1.3, ease }}><Art art={ART.toran} preserve="xMidYMin slice" /></motion.div>
          <motion.div className="hero-traditional" style={{ opacity: fade }}>
            {bless}
            {photo && <Soft delay={0.2} className="hero-ringed"><Portrait t={t} photo={photo} name={`${g} and ${b}`} /></Soft>}
            {title}
            <Soft delay={1.3} className="hero-meta"><p>{date}</p><p>{place}</p></Soft>
            <Soft delay={1.6} className="hero-diyas"><Art art={ART.diya} /><Art art={ART.diya} /><Art art={ART.diya} /></Soft>
          </motion.div>
        </>
      );
      break;
    case "luxury":
      body = (
        <>
          {photo && <motion.div className="hero-cover" style={{ y: slow }}><Img photo={photo} alt="" eager /></motion.div>}
          <motion.div className="hero-fan" style={{ opacity: fade }}><Art art={tinted("fan", t.colors.accent)} /></motion.div>
          <motion.div className="hero-luxury" style={{ opacity: fade }}>
            {bless}
            {!photo && <Soft delay={0} className="hero-initials"><span>{initial(g)}</span><i /><span>{initial(b)}</span></Soft>}
            {title}
            <Soft delay={1.3} className="hero-meta">{p && <p className="hero-deco-date"><span>{p.day}</span><span>{p.month}</span><span>{p.year}</span></p>}<p>{place || cityLine(d)}</p></Soft>
          </motion.div>
        </>
      );
      break;
    default:
      body = (
        <>
          <Backdrop t={t} slow={slow} turn={turn} />
          <motion.div className="hero-stage" style={{ opacity: fade }}>
            {bless}
            {photo && <Soft delay={0.15} className="hero-stage-photo"><Portrait t={t} photo={photo} name={`${g} and ${b}`} /></Soft>}
            {title}
            <Soft delay={1.3} className="hero-meta"><p>{date}</p><p>{place}</p></Soft>
          </motion.div>
        </>
      );
  }

  return (
    <section ref={ref} id="welcome" className="hero">
      {body}
      <a href="#invitation" className="hero-scroll" aria-label="Scroll to the invitation"><ChevronDown aria-hidden="true" /></a>
    </section>
  );
}

/** Scenery for the newer designs. Each layer arrives, then keeps a slow life of its own. */
function Backdrop({ t, slow, turn }: { t: Template; slow: MotionValue<string>; turn: MotionValue<number> }) {
  const c = t.colors.accent;
  const arrive = (from: object, delay = 0) => ({ initial: { opacity: 0, ...from }, animate: { opacity: 1, x: 0, y: 0, scale: 1 }, transition: { duration: 1.5, delay, ease } });
  switch (t.id) {
    case "temple":
      return (
        <>
          <motion.div className="bd-kolam" style={{ rotate: turn }}><Art art={tinted("kolam", c)} className="bd-draw" /></motion.div>
          <motion.div className="bd-leaf" {...arrive({ x: -120 })}><Art art={ART.leaves} className="sway" /></motion.div>
          <motion.div className="bd-leaf right" {...arrive({ x: 120 })}><Art art={ART.leaves} className="sway" /></motion.div>
        </>
      );
    case "phulkari":
      return (
        <>
          <motion.div className="bd-stitch" initial={{ clipPath: "inset(0 100% 0 0)" }} animate={{ clipPath: "inset(0 0% 0 0)" }} transition={{ duration: 1.8, ease }}><Art art={ART.embroidery} preserve="xMidYMid slice" /></motion.div>
          <motion.div className="bd-stitch bottom" initial={{ clipPath: "inset(0 0 0 100%)" }} animate={{ clipPath: "inset(0 0 0 0%)" }} transition={{ duration: 1.8, ease }}><Art art={ART.embroidery} preserve="xMidYMid slice" /></motion.div>
        </>
      );
    case "nikah":
      return (
        <>
          <motion.div className="bd-lattice" style={{ y: slow }}><Art art={tinted("lattice", c)} preserve="xMidYMid slice" /></motion.div>
          {[0, 1, 2, 3].map((i) => <motion.div key={i} className={`bd-lantern l${i}`} {...arrive({ y: -160 }, 0.2 + i * 0.15)}><Art art={tinted("lantern", t.colors.line)} className="swing" style={{ animationDelay: `${-i * 1.3}s` }} /></motion.div>)}
        </>
      );
    case "midnight":
      return (
        <>
          <motion.div className="bd-sky" style={{ y: slow }}><Art art={ART.sky} preserve="xMidYMid slice" className="twinkle" /></motion.div>
          <motion.div className="bd-moon" {...arrive({ y: 90 }, 0.2)}><Art art={ART.moon} /></motion.div>
        </>
      );
    default:
      return (
        <>
          <motion.div className="bd-sea" {...arrive({ y: 140 })}><Art art={ART.sea} preserve="xMidYMid slice" className="tide" /></motion.div>
          <motion.div className="bd-palm" {...arrive({ x: -80 }, 0.3)}><Art art={ART.palm} className="sway" /></motion.div>
          <motion.div className="bd-palm right" {...arrive({ x: 80 }, 0.45)}><Art art={ART.palm} className="sway" /></motion.div>
        </>
      );
  }
}
