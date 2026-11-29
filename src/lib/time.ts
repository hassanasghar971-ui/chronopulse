export const pad = (n: number) => String(n).padStart(2, "0");

export interface Zoned {
  year: number; month: number; day: number;
  hour: number; minute: number; second: number;
  offsetMin: number;  // minutes ahead of UTC at that instant
  dayNumber: number;  // days since epoch, in the zone's local calendar
}

const cache = new Map<string, Intl.DateTimeFormat>();

export function getDtf(tz: string, locale: string, opts: Intl.DateTimeFormatOptions) {
  const key = `${tz}|${locale}|${JSON.stringify(opts)}`;
  let f = cache.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(locale, { ...opts, timeZone: tz });
    cache.set(key, f);
  }
  return f;
}

const PARTS: Intl.DateTimeFormatOptions = {
  hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric",
  hour: "numeric", minute: "numeric", second: "numeric",
};

/** Wall-clock fields + UTC offset of an instant in an IANA zone. */
export function zoned(tz: string, ms: number): Zoned {
  const v: Record<string, number> = {};
  for (const p of getDtf(tz, "en-US", PARTS).formatToParts(ms)) {
    if (p.type !== "literal") v[p.type] = parseInt(p.value, 10);
  }
  const hour = (v.hour ?? 0) % 24;
  const asUtc = Date.UTC(v.year, v.month - 1, v.day, hour, v.minute, v.second);
  return {
    year: v.year, month: v.month, day: v.day, hour, minute: v.minute, second: v.second,
    offsetMin: Math.round((asUtc - Math.floor(ms / 1000) * 1000) / 60000),
    dayNumber: Math.floor(Date.UTC(v.year, v.month - 1, v.day) / 86400000),
  };
}

export function formatClock(z: Zoned, o: { hour12: boolean; seconds: boolean }) {
  let h = z.hour;
  let suffix = "";
  if (o.hour12) {
    suffix = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
  }
  const hh = o.hour12 ? String(h) : pad(h);
  return { main: `${hh}:${pad(z.minute)}${o.seconds ? ":" + pad(z.second) : ""}`, suffix };
}

export function formatDate(tz: string, lang: string, ms: number, style: "short" | "long" = "short") {
  const opts: Intl.DateTimeFormatOptions =
    style === "long"
      ? { weekday: "long", year: "numeric", month: "long", day: "numeric" }
      : { weekday: "short", month: "short", day: "numeric" };
  try {
    return getDtf(tz, `${lang}-u-nu-latn`, opts).format(ms); // Latin digits in every UI language
  } catch {
    return getDtf(tz, "en-US", opts).format(ms);
  }
}

export function utcLabel(min: number) {
  if (min === 0) return "UTC+0";
  const a = Math.abs(min);
  return `UTC${min < 0 ? "-" : "+"}${Math.floor(a / 60)}${a % 60 ? ":" + pad(a % 60) : ""}`;
}

export function formatHourDiff(diffMin: number) {
  const a = Math.abs(diffMin);
  return `${diffMin < 0 ? "-" : "+"}${Math.floor(a / 60)}${a % 60 ? ":" + pad(a % 60) : ""} H`;
}

export const formatDelta = (min: number) => {
  const a = Math.abs(min);
  return a % 60 === 0 ? `${a / 60} h` : `${a} min`;
};

export type RelKey = "rel.yesterday" | "rel.today" | "rel.tomorrow";

/** Card label parts, e.g. { key: "rel.today", diff: "+3 H" } relative to a reference zone. */
export function relativeParts(city: Zoned, ref: Zoned): { key: RelKey; diff: string } {
  const dd = Math.max(-1, Math.min(1, city.dayNumber - ref.dayNumber));
  const key: RelKey = dd < 0 ? "rel.yesterday" : dd > 0 ? "rel.tomorrow" : "rel.today";
  return { key, diff: formatHourDiff(city.offsetMin - ref.offsetMin) };
}

export const tzDisplayName = (tz: string) => (tz.split("/").pop() ?? tz).replace(/_/g, " ");

export function allTimeZones(): string[] {
  try {
    const list = Intl.supportedValuesOf("timeZone");
    return list.includes("UTC") ? list : ["UTC", ...list];
  } catch {
    return [];
  }
}

// ---------- DST facts ----------
export interface ZoneFacts {
  observesDst: boolean;
  standard: number; // minutes
  dst: number;      // minutes (== standard when DST is not observed)
  standardName: string;
}

const zoneName = (tz: string, ms: number) =>
  getDtf(tz, "en-US", { timeZoneName: "long" }).formatToParts(ms).find((p) => p.type === "timeZoneName")?.value ?? tz;

/** Stable facts, compared at mid-January and mid-July so they never depend on "today". */
export function zoneFacts(tz: string, year = new Date().getUTCFullYear()): ZoneFacts {
  const jan = Date.UTC(year, 0, 15, 12);
  const jul = Date.UTC(year, 6, 15, 12);
  const a = zoned(tz, jan).offsetMin;
  const b = zoned(tz, jul).offsetMin;
  const standard = Math.min(a, b);
  return {
    observesDst: a !== b,
    standard,
    dst: Math.max(a, b),
    standardName: zoneName(tz, a === standard ? jan : jul),
  };
}

export interface Transition { at: number; fromMin: number; toMin: number }

/** Next UTC-offset change within `days`, found by daily scan + binary search (minute precision). */
export function nextTransition(tz: string, fromMs: number, days = 366): Transition | null {
  const DAY = 86400000;
  let prev = zoned(tz, fromMs).offsetMin;
  for (let i = 1; i <= days; i++) {
    const t = fromMs + i * DAY;
    const cur = zoned(tz, t).offsetMin;
    if (cur !== prev) {
      let lo = t - DAY;
      let hi = t;
      while (hi - lo > 60000) {
        const mid = Math.floor((lo + hi) / 2);
        if (zoned(tz, mid).offsetMin === prev) lo = mid;
        else hi = mid;
      }
      return { at: Math.floor(hi / 60000) * 60000, fromMin: prev, toMin: cur };
    }
    prev = cur;
  }
  return null;
}
