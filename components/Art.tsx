import type { Art as ArtData } from "@/lib/art/shapes";

export function Art({ art, className, style, preserve }: { art: ArtData; className?: string; style?: React.CSSProperties; preserve?: string }) {
  return (
    <svg viewBox={`0 0 ${art.w} ${art.h}`} className={className} style={style} preserveAspectRatio={preserve} aria-hidden="true">
      {art.shapes.map((s, i) => (
        <path key={i} d={s.d} fill={s.fill ?? "none"} stroke={s.stroke} strokeWidth={s.width} opacity={s.opacity} strokeLinecap={s.round ? "round" : undefined} strokeDasharray={s.dash?.join(" ")} />
      ))}
    </svg>
  );
}
