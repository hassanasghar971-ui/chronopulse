import { CITIES, getCity } from "@/data/cities";
import { offsetMinutes } from "@/lib/clockUtils";

export const MAX_ZONES = 8;
export const UTC_ID = "utc";
const MIN = 60_000;

export type ZoneInfo = { id: string; tz: string; label: string; sub: string };

export function validTz(tz: string): boolean {
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

const tzCityName = (tz: string) => (tz.split("/").pop() ?? tz).replace(/_/g, " ");

/** A zone id is a city slug, "utc", or a valid IANA name like "Europe/London". */
export function resolveZone(id: string): ZoneInfo | null {
  if (id === UTC_ID) return { id, tz: "UTC", label: "UTC", sub: "Coordinated Universal Time" };
  const c = getCity(id);
  if (c) return { id, tz: c.tz, label: c.city, sub: c.country };
  if (id.includes("/") && validTz(id)) {
    const hit = CITIES.find((x) => x.tz === id);
    return hit
      ? { id, tz: id, label: hit.city, sub: hit.country }
      : { id, tz: id, label: tzCityName(id), sub: id };
  }
  return null;
}

export function sanitizeZones(list: unknown): string[] {
  if (!Array.isArray(list)) return [];
  const out: string[] = [];
  for (const v of list) {
    if (typeof v !== "string") continue;
    const id = v.trim();
    if (id && !out.includes(id) && resolveZone(id)) out.push(id);
    if (out.length >= MAX_ZONES) break;
  }
  return out;
}

export const parseZoneParam = (s: string | null): string[] =>
  sanitizeZones(s ? s.split(",") : []);

export type ConverterState = {
  zones: string[];
  base: string;
  workStart: number; // 0..23
  workEnd: number; // 1..24
};

export const DEFAULT_ZONES = ["Europe/London", "America/New_York", "karachi"];

export const DEFAULT_CONVERTER: ConverterState = {
  zones: DEFAULT_ZONES,
  base: DEFAULT_ZONES[0],
  workStart: 9,
  workEnd: 17,
};

const intIn = (v: unknown, lo: number, hi: number, d: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : d;

export function sanitizeConverterState(raw: unknown): ConverterState {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  let zones = sanitizeZones(r.zones);
  if (!zones.length) zones = [...DEFAULT_ZONES];
  const base = typeof r.base === "string" && zones.includes(r.base) ? r.base : zones[0];
  let workStart = intIn(r.workStart, 0, 23, 9);
  let workEnd = intIn(r.workEnd, 1, 24, 17);
  if (workEnd <= workStart) {
    workStart = 9;
    workEnd = 17;
  }
  return { zones, base, workStart, workEnd };
}

export type ConverterPreset = { id: string; label: string; zones: string[] };

export const CONVERTER_PRESETS: ConverterPreset[] = [
  { id: "pkukus", label: "Pakistan · UK · US East", zones: ["karachi", "Europe/London", "America/New_York"] },
  { id: "gulf", label: "Gulf · Pakistan · UK", zones: ["Asia/Dubai", "karachi", "Europe/London"] },
  { id: "uscoasts", label: "US coast to coast", zones: ["America/Los_Angeles", "America/Chicago", "America/New_York"] },
  { id: "europe", label: "Europe hubs", zones: ["Europe/London", "Europe/Paris", "Europe/Moscow"] },
  { id: "apac", label: "Asia-Pacific", zones: ["Asia/Singapore", "Asia/Tokyo", "Australia/Sydney"] },
  { id: "remote", label: "Remote team", zones: ["America/Los_Angeles", "Europe/London", "Asia/Kolkata", "Asia/Tokyo"] },
];

/* ---------- time maths (Intl-based, DST-aware) ---------- */

export function localMinutes(ms: number, tz: string): number {
  const local = ms + offsetMinutes(ms, tz) * MIN;
  const m = Math.floor(local / MIN) % 1440;
  return m < 0 ? m + 1440 : m;
}

export function localDayNumber(ms: number, tz: string): number {
  return Math.floor((ms + offsetMinutes(ms, tz) * MIN) / 86_400_000);
}

/** "YYYY-MM-DDTHH:mm" wall time in `tz` -> epoch ms */
export function wallToMs(local: string, tz: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(local);
  if (!m) return null;
  const asUtc = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  let ms = asUtc - offsetMinutes(asUtc, tz) * MIN;
  ms = asUtc - offsetMinutes(ms, tz) * MIN; // second pass handles DST edges
  return Number.isFinite(ms) ? ms : null;
}

/** epoch ms -> "YYYY-MM-DDTHH:mm" wall time in `tz` */
export function msToWall(ms: number, tz: string): string {
  return new Date(ms + offsetMinutes(ms, tz) * MIN).toISOString().slice(0, 16);
}

export function formatMinutes(min: number, hour12: boolean): string {
  const m = ((min % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const mm = m % 60;
  const p = (n: number) => String(n).padStart(2, "0");
  if (!hour12) return `${p(h)}:${p(mm)}`;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${p(mm)} ${h < 12 ? "AM" : "PM"}`;
}

export type Status = "work" | "night" | "off";

export function statusOf(min: number, ws: number, we: number): Status {
  if (min >= ws * 60 && min < we * 60) return "work";
  if (min < 360 || min >= 1320) return "night";
  return "off";
}

export type Range = { start: number; end: number }; // minutes since midnight in base zone

/** Shared working-hour windows for the base zone's calendar day `date` (YYYY-MM-DD). */
export function overlapRanges(
  tzs: string[],
  baseTz: string,
  date: string,
  ws: number,
  we: number,
): Range[] {
  if (tzs.length < 2) return [];
  const dayStart = wallToMs(`${date}T00:00`, baseTz);
  if (dayStart === null) return [];
  const out: Range[] = [];
  let start = -1;
  for (let i = 0; i < 48; i++) {
    const t = dayStart + i * 30 * MIN;
    const ok = tzs.every((tz) => {
      const m = localMinutes(t, tz);
      return m >= ws * 60 && m < we * 60;
    });
    if (ok && start < 0) start = i;
    if (start >= 0 && (!ok || i === 47)) {
      out.push({ start: start * 30, end: (ok ? i + 1 : i) * 30 });
      start = -1;
    }
  }
  return out;
}
