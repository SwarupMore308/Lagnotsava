"use client";

import { drawScene, type SceneId } from "@/lib/art/scenes";
import type { Scene, SceneInfo } from "@/lib/art/stage";
import type { Shape } from "@/lib/art/shapes";
import { useEffect, useId, useMemo, useRef, useState } from "react";

const PHONE = [390, 720] as const;
const DESK = [1440, 860] as const;

/** One finished picture as SVG. Motifs used more than once are defined once and reused. */
function Picture({ scene, className, id }: { scene: Scene; className?: string; id: string }) {
  const { defs, body } = useMemo(() => {
    const times = new Map<Shape[], number>();
    scene.groups.forEach((g) => times.set(g.shapes, (times.get(g.shapes) ?? 0) + 1));
    const names = new Map<Shape[], string>();
    const defs: React.ReactNode[] = [];
    let k = 0;
    const paint = (s: Shape, i: number) => {
      let fill = s.fill ?? "none";
      if (s.g) {
        const gid = `${id}g${k++}`;
        fill = `url(#${gid})`;
        const stops = s.g.stops.map(([o, c], j) => <stop key={j} offset={o} stopColor={c} />);
        defs.push(s.g.to
          ? <linearGradient key={gid} id={gid} gradientUnits="userSpaceOnUse" x1={s.g.to[0]} y1={s.g.to[1]} x2={s.g.to[2]} y2={s.g.to[3]}>{stops}</linearGradient>
          : <radialGradient key={gid} id={gid} gradientUnits="userSpaceOnUse" cx={s.g.at![0]} cy={s.g.at![1]} r={s.g.at![2]}>{stops}</radialGradient>);
      }
      if (s.text) return <text key={i} x={s.text.x} y={s.text.y} fill={fill} opacity={s.opacity} textAnchor={s.text.anchor} style={{ fontFamily: s.text.font, fontSize: s.text.size, letterSpacing: s.text.space }}>{s.text.s}</text>;
      return <path key={i} d={s.d} fill={fill} stroke={s.stroke} strokeWidth={s.width} opacity={s.opacity} strokeLinecap={s.round ? "round" : undefined} strokeLinejoin={s.round ? "round" : undefined} strokeDasharray={s.dash?.join(" ")} />;
    };
    const body = scene.groups.map((g, i) => {
      let inner: React.ReactNode;
      if (times.get(g.shapes)! > 1) {
        if (!names.has(g.shapes)) {
          const name = `${id}m${names.size}`;
          names.set(g.shapes, name);
          defs.push(<g key={name} id={name}>{g.shapes.map(paint)}</g>);
        }
        inner = <use href={`#${names.get(g.shapes)}`} />;
      } else inner = g.shapes.map(paint);
      const placed = g.m || g.o !== undefined ? <g transform={g.m && `matrix(${g.m.map((v) => Math.round(v * 1000) / 1000).join(" ")})`} opacity={g.o}>{inner}</g> : <g>{inner}</g>;
      return g.anim ? <g key={i} className={`sc-${g.anim}`} style={g.delay ? { animationDelay: `${-g.delay}s` } : undefined}>{placed}</g> : <g key={i}>{placed}</g>;
    });
    return { defs, body };
  }, [scene, id]);
  return (
    <svg viewBox={`0 0 ${scene.w} ${scene.h}`} preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <defs>{defs}</defs>
      <g id={`${id}all`}>{body}</g>
    </svg>
  );
}

/**
 * The full picture behind the opening screen. The server sends a phone and a
 * desktop version; once running, the picture is drawn to the exact screen.
 */
export function SceneArt({ id, info, late }: { id: SceneId; info: SceneInfo; /** Draw only when the guest gets near it. */ late?: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [away, setAway] = useState(false);
  const [near, setNear] = useState(!late);
  useEffect(() => {
    const el = ref.current!;
    const fit = () => {
      const [w, h] = [el.clientWidth, el.clientHeight];
      // Phones nudge the height as the address bar moves; redraw only for real changes.
      if (w && h) setSize((s) => (s && s.w === w && Math.abs(s.h - h) < h * 0.04 ? s : { w, h }));
    };
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    const soon = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); soon.disconnect(); } }, { rootMargin: "120% 0px" });
    soon.observe(el);
    // Out of sight, everything holds still, which saves the guest's battery.
    const io = new IntersectionObserver(([e]) => setAway(!e.isIntersecting));
    io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); soon.disconnect(); };
  }, []);
  const key = JSON.stringify(info);
  const exact = useMemo(() => (size && near ? drawScene(id, size.w, size.h, JSON.parse(key)) : null), [id, size, near, key]);
  const first = useMemo(() => (size || late ? null : ([drawScene(id, ...PHONE, JSON.parse(key)), drawScene(id, ...DESK, JSON.parse(key))] as const)), [id, size, late, key]);
  return (
    <div ref={ref} className="scene-art" data-away={away || undefined}>
      {exact ? <Picture scene={exact} id={uid} /> : first && <><Picture scene={first[0]} id={`${uid}t`} className="on-tall" /><Picture scene={first[1]} id={`${uid}w`} className="on-wide" /></>}
    </div>
  );
}

const pc = (v: number) => `${Math.round(v * 1000) / 10}`;
/** Where the words go, for both screen shapes, as CSS variables. */
export function sceneSpace(id: SceneId, info: SceneInfo, g: string, b: string, scale = 1) {
  const vars: Record<string, string> = {};
  const longest = Math.max(...`${g} ${b}`.split(/\s+/).map((w) => Array.from(w).length), 3);
  let row = false;
  let narrow = false;
  for (const [k, [w, h]] of [["t", PHONE], ["w", DESK]] as const) {
    const { box } = drawScene(id, w, h, info);
    vars[`--${k}t`] = pc(box.y / h); vars[`--${k}b`] = pc(1 - (box.y + box.h) / h);
    vars[`--${k}l`] = pc(box.x / w); vars[`--${k}r`] = pc(1 - (box.x + box.w) / w);
    if (k === "w") { row = box.w / box.h > 2; narrow = box.w < box.h; }
    // Tallest the names may be, as a share of the screen, so date and place still fit under them.
    const room = (box.h / h) * 100 - 15;
    vars[`--h${k}`] = (Math.max(5, room / (k === "w" && row ? 1.4 : 2.7)) / Math.max(1, scale)).toFixed(1);
    // With a photo, the two share that room.
    vars[`--p${k}`] = (k === "w" ? Math.min(42, (box.h / h) * 88) : Math.max(17, room * 0.52)).toFixed(1);
    if (k === "t") vars["--hp"] = (Math.max(4.4, (room * 0.46) / 2.5) / Math.max(1, scale)).toFixed(1);
  }
  // Letters average a little over half an em wide in every face, once scaled.
  vars["--ft"] = String(Math.min(25, 90 / (0.56 * longest)).toFixed(1));
  vars["--fw"] = String(Math.min(17, 90 / (0.56 * longest)).toFixed(1));
  vars["--fr"] = String(Math.min(13, 92 / (0.56 * (Array.from(g + b).length + 3))).toFixed(1));
  return { vars: vars as React.CSSProperties, row, narrow };
}
