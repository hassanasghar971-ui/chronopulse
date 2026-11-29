export const pad2 = (n: number) => String(n).padStart(2, "0");

export const FIELD =
  "w-full rounded-lg border border-line bg-surface px-3 py-2 text-ink outline-none focus:border-accent";

export function clampInt(v: unknown, min: number, max: number): number {
  const n = Math.floor(Number(v));
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

/* ---------- Alarm time helpers ---------- */

export type Ampm = "AM" | "PM";

export function to24(h12: number, ampm: Ampm): number {
  const h = h12 % 12;
  return ampm === "PM" ? h + 12 : h;
}

export function from24(h24: number): { h12: number; ampm: Ampm } {
  return { h12: h24 % 12 === 0 ? 12 : h24 % 12, ampm: h24 >= 12 ? "PM" : "AM" };
}

export function formatHM(h24: number, minute: number, hour12: boolean): { main: string; suffix: string } {
  if (hour12) {
    const { h12, ampm } = from24(h24);
    return { main: `${pad2(h12)}:${pad2(minute)}`, suffix: ampm };
  }
  return { main: `${pad2(h24)}:${pad2(minute)}`, suffix: "" };
}

export function formatHMText(h24: number, minute: number, hour12: boolean): string {
  const f = formatHM(h24, minute, hour12);
  return f.suffix ? `${f.main} ${f.suffix}` : f.main;
}

/** Agli baar ye local time kab aayega (DST-safe). */
export function nextRing(h24: number, minute: number, from: number): number {
  const d = new Date(from);
  d.setHours(h24, minute, 0, 0);
  if (d.getTime() <= from) {
    d.setDate(d.getDate() + 1);
    d.setHours(h24, minute, 0, 0);
  }
  return d.getTime();
}

/** "7h 20m" (ceil, taaki 23:40 par 07:00 alarm "7h 20m" dikhe). */
export function ringsHm(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 60000));
  return `${Math.floor(total / 60)}h ${total % 60}m`;
}

/* ---------- Alarm preset pages (/alarm/[time]) ---------- */

export type AlarmPreset = {
  slug: string;
  h12: number;
  minute: number;
  ampm: Ampm;
  h24: number;
  label: string; // "7:30 AM"
};

const AM_TIMES: [number, number][] = [
  [12, 0], [1, 0], [2, 0], [3, 0], [4, 0], [4, 30], [5, 0], [5, 30], [6, 0],
  [6, 30], [7, 0], [7, 30], [8, 0], [8, 30], [9, 0], [10, 0], [11, 0],
];
const PM_TIMES: [number, number][] = [
  [12, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0], [8, 0], [9, 0], [10, 0], [11, 0],
];

function makePreset(h12: number, minute: number, ampm: Ampm): AlarmPreset {
  const slug = `${h12}${minute ? `-${pad2(minute)}` : ""}-${ampm.toLowerCase()}`;
  return { slug, h12, minute, ampm, h24: to24(h12, ampm), label: `${h12}:${pad2(minute)} ${ampm}` };
}

export const ALARM_PRESETS: AlarmPreset[] = [
  ...AM_TIMES.map(([h, m]) => makePreset(h, m, "AM")),
  ...PM_TIMES.map(([h, m]) => makePreset(h, m, "PM")),
];

export const ALARM_BY_SLUG: Record<string, AlarmPreset> = Object.fromEntries(
  ALARM_PRESETS.map((p) => [p.slug, p])
);

export const ALARM_SORTED: AlarmPreset[] = [...ALARM_PRESETS].sort(
  (a, b) => a.h24 * 60 + a.minute - (b.h24 * 60 + b.minute)
);

export function nearbyAlarms(slug: string): AlarmPreset[] {
  const i = ALARM_SORTED.findIndex((p) => p.slug === slug);
  if (i < 0) return [];
  const n = ALARM_SORTED.length;
  return [-2, -1, 1, 2].map((d) => ALARM_SORTED[(i + d + n) % n]);
}

export function dayPart(h24: number): string {
  if (h24 < 4) return "the middle of the night";
  if (h24 < 6) return "the hours before sunrise";
  if (h24 < 9) return "early morning";
  if (h24 < 12) return "mid-morning";
  if (h24 < 14) return "around midday";
  if (h24 < 17) return "the afternoon";
  if (h24 < 21) return "the evening";
  return "late at night";
}

/** 90-min sleep cycles + 15 min to fall asleep. */
export function bedtimes(h24: number, minute: number) {
  return [6, 5, 4].map((cycles) => {
    const total = cycles * 90 + 15;
    const mins = (((h24 * 60 + minute - total) % 1440) + 1440) % 1440;
    return { cycles, hours: cycles * 1.5, h24: Math.floor(mins / 60), minute: mins % 60 };
  });
}

/* ---------- Timer helpers ---------- */

export const TIMER_PRESETS = [60, 180, 300, 600, 900, 1200, 1500, 1800, 2700, 3600];
export const TIMER_DURATIONS = [30, 60, 120, 180, 300, 600, 900, 1200, 1500, 1800, 2700, 3600, 5400, 7200];

export function timerSlug(sec: number): string {
  if (sec % 3600 === 0) {
    const h = sec / 3600;
    return `${h}-${h === 1 ? "hour" : "hours"}`;
  }
  if (sec % 60 === 0) {
    const m = sec / 60;
    return `${m}-${m === 1 ? "minute" : "minutes"}`;
  }
  return `${sec}-${sec === 1 ? "second" : "seconds"}`;
}

export function parseTimerSlug(slug: string): number | null {
  const hit = TIMER_DURATIONS.find((s) => timerSlug(s) === slug);
  return hit ?? null;
}

export function durationLabel(sec: number): string {
  if (sec % 3600 === 0) {
    const h = sec / 3600;
    return `${h} ${h === 1 ? "hour" : "hours"}`;
  }
  if (sec % 60 === 0) {
    const m = sec / 60;
    return `${m} ${m === 1 ? "minute" : "minutes"}`;
  }
  return `${sec} ${sec === 1 ? "second" : "seconds"}`;
}

export function toHms(sec: number) {
  return { h: Math.floor(sec / 3600), m: Math.floor((sec % 3600) / 60), s: sec % 60 };
}

export function formatCountdown(sec: number): string {
  const { h, m, s } = toHms(Math.max(0, sec));
  return h > 0 ? `${h}:${pad2(m)}:${pad2(s)}` : `${pad2(m)}:${pad2(s)}`;
}

/* ---------- Stopwatch helpers ---------- */

export type Precision = 1 | 2 | 3;

export function formatElapsed(ms: number, precision: Precision) {
  const t = Math.max(0, Math.floor(ms));
  const frac = String(t % 1000).padStart(3, "0").slice(0, precision);
  const secs = Math.floor(t / 1000);
  return {
    days: Math.floor(secs / 86400),
    hms: `${pad2(Math.floor(secs / 3600) % 24)}:${pad2(Math.floor(secs / 60) % 60)}:${pad2(secs % 60)}`,
    frac,
  };
}

export function elapsedText(ms: number, precision: Precision): string {
  const e = formatElapsed(ms, precision);
  return `${e.days ? `${e.days}d ` : ""}${e.hms}.${e.frac}`;
}
