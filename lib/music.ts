/**
 * Seven original tunes in Indian styles, performed live by the browser's own
 * synthesiser. Nothing here is a recording, a film song or a copy of one, so
 * there is no licence to buy. They are also the soundtrack for videos.
 */
type Voice = "pluck" | "reed" | "flute" | "tumbi";
type Beat = "none" | "keherwa" | "dhol" | "lezim" | "thavil" | "garba" | "maand";
/** Notes are [semitones above Sa, length in beats]; null is a rest. */
type Tune = { id: string; label: string; region: string; sa: number; beat: number; voice: Voice; rhythm: Beat; lines: [number | null, number][][] };

const N = null;
export const TUNES = [
  { id: "evening", label: "Evening raag", region: "Hindustani, santoor and tanpura", sa: 233, beat: 0.46, voice: "pluck", rhythm: "none", lines: [
    [[-1, 1], [2, 1], [4, 2], [6, 1], [7, 1], [4, 2]], [[9, 1], [7, 1], [6, 1], [4, 2], [2, 1], [4, 2]],
    [[4, 1], [6, 1], [9, 1], [11, 2], [9, 1], [7, 2]], [[12, 2], [11, 1], [9, 1], [7, 1], [6, 1], [4, 2]],
    [[7, 1], [4, 1], [2, 2], [4, 1], [2, 1], [-1, 1], [0, 1]], [[0, 2], [4, 1], [7, 2], [4, 1], [0, 2]]] },
  { id: "shehnai", label: "Shehnai welcome", region: "North Indian, shehnai and tabla", sa: 262, beat: 0.42, voice: "reed", rhythm: "keherwa", lines: [
    [[0, 2], [2, 1], [4, 1], [5, 3], [4, 1]], [[7, 3], [9, 1], [7, 2], [5, 2]], [[4, 1], [5, 1], [7, 2], [10, 1], [9, 1], [7, 2]],
    [[12, 3], [10, 1], [9, 1], [7, 1], [5, 2]], [[7, 1], [5, 1], [4, 2], [2, 1], [4, 1], [2, 2]], [[4, 1], [2, 1], [0, 6]]] },
  { id: "bhangra", label: "Dhol and tumbi", region: "Punjabi, for baraat energy", sa: 294, beat: 0.3, voice: "tumbi", rhythm: "dhol", lines: [
    [[0, 1], [0, 1], [3, 1], [5, 1], [7, 1], [5, 1], [3, 2]], [[7, 1], [7, 1], [10, 1], [7, 1], [5, 1], [7, 1], [5, 1], [3, 1]],
    [[5, 1], [5, 1], [7, 1], [5, 1], [3, 1], [0, 1], [3, 2]], [[0, 1], [3, 1], [0, 1], [-2, 1], [0, 2], [N, 2]]] },
  { id: "sanai", label: "Sanai chaughada", region: "Maharashtrian, sanai and lezim beat", sa: 277, beat: 0.34, voice: "reed", rhythm: "lezim", lines: [
    [[7, 2], [9, 1], [12, 1], [9, 1], [7, 1], [4, 2]], [[4, 1], [7, 1], [9, 2], [7, 1], [4, 1], [2, 2]],
    [[0, 1], [2, 1], [4, 1], [7, 1], [9, 2], [12, 2]], [[14, 1], [12, 1], [9, 2], [7, 1], [9, 1], [7, 2]], [[4, 1], [2, 1], [4, 1], [2, 1], [0, 4]]] },
  { id: "nadaswaram", label: "Mangala nadaswaram", region: "South Indian, nadaswaram and thavil", sa: 247, beat: 0.36, voice: "reed", rhythm: "thavil", lines: [
    [[0, 1], [2, 1], [4, 2], [7, 1], [9, 1], [7, 2]], [[12, 2], [9, 1], [7, 1], [9, 1], [7, 1], [4, 2]],
    [[7, 1], [9, 1], [12, 2], [14, 1], [12, 1], [9, 2]], [[16, 2], [14, 1], [12, 1], [9, 1], [12, 1], [9, 1], [7, 1]], [[4, 1], [7, 1], [4, 1], [2, 1], [0, 4]]] },
  { id: "garba", label: "Garba night", region: "Gujarati, flute and dandiya beat", sa: 294, beat: 0.25, voice: "flute", rhythm: "garba", lines: [
    [[0, 2], [4, 1], [7, 2], [4, 1], [5, 2], [4, 1], [2, 3]], [[2, 2], [5, 1], [9, 2], [7, 1], [5, 2], [4, 1], [2, 3]],
    [[7, 2], [9, 1], [10, 2], [9, 1], [7, 2], [5, 1], [4, 3]], [[5, 2], [4, 1], [2, 2], [-1, 1], [0, 6]]] },
  { id: "maand", label: "Desert flute", region: "Rajasthani, flute and dholak", sa: 262, beat: 0.4, voice: "flute", rhythm: "maand", lines: [
    [[7, 2], [9, 1], [11, 1], [12, 4]], [[14, 1], [12, 1], [11, 1], [9, 1], [7, 2], [5, 2]], [[4, 1], [5, 1], [7, 1], [9, 1], [7, 1], [5, 1], [4, 2]],
    [[2, 1], [4, 1], [5, 2], [4, 1], [2, 1], [0, 2]], [[-1, 1], [0, 1], [2, 1], [4, 1], [0, 4]]] },
] as const satisfies readonly Tune[];
export type TuneId = (typeof TUNES)[number]["id"];
export const TUNE_IDS = TUNES.map((t) => t.id) as [TuneId, ...TuneId[]];

function band(ctx: BaseAudioContext, out: AudioNode) {
  // A gentle limiter keeps drums and melody together from clipping.
  const master = ctx.createDynamicsCompressor();
  master.threshold.value = -14;
  master.ratio.value = 6;
  master.connect(out);
  const echo = ctx.createDelay(1);
  echo.delayTime.value = 0.31;
  const fb = ctx.createGain();
  fb.gain.value = 0.3;
  const wet = ctx.createGain();
  wet.gain.value = 0.35;
  echo.connect(fb).connect(echo);
  echo.connect(wet).connect(master);

  const noise = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
  const nd = noise.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

  const pluck = (f: number, at: number, len: number, vol: number, bright = 1) => {
    for (const [m, v, type] of [[1, vol, "triangle"], [2, vol * 0.3 * bright, "sine"], [3.01, vol * 0.12 * bright, "sine"], [5.02, vol * 0.05 * bright, "sine"]] as const) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.value = f * m;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(v, at + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, at + len / m ** 0.5);
      o.connect(g);
      g.connect(master);
      g.connect(echo);
      o.start(at);
      o.stop(at + len + 0.05);
    }
  };
  const wind = (f: number, from: number, at: number, len: number, reed: boolean) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = reed ? "sawtooth" : "sine";
    // Glide in from the last note: the meend that makes a phrase sound Indian.
    o.frequency.setValueAtTime(from, at);
    o.frequency.exponentialRampToValueAtTime(f, at + Math.min(0.09, len / 3));
    const vib = ctx.createOscillator();
    const depth = ctx.createGain();
    vib.frequency.value = reed ? 5.6 : 4.8;
    depth.gain.setValueAtTime(0, at);
    depth.gain.linearRampToValueAtTime(f * (reed ? 0.009 : 0.006), at + len * 0.7);
    vib.connect(depth).connect(o.frequency);
    const vol = reed ? 0.62 : 0.15;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.05);
    g.gain.setValueAtTime(vol * 0.85, at + Math.max(0.06, len - 0.09));
    g.gain.linearRampToValueAtTime(0.0001, at + len + 0.03);
    if (reed) {
      // Two resonances give the nasal colour of a double reed.
      for (const [hz, q, v] of [[850, 1.1, 0.9], [2300, 2.4, 0.45]] as const) {
        const b = ctx.createBiquadFilter();
        b.type = "bandpass"; b.frequency.value = hz; b.Q.value = q;
        const gg = ctx.createGain(); gg.gain.value = v;
        o.connect(b).connect(gg).connect(g);
      }
    } else {
      o.connect(g);
      const o2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      o2.frequency.value = f * 2; g2.gain.value = 0.16;
      o2.connect(g2).connect(g); o2.start(at); o2.stop(at + len + 0.05);
      const n = ctx.createBufferSource();
      n.buffer = noise; n.loop = true;
      const b = ctx.createBiquadFilter(); b.type = "bandpass"; b.frequency.value = f * 2; b.Q.value = 3;
      const ng = ctx.createGain(); ng.gain.value = 0.09;
      n.connect(b).connect(ng).connect(g); n.start(at); n.stop(at + len + 0.05);
    }
    g.connect(master);
    g.connect(echo);
    for (const x of [o, vib]) { x.start(at); x.stop(at + len + 0.05); }
  };
  const drum = (hz: number, drop: number, at: number, len: number, vol: number) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(hz, at);
    o.frequency.exponentialRampToValueAtTime(hz * drop, at + len * 0.6);
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    o.connect(g).connect(master);
    o.start(at);
    o.stop(at + len + 0.02);
  };
  const tick = (hz: number, at: number, len: number, vol: number) => {
    const n = ctx.createBufferSource();
    const b = ctx.createBiquadFilter();
    const g = ctx.createGain();
    n.buffer = noise; b.type = "bandpass"; b.frequency.value = hz; b.Q.value = 1.4;
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    n.connect(b).connect(g).connect(master);
    n.start(at);
    n.stop(at + len);
  };
  return { pluck, wind, drum, tick };
}

/** Patterns per half-beat: b bass, t treble tap, j jingle, s sticks, . rest */
const PATTERNS: Record<Beat, string> = {
  none: "", keherwa: "b.t.t.b.", dhol: "b.tbt.t.b.tbt.tt", lezim: "bjj.bjjjbjj.tjtj", thavil: "bttbt.ttb.tbtttt", garba: "b.t.s.b.t.s.", maand: "b..t..b.t.t.",
};

/** Schedules one line of the tune and returns how long it lasts. */
function playLine(kit: ReturnType<typeof band>, t: Tune, bar: number, start: number) {
  const line = t.lines[bar % t.lines.length];
  const hz = (s: number) => t.sa * 2 ** (s / 12);
  const beats = line.reduce((n, [, b]) => n + b, 0);
  // Drone: Pa, Sa, Sa, low Sa.
  [-5, 0, 0, -12].forEach((s, i) => kit.pluck(hz(s - 12), start + (i * beats * t.beat) / 4, 3, i === 3 ? 0.11 : 0.06, 0.6));
  let at = start;
  let prev = hz(line[0][0] ?? 0);
  for (const [s, b] of line) {
    const len = b * t.beat;
    if (s !== null) {
      const f = hz(s);
      if (t.voice === "pluck") kit.pluck(f, at, 1.8, 0.34);
      else if (t.voice === "tumbi") { kit.pluck(f * 2, at, 0.28, 0.17, 2.2); kit.pluck(f * 2, at + t.beat / 2, 0.2, 0.08, 2.2); }
      else kit.wind(f, prev, at, len * 0.96, t.voice === "reed");
      prev = f;
    }
    at += len;
  }
  const p = PATTERNS[t.rhythm];
  const v = t.rhythm === "dhol" ? 1 : t.rhythm === "keherwa" || t.rhythm === "maand" ? 0.55 : 0.75;
  for (let i = 0; p && i < beats * 2; i++) {
    const c = p[i % p.length];
    const when = start + (i * t.beat) / 2;
    if (c === "b") { kit.drum(105, 0.55, when, 0.34, 0.5 * v); kit.tick(300, when, 0.03, 0.2 * v); }
    if (c === "t") { kit.drum(t.rhythm === "dhol" ? 340 : 430, 0.92, when, 0.12, 0.2 * v); kit.tick(2200, when, 0.035, 0.3 * v); }
    if (c === "j") kit.tick(6800, when, 0.09, 0.2 * v);
    if (c === "s") { kit.tick(3100, when, 0.05, 0.6 * v); kit.drum(1500, 0.9, when, 0.04, 0.12); }
  }
  return beats * t.beat;
}

export function playTune(ctx: BaseAudioContext, out: AudioNode, id: TuneId, seconds = Infinity): () => void {
  const t: Tune = TUNES.find((x) => x.id === id) ?? TUNES[0];
  const fade = ctx.createGain();
  fade.gain.setValueAtTime(0.0001, ctx.currentTime);
  fade.gain.linearRampToValueAtTime(0.85, ctx.currentTime + 1.2);
  fade.connect(out);
  const kit = band(ctx, fade);
  let bar = 0;
  let next = ctx.currentTime + 0.12;
  const schedule = (until: number) => { while (next < until) next += playLine(kit, t, bar++, next); };
  if (seconds !== Infinity) { schedule(seconds); return () => {}; }
  schedule(ctx.currentTime + 1.2);
  const timer = setInterval(() => schedule(ctx.currentTime + 1.2), 250);
  return () => {
    clearInterval(timer);
    fade.gain.cancelScheduledValues(ctx.currentTime);
    fade.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    setTimeout(() => fade.disconnect(), 900);
  };
}
