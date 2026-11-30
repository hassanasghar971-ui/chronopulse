import { isAmbientId, type AmbientId } from "@/lib/ambient";

export type Phase = "focus" | "short" | "long";
export type Tr = (key: string, fallback: string) => string;

export type PomoPrefs = {
  focus: number; // minutes
  short: number;
  long: number;
  rounds: number;
  autoNext: boolean;
  preset: string; // preset id or "custom"
  ambient: AmbientId;
  volume: number; // 0..1
  chime: boolean;
  speak: boolean;
  notify: boolean;
};

/** left = ms remaining while paused, endsAt = absolute timestamp while running. */
export type PomoSession = {
  phase: Phase;
  round: number;
  running: boolean;
  endsAt: number;
  left: number;
};

export type PomoStats = { day: string; count: number };

export type PomoPreset = {
  id: string;
  label: string;
  focus: number;
  short: number;
  long: number;
  rounds: number;
};

export const POMO_PRESETS: PomoPreset[] = [
  { id: "classic", label: "Classic 25/5", focus: 25, short: 5, long: 15, rounds: 4 },
  { id: "deep", label: "Deep work 50/10", focus: 50, short: 10, long: 30, rounds: 3 },
  { id: "quick", label: "Quick 15/3", focus: 15, short: 3, long: 10, rounds: 4 },
  { id: "study", label: "Study 45/15", focus: 45, short: 15, long: 30, rounds: 3 },
  { id: "ultra", label: "Ultra 90/20", focus: 90, short: 20, long: 30, rounds: 2 },
];

export const LIMITS = {
  focus: { min: 1, max: 180 },
  short: { min: 1, max: 60 },
  long: { min: 1, max: 90 },
  rounds: { min: 1, max: 12 },
} as const;

export const DEFAULT_PREFS: PomoPrefs = {
  focus: 25,
  short: 5,
  long: 15,
  rounds: 4,
  autoNext: true,
  preset: "classic",
  ambient: "off",
  volume: 0.5,
  chime: true,
  speak: false,
  notify: false,
};

export const phaseMs = (p: Pick<PomoPrefs, "focus" | "short" | "long">, phase: Phase): number =>
  p[phase] * 60_000;

export function freshSession(p: PomoPrefs, phase: Phase = "focus", round = 1): PomoSession {
  return { phase, round, running: false, endsAt: 0, left: phaseMs(p, phase) };
}

export const INITIAL_SESSION: PomoSession = freshSession(DEFAULT_PREFS);
export const EMPTY_STATS: PomoStats = { day: "", count: 0 };

const clampN = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.round(n)));
const numIn = (v: unknown, lo: number, hi: number, d: number) =>
  typeof v === "number" && Number.isFinite(v) ? clampN(v, lo, hi) : d;
const boolOr = (v: unknown, d: boolean) => (typeof v === "boolean" ? v : d);
const asRecord = (raw: unknown): Record<string, unknown> =>
  raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};

export function sanitizePrefs(raw: unknown): PomoPrefs {
  const r = asRecord(raw);
  const d = DEFAULT_PREFS;
  return {
    focus: numIn(r.focus, LIMITS.focus.min, LIMITS.focus.max, d.focus),
    short: numIn(r.short, LIMITS.short.min, LIMITS.short.max, d.short),
    long: numIn(r.long, LIMITS.long.min, LIMITS.long.max, d.long),
    rounds: numIn(r.rounds, LIMITS.rounds.min, LIMITS.rounds.max, d.rounds),
    autoNext: boolOr(r.autoNext, d.autoNext),
    preset: typeof r.preset === "string" ? r.preset : d.preset,
    ambient: isAmbientId(r.ambient) ? r.ambient : d.ambient,
    volume:
      typeof r.volume === "number" && Number.isFinite(r.volume)
        ? Math.min(1, Math.max(0, r.volume))
        : d.volume,
    chime: boolOr(r.chime, d.chime),
    speak: boolOr(r.speak, d.speak),
    notify: boolOr(r.notify, d.notify),
  };
}

export function sanitizeSession(raw: unknown): PomoSession {
  const r = asRecord(raw);
  const phase: Phase =
    r.phase === "short" || r.phase === "long" || r.phase === "focus" ? r.phase : "focus";
  const maxMs = LIMITS.focus.max * 60_000;
  const left =
    typeof r.left === "number" && Number.isFinite(r.left)
      ? Math.min(maxMs, Math.max(0, r.left))
      : INITIAL_SESSION.left;
  const endsAt = typeof r.endsAt === "number" && Number.isFinite(r.endsAt) ? Math.max(0, r.endsAt) : 0;
  const running = r.running === true && endsAt > 0;
  return {
    phase,
    round: numIn(r.round, 1, LIMITS.rounds.max, 1),
    running,
    endsAt: running ? endsAt : 0,
    left,
  };
}

export function sanitizeStats(raw: unknown): PomoStats {
  const r = asRecord(raw);
  return {
    day: typeof r.day === "string" ? r.day : "",
    count: numIn(r.count, 0, 9999, 0),
  };
}

export function nextStep(
  p: Pick<PomoPrefs, "rounds">,
  phase: Phase,
  round: number,
): { phase: Phase; round: number; cycleDone: boolean } {
  if (phase === "focus") {
    return round >= p.rounds
      ? { phase: "long", round, cycleDone: false }
      : { phase: "short", round, cycleDone: false };
  }
  if (phase === "short") {
    return { phase: "focus", round: Math.min(round + 1, p.rounds), cycleDone: false };
  }
  return { phase: "focus", round: 1, cycleDone: true };
}

export function formatMmSs(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(s / 60);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(m)}:${p(s % 60)}`;
}

export function localDay(d: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
