/** The arch from the logo, as a window. Drawn on a 300 x 480 box. */
const ARCH = "M150 4C146 20 131 30 119 36C101 43 87 55 86 70C71 65 42 72 37 106C16 108 4 126 4 150";
const mirror = "C296 126 284 108 263 106C258 72 229 65 214 70C213 55 199 43 181 36C169 30 154 20 150 4Z";
const WINDOW = `${ARCH}V480H296V150${mirror}`;

/** One hidden definition per page is enough; every Mandap refers to it. */
export function MandapShape() {
  return <svg width="0" height="0" className="absolute" aria-hidden="true"><clipPath id="mandap" clipPathUnits="objectBoundingBox"><path d={WINDOW} transform={`scale(${1 / 300} ${1 / 480})`} /></clipPath></svg>;
}

export function Mandap({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`relative block aspect-[300/480] ${className}`}>
      <span className="absolute inset-0 block overflow-hidden [clip-path:url(#mandap)]">{children}</span>
      <svg viewBox="0 0 300 480" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true" fill="none">
        <path d={WINDOW} className="stroke-gold" strokeWidth="5" />
        <path d={WINDOW} className="stroke-gold" strokeWidth="1.2" transform="translate(150 244) scale(1.075 1.045) translate(-150 -244)" />
      </svg>
    </span>
  );
}
