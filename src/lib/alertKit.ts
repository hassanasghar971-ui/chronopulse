"use client";

import {
  FADE_IN_MS,
  SOUNDS,
  cancelSpeech,
  isSoundId,
  speak,
  speechSupported,
  startSound,
  startSpeechLoop,
  type SoundId,
} from "@/lib/audio";

export type SpeakLang = Parameters<typeof speak>[1];
export const asSpeakLang = (lang: string) => lang as unknown as SpeakLang;

export interface SoundOption {
  id: SoundId;
  label: string;
}

function labelOf(v: unknown, fallback: string): string {
  let out = fallback;
  if (typeof v === "string") out = v;
  else if (v && typeof v === "object") {
    const o = v as { label?: unknown; name?: unknown };
    if (typeof o.label === "string") out = o.label;
    else if (typeof o.name === "string") out = o.name;
  }
  return out.charAt(0).toUpperCase() + out.slice(1);
}

/** Works whether SOUNDS is an array of strings/objects or a record. */
export function soundOptions(): SoundOption[] {
  const raw = SOUNDS as unknown;
  const out: SoundOption[] = [];
  if (Array.isArray(raw)) {
    for (const item of raw) {
      const id = typeof item === "string" ? item : (item as { id?: unknown } | null)?.id;
      if (typeof id === "string" && isSoundId(id)) {
        out.push({ id: id as SoundId, label: labelOf(item, id) });
      }
    }
  } else if (raw && typeof raw === "object") {
    for (const [id, v] of Object.entries(raw as Record<string, unknown>)) {
      if (isSoundId(id)) out.push({ id: id as SoundId, label: labelOf(v, id) });
    }
  }
  return out;
}

export const DEFAULT_SOUND: SoundId = soundOptions()[0]?.id ?? ("beep" as SoundId);

export function fill(text: string, vars: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

export function ringsInText(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

function vibrate(pattern: number | number[]) {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(pattern);
  } catch {
    /* vibration is optional */
  }
}

export interface AlertOptions {
  sound: SoundId;
  volume: number; // 0..1
  fade: boolean;
  speakText?: string;
  lang: string;
}

/** Looping sound (+ optional repeating speech). Returns stop(). */
export function startAlert(o: AlertOptions): () => void {
  const stopSound = startSound(
    o.sound,
    o.volume,
    true,
    o.fade ? { fadeInMs: FADE_IN_MS } : undefined,
  );
  let stopSpeech: (() => void) | null = null;
  if (o.speakText && speechSupported()) {
    const loop = startSpeechLoop as unknown as (
      text: string,
      lang: SpeakLang,
      everyMs: number,
      opts: object,
    ) => () => void;
    stopSpeech = loop(o.speakText, asSpeakLang(o.lang), 12000, {});
  }
  vibrate([400, 200, 400, 200, 400]);
  return () => {
    stopSound();
    stopSpeech?.();
    cancelSpeech();
    vibrate(0);
  };
}

/** Countdown end: reuses the user's alarm sound/volume, auto-stops. */
export function playCountdownEnd(maxMs = 10000): () => void {
  let sound: SoundId = DEFAULT_SOUND;
  let volume = 0.8;
  try {
    const raw = JSON.parse(localStorage.getItem("cp:alarm:v2") ?? "null") as {
      sound?: unknown;
      volume?: unknown;
    } | null;
    if (raw && typeof raw.sound === "string" && isSoundId(raw.sound)) sound = raw.sound as SoundId;
    if (raw && typeof raw.volume === "number") volume = Math.min(1, Math.max(0, raw.volume));
  } catch {
    /* use defaults */
  }
  const stop = startSound(sound, volume, true);
  vibrate([300, 150, 300]);
  const t = window.setTimeout(stop, maxMs);
  return () => {
    window.clearTimeout(t);
    stop();
  };
}
