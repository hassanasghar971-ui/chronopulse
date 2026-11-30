/**
 * Pomodoro ambient sounds + end-of-session chime (pure Web Audio, no files).
 * Uses its own AudioContext, which is created/resumed from a user click.
 */

export type AmbientId = "off" | "rain" | "white";
export const AMBIENT_IDS: AmbientId[] = ["rain", "white", "off"];

export function isAmbientId(v: unknown): v is AmbientId {
  return v === "off" || v === "rain" || v === "white";
}

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };

let ctx: AudioContext | null = null;

function ensureCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (ctx && ctx.state !== "closed") return ctx;
  const AC = window.AudioContext || (window as WebkitWindow).webkitAudioContext;
  if (!AC) return null;
  try {
    ctx = new AC();
  } catch {
    ctx = null;
  }
  return ctx;
}

/** Call this inside a click handler (Start / Test) so autoplay rules are satisfied. */
export function resumeAmbientCtx(): void {
  const c = ensureCtx();
  if (c && c.state === "suspended") c.resume().catch(() => undefined);
}

function noiseBuffer(c: AudioContext, kind: "white" | "brown"): AudioBuffer {
  const len = Math.floor(c.sampleRate * 2);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (kind === "white") {
      data[i] = w;
    } else {
      last = (last + 0.02 * w) / 1.02;
      data[i] = last * 3.5;
    }
  }
  return buf;
}

export type AmbientHandle = {
  setVolume: (v: number) => void;
  stop: () => void;
};

const LEVEL: Record<Exclude<AmbientId, "off">, number> = { rain: 0.7, white: 0.3 };
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function startAmbient(id: AmbientId, volume: number): AmbientHandle | null {
  if (id === "off") return null;
  const c = ensureCtx();
  if (!c) return null;
  if (c.state === "suspended") c.resume().catch(() => undefined);

  const level = LEVEL[id];
  const master = c.createGain();
  master.gain.value = 0;
  master.connect(c.destination);

  const nodes: AudioNode[] = [master];
  const sources: AudioScheduledSourceNode[] = [];

  const addLayer = (
    kind: "white" | "brown",
    chain: [BiquadFilterType, number][],
    gainValue: number,
  ): GainNode => {
    const src = c.createBufferSource();
    src.buffer = noiseBuffer(c, kind);
    src.loop = true;
    let prev: AudioNode = src;
    for (const [type, freq] of chain) {
      const f = c.createBiquadFilter();
      f.type = type;
      f.frequency.value = freq;
      prev.connect(f);
      prev = f;
      nodes.push(f);
    }
    const g = c.createGain();
    g.gain.value = gainValue;
    prev.connect(g);
    g.connect(master);
    src.start();
    sources.push(src);
    nodes.push(g);
    return g;
  };

  if (id === "rain") {
    const hiss = addLayer("white", [["highpass", 1400], ["lowpass", 7000]], 0.35);
    addLayer("brown", [["lowpass", 900]], 0.9);
    // slow shimmer so it does not sound like a flat hiss
    const lfo = c.createOscillator();
    lfo.frequency.value = 0.18;
    const depth = c.createGain();
    depth.gain.value = 0.12;
    lfo.connect(depth);
    depth.connect(hiss.gain);
    lfo.start();
    sources.push(lfo);
    nodes.push(depth);
  } else {
    addLayer("white", [["lowpass", 9000]], 1);
  }

  // gentle fade-in (~2s)
  master.gain.setTargetAtTime(clamp01(volume) * level, c.currentTime, 0.6);

  let stopped = false;
  return {
    setVolume(v: number) {
      if (stopped) return;
      master.gain.setTargetAtTime(clamp01(v) * level, c.currentTime, 0.1);
    },
    stop() {
      if (stopped) return;
      stopped = true;
      master.gain.cancelScheduledValues(c.currentTime);
      master.gain.setTargetAtTime(0, c.currentTime, 0.12);
      window.setTimeout(() => {
        sources.forEach((s) => {
          try {
            s.stop();
          } catch {
            /* already stopped */
          }
        });
        nodes.forEach((n) => {
          try {
            n.disconnect();
          } catch {
            /* ignore */
          }
        });
      }, 700);
    },
  };
}

/** Short 4-note chime used at the end of a Pomodoro phase. */
export function playChime(volume = 0.6): void {
  const c = ensureCtx();
  if (!c) return;
  if (c.state === "suspended") c.resume().catch(() => undefined);
  const vol = clamp01(volume);
  const t0 = c.currentTime + 0.05;
  [659.25, 783.99, 987.77, 1318.51].forEach((freq, i) => {
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    const start = t0 + i * 0.22;
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(0.35 * vol + 0.0001, start + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, start + 0.9);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(start);
    osc.stop(start + 1);
  });
}
