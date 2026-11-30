export const FIELD_CLASS =
  "w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent";

export type ClockParts = { h: string; m: string; s: string; ap: string };
export const EMPTY_PARTS: ClockParts = { h: "--", m: "--", s: "--", ap: "" };

export const pad2 = (n: number) => String(n).padStart(2, "0");

const clockFmt = new Map<string, Intl.DateTimeFormat>();
const offsetFmt = new Map<string, Intl.DateTimeFormat>();

export function clockPartsAt(ms: number, tz: string, hour12: boolean): ClockParts {
  try {
    const key = `${tz}|${hour12}`;
    let f = clockFmt.get(key);
    if (!f) {
      f = new Intl.DateTimeFormat("en-US", {
        timeZone: tz,
        hour: hour12 ? "numeric" : "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: hour12 ? "h12" : "h23",
      });
      clockFmt.set(key, f);
    }
    const o: Record<string, string> = {};
    for (const p of f.formatToParts(ms)) o[p.type] = p.value;
    return {
      h: o.hour ?? "--",
      m: o.minute ?? "--",
      s: o.second ?? "--",
      ap: hour12 ? (o.dayPeriod ?? "") : "",
    };
  } catch {
    return EMPTY_PARTS;
  }
}

/** Zone ka UTC offset (minutes) us waqt par. */
export function offsetMinutes(ms: number, tz: string): number {
  try {
    let f = offsetFmt.get(tz);
    if (!f) {
      f = new Intl.DateTimeFormat("en-US", {
        timeZone: tz,
        hourCycle: "h23",
        year: "numeric",
        month: "numeric",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
        second: "numeric",
      });
      offsetFmt.set(tz, f);
    }
    const o: Record<string, number> = {};
    for (const p of f.formatToParts(ms)) {
      if (p.type !== "literal") o[p.type] = Number(p.value);
    }
    const asUtc = Date.UTC(o.year, o.month - 1, o.day, o.hour % 24, o.minute, o.second);
    return Math.round((asUtc - Math.floor(ms / 1000) * 1000) / 60000);
  } catch {
    return 0;
  }
}

export function utcLabel(min: number): string {
  const sign = min < 0 ? "-" : "+";
  const abs = Math.abs(min);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `UTC${sign}${h}${m ? ":" + pad2(m) : ""}`;
}

/** 330 -> "5h 30m", 180 -> "3h" */
export function diffText(min: number): string {
  const abs = Math.abs(min);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `${h}h${m ? " " + m + "m" : ""}`;
}

function fmtDate(lang: string, opts: Intl.DateTimeFormatOptions, ms: number): string {
  try {
    return new Intl.DateTimeFormat(`${lang}-u-nu-latn`, opts).format(ms);
  } catch {
    try {
      return new Intl.DateTimeFormat("en-US", opts).format(ms);
    } catch {
      return "";
    }
  }
}

export function dateLine(ms: number, tz: string, lang: string): string {
  return fmtDate(lang, { timeZone: tz, weekday: "long", month: "long", day: "numeric" }, ms);
}

/** Fixed UTC offset (minutes) par time parts. */
export function fixedOffsetParts(ms: number, offMin: number, hour12: boolean): ClockParts {
  const d = new Date(ms + offMin * 60000);
  const hh = d.getUTCHours();
  const mm = pad2(d.getUTCMinutes());
  const ss = pad2(d.getUTCSeconds());
  if (hour12) {
    return { h: String(hh % 12 || 12), m: mm, s: ss, ap: hh >= 12 ? "PM" : "AM" };
  }
  return { h: pad2(hh), m: mm, s: ss, ap: "" };
}

export function fixedDateLine(ms: number, offMin: number, lang: string): string {
  return fmtDate(lang, { timeZone: "UTC", weekday: "long", month: "long", day: "numeric" }, ms + offMin * 60000);
}

export function isDaytimeAt(ms: number, offMin: number): boolean {
  const h = new Date(ms + offMin * 60000).getUTCHours();
  return h >= 6 && h < 18;
}
