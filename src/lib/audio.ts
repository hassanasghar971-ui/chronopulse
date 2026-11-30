// Web Audio engine: 5 synthesized alarm sounds, fade-in, unlock helper + Web Speech helpers.
// Koi audio file nahi: sab kuch oscillators se generate hota hai.

export type SoundId = "bell" | "beep" | "chime" | "soft" | "radar";

export const SOUNDS = [
  { id: "bell", key: "snd.bell" },
  { id: "beep", key: "snd.beep" },
  { id: "chime", key: "snd.chime" },
  { id: "soft", key: "snd.soft" },
  { id: "radar", key: "snd.radar" },
] as const;

export function isSoundId(v: unknown): v is SoundId {
  return SOUNDS.some((s) => s.id === v);
}

/** Gradual fade-in ka default time. */
export const FADE_IN_MS = 20_000;

let ctx: AudioContext | null = null;

export function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  return ctx;
}

export type AudioStatus = "unsupported" | "running" | "blocked";

/** "blocked" = suspended/interrupted: user ko ek tap chahiye. */
export function audioStatus(): AudioStatus {
  const c = getCtx();
  if (!c) return "unsupported";
  return c.state === "running" ? "running" : "blocked";
}

/* ------------------------------------------------------------------ */
/* Speech                                                              */
/* ------------------------------------------------------------------ */

export function speechSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined"
  );
}

/** App language -> BCP-47 voice language. */
export const SPEECH_LANG: Record<string, string> = {
  en: "en-US",
  ur: "ur-PK",
  ar: "ar-SA",
  es: "es-ES",
  hi: "hi-IN",
  fr: "fr-FR",
  pt: "pt-BR",
  bn: "bn-BD",
  zh: "zh-CN",
  ru: "ru-RU",
  ko: "ko-KR",
  id: "id-ID",
};

export type SpeakOpts = { volume?: number; rate?: number; pitch?: number };

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

let speechPrimed = false;
/** Chrome/Safari speech ko bhi user gesture chahiye; gesture ke andar silent utterance se unlock. */
function primeSpeech() {
  if (speechPrimed || !speechSupported()) return;
  speechPrimed = true;
  try {
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    window.speechSynthesis.speak(u);
  } catch {
    /* ignore */
  }
}

export function speak(text: string, lang: string, opts: SpeakOpts = {}): boolean {
  if (!speechSupported() || !text.trim()) return false;
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = SPEECH_LANG[lang] ?? lang;
    u.rate = opts.rate ?? 0.95;
    u.pitch = opts.pitch ?? 1;
    u.volume = clamp01(opts.volume ?? 1);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
    return true;
  } catch {
    return false;
  }
}

export function cancelSpeech() {
  if (!speechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    /* ignore */
  }
}

/** Phrase ko har `everyMs` par dohraata hai (ringing alarm ke liye). Returns stop(). */
export function startSpeechLoop(text: string, lang: string, everyMs = 12_000, opts: SpeakOpts = {}): () => void {
  if (!speechSupported() || !text.trim()) return () => {};
  let stopped = false;
  speak(text, lang, opts);
  const iv = window.setInterval(() => {
    if (!stopped) speak(text, lang, opts);
  }, Math.max(4000, everyMs));
  return () => {
    stopped = true;
    window.clearInterval(iv);
    cancelSpeech();
  };
}

/* ------------------------------------------------------------------ */
/* Unlock                                                              */
/* ------------------------------------------------------------------ */

/**
 * Browser autoplay policy: user gesture ke andar call karo.
 * - AudioContext resume
 * - iOS Safari: 1-sample silent buffer
 * - Speech priming
 */
export async function unlockAudio(): Promise<boolean> {
  const c = getCtx();
  if (!c) return false;
  const resumed = c.state !== "running" ? c.resume().catch(() => {}) : Promise.resolve();
  try {
    const src = c.createBufferSource();
    src.buffer = c.createBuffer(1, 1, 22050);
    src.connect(c.destination);
    src.start(0);
  } catch {
    /* ignore */
  }
  primeSpeech();
  await resumed;
  return c.state === "running";
}

/* ------------------------------------------------------------------ */
/* Sounds                                                              */
/* ------------------------------------------------------------------ */

function tone(
  c: AudioContext,
  out: AudioNode,
  t: number,
  freq: number,
  dur: number,
  type: OscillatorType,
  peak: number,
  attack = 0.01
) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(out);
  o.start(t);
  o.stop(t + dur + 0.05);
}

type Cycle = (c: AudioContext, out: AudioNode, t: number) => number;

const CYCLES: Record<SoundId, Cycle> = {
  bell: (c, out, t) => {
    const partials: [number, number, number][] = [
      [1, 0.5, 2.4],
      [2.76, 0.28, 1.6],
      [5.4, 0.14, 0.9],
      [8.93, 0.07, 0.5],
    ];
    [0, 1.1].forEach((off) =>
      partials.forEach(([r, g, d]) => tone(c, out, t + off, 660 * r, d, "sine", g, 0.004))
    );
    return 2.6;
  },
  beep: (c, out, t) => {
    for (let i = 0; i < 4; i++) tone(c, out, t + i * 0.28, 1046.5, 0.14, "square", 0.16, 0.005);
    return 1.6;
  },
  chime: (c, out, t) => {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      tone(c, out, t + i * 0.22, f, 1.6, "sine", 0.4, 0.01);
      tone(c, out, t + i * 0.22, f * 2, 1.0, "triangle", 0.08, 0.01);
    });
    return 3.0;
  },
  soft: (c, out, t) => {
    [440, 554.37, 659.25].forEach((f, i) => tone(c, out, t + i * 0.7, f, 2.6, "sine", 0.3, 0.5));
    return 5;
  },
  radar: (c, out, t) => {
    for (let i = 0; i < 3; i++) {
      const s = t + i * 0.7;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(500, s);
      o.frequency.exponentialRampToValueAtTime(1500, s + 0.5);
      g.gain.setValueAtTime(0.0001, s);
      g.gain.exponentialRampToValueAtTime(0.22, s + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, s + 0.55);
      o.connect(g);
      g.connect(out);
      o.start(s);
      o.stop(s + 0.6);
    }
    return 2.4;
  },
};

export type StartOpts = {
  /** > 0 ho to volume 0 se target tak itne ms mein badhta hai. */
  fadeInMs?: number;
};

/**
 * Sound start karta hai. loop=true => stop() call hone tak repeat.
 * Future cycles audio-clock par 3 sec aage schedule hote hain, taaki
 * background tab ki timer throttling se gap na aaye.
 */
export function startSound(id: SoundId, volume: number, loop: boolean, opts: StartOpts = {}): () => void {
  const c = getCtx();
  if (!c) return () => {};
  if (c.state !== "running") void c.resume();

  const target = clamp01(volume);
  const master = c.createGain();
  const fade = opts.fadeInMs ?? 0;
  if (fade > 0 && target > 0) {
    master.gain.setValueAtTime(0, c.currentTime);
    master.gain.linearRampToValueAtTime(target, c.currentTime + fade / 1000);
  } else {
    master.gain.value = target;
  }
  master.connect(c.destination);

  let stopped = false;
  let timer: number | undefined;
  let next = c.currentTime + 0.03;

  const pump = () => {
    if (stopped) return;
    if (!loop) {
      CYCLES[id](c, master, next);
      return;
    }
    while (next < c.currentTime + 3) next += CYCLES[id](c, master, next);
    timer = window.setTimeout(pump, 1000);
  };
  pump();

  return () => {
    if (stopped) return;
    stopped = true;
    if (timer) window.clearTimeout(timer);
    const now = c.currentTime;
    const cur = master.gain.value; // fade beech mein ho to wahin se smooth down
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(cur, now);
    master.gain.setTargetAtTime(0, now, 0.03);
    window.setTimeout(() => master.disconnect(), 400);
  };
}
