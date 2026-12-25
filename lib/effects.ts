/** Drifting decorations. The same code runs on the page and inside the video. */
export const EFFECTS = [
  { id: "none", label: "None" },
  { id: "petals", label: "Rose petals" },
  { id: "marigold", label: "Marigold shower" },
  { id: "sparkle", label: "Gold sparkle" },
  { id: "lanterns", label: "Sky lanterns" },
  { id: "fireflies", label: "Fireflies" },
  { id: "confetti", label: "Confetti" },
  { id: "leaves", label: "Mango leaves" },
] as const;
export type EffectId = (typeof EFFECTS)[number]["id"];

type P = { x: number; y: number; s: number; r: number; vr: number; vx: number; vy: number; ph: number; c: string };
const PALETTE: Record<EffectId, string[]> = {
  none: [], petals: ["#F1AEBD", "#E98CA2", "#F9CDD5"], marigold: ["#F29A1F", "#FFC24A", "#E07A10"], sparkle: ["#F3D58F", "#E2B65B", "#FFF1C9"],
  lanterns: ["#FFB65C", "#FF9A3D"], fireflies: ["#FFE58A"], confetti: ["#E0457B", "#F2A31B", "#2B9C8A", "#6A4BC4", "#F6D04D"], leaves: ["#5D8A45", "#7FA45E", "#46703A"],
};

export function createEffect(id: EffectId, w: number, h: number) {
  const unit = Math.min(w, h) / 390; // sizes are tuned on a phone
  const rising = id === "lanterns";
  const count = id === "none" ? 0 : Math.round(({ sparkle: 30, fireflies: 20, lanterns: 9, confetti: 26 } as Record<string, number>)[id] ?? 16);
  const rnd = (a: number, b: number) => a + Math.random() * (b - a);
  const colors = PALETTE[id];
  const make = (anywhere: boolean): P => ({
    x: rnd(0, w), y: anywhere ? rnd(0, h) : rising ? h + 40 * unit : -20 * unit,
    s: unit * (id === "lanterns" ? rnd(9, 20) : id === "sparkle" ? rnd(2, 6) : id === "fireflies" ? rnd(1.6, 3) : rnd(5, 10)),
    r: rnd(0, 6.28), vr: rnd(-1.4, 1.4), vx: unit * rnd(-12, 12),
    vy: unit * (rising ? rnd(-34, -16) : id === "fireflies" ? rnd(-8, 8) : id === "sparkle" ? rnd(6, 16) : rnd(24, 52)),
    ph: rnd(0, 6.28), c: colors[Math.floor(Math.random() * colors.length)],
  });
  const all = Array.from({ length: count }, () => make(true));
  let t = 0;

  return (ctx: CanvasRenderingContext2D, dt: number) => {
    t += dt;
    for (let i = 0; i < all.length; i++) {
      const p = all[i];
      p.x += (p.vx + Math.sin(t * 0.8 + p.ph) * 16 * unit) * dt;
      p.y += p.vy * dt;
      p.r += p.vr * dt;
      if (p.y > h + 40 * unit || p.y < -60 * unit || p.x < -60 * unit || p.x > w + 60 * unit) all[i] = make(false);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.fillStyle = p.c;
      const s = p.s;
      if (id === "sparkle") {
        ctx.globalAlpha *= 0.25 + 0.75 * Math.abs(Math.sin(t * 1.5 + p.ph));
        ctx.beginPath();
        for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; const q = k % 2 ? s * 0.22 : s; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
        ctx.fill();
      } else if (id === "fireflies") {
        ctx.globalAlpha *= 0.15 + 0.85 * Math.max(0, Math.sin(t * 1.2 + p.ph));
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 5);
        g.addColorStop(0, "#FFF6C8"); g.addColorStop(0.25, p.c + "AA"); g.addColorStop(1, p.c + "00");
        ctx.fillStyle = g; ctx.fillRect(-s * 5, -s * 5, s * 10, s * 10);
      } else if (id === "lanterns") {
        ctx.globalAlpha *= 0.6;
        const g = ctx.createRadialGradient(0, s * 0.5, 0, 0, 0, s * 2.6);
        g.addColorStop(0, p.c + "77"); g.addColorStop(1, p.c + "00");
        ctx.fillStyle = g; ctx.fillRect(-s * 3, -s * 3, s * 6, s * 6);
        const b = ctx.createLinearGradient(0, -s, 0, s);
        b.addColorStop(0, "#D8641C"); b.addColorStop(1, "#FFE2A0");
        ctx.fillStyle = b;
        ctx.beginPath(); ctx.moveTo(-s * 0.5, s); ctx.lineTo(-s * 0.75, -s * 0.5); ctx.quadraticCurveTo(0, -s * 1.5, s * 0.75, -s * 0.5); ctx.lineTo(s * 0.5, s); ctx.closePath(); ctx.fill();
      } else {
        ctx.globalAlpha *= 0.75;
        ctx.rotate(p.r);
        ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(t * 1.3 + p.ph))); // tumbling
        ctx.beginPath();
        if (id === "confetti") ctx.rect(-s * 0.6, -s * 0.35, s * 1.2, s * 0.7);
        else if (id === "leaves") { ctx.moveTo(-s * 1.5, 0); ctx.quadraticCurveTo(0, -s * 0.8, s * 1.5, 0); ctx.quadraticCurveTo(0, s * 0.8, -s * 1.5, 0); }
        else { ctx.moveTo(-s, 0); ctx.bezierCurveTo(-s * 0.7, -s * 0.9, s * 0.7, -s * 0.9, s, -s * 0.12); ctx.lineTo(s * 0.8, 0); ctx.lineTo(s, s * 0.12); ctx.bezierCurveTo(s * 0.7, s * 0.9, -s * 0.7, s * 0.9, -s, 0); }
        ctx.fill();
      }
      ctx.restore();
    }
  };
}
