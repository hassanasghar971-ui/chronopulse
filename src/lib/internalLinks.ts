import { DEFAULT_CITY_SLUGS, getCity } from "@/data/cities";
import { ALARM_PRESETS, TIMER_DURATIONS, durationLabel, timerSlug } from "@/lib/toolUtils";

export interface LinkItem {
  href: string;
  label: string;
}

/** Labels edit kar sakte ho. Hrefs sirf canonical routes hain. */
export const TOOL_LINKS: LinkItem[] = [
  { href: "/", label: "Alarm Clock" },
  { href: "/what-time-is-it", label: "World Clock" },
  { href: "/timer", label: "Timer" },
  { href: "/stopwatch", label: "Stopwatch" },
  { href: "/clock", label: "Digital & Flip Clock" },
  { href: "/countdown", label: "Countdown" },
  { href: "/map", label: "Time Zone Map" },
  { href: "/pomodoro", label: "Pomodoro" },
  { href: "/time-converter", label: "Time Zone Converter" },
];

export const LEGAL_LINKS: LinkItem[] = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-of-service", label: "Terms of Service" },
  { href: "/cookie-policy", label: "Cookie Policy" },
  { href: "/disclaimer", label: "Disclaimer" },
];

export function relatedTools(current: string): LinkItem[] {
  return TOOL_LINKS.filter((l) => l.href !== current);
}

export function alarmPresetLinks(max = 8): LinkItem[] {
  const out: LinkItem[] = [];
  for (const p of ALARM_PRESETS as readonly unknown[]) {
    let slug: string | null = null;
    let label: string | null = null;
    if (typeof p === "string") slug = p;
    else if (p && typeof p === "object") {
      const o = p as { slug?: unknown; label?: unknown };
      if (typeof o.slug === "string") slug = o.slug;
      if (typeof o.label === "string") label = o.label;
    }
    if (!slug) continue;
    out.push({ href: `/alarm/${slug}`, label: label ?? `Alarm ${slug.replace(/-/g, " ")}` });
    if (out.length >= max) break;
  }
  return out;
}

export function timerPresetLinks(max = 8): LinkItem[] {
  const slugOf = timerSlug as unknown as (n: number) => unknown;
  const labelOf = durationLabel as unknown as (n: number) => unknown;
  const out: LinkItem[] = [];
  for (const d of TIMER_DURATIONS as readonly unknown[]) {
    const n =
      typeof d === "number" ? d : (d as { seconds?: unknown } | null)?.seconds;
    if (typeof n !== "number") continue;
    const slug = String(slugOf(n));
    out.push({ href: `/timer/${slug}`, label: `${String(labelOf(n))} timer` });
    if (out.length >= max) break;
  }
  return out;
}

export function cityLinks(max = 6): LinkItem[] {
  const out: LinkItem[] = [];
  for (const s of DEFAULT_CITY_SLUGS as readonly unknown[]) {
    if (typeof s !== "string") continue;
    const c = getCity(s);
    if (!c) continue;
    out.push({ href: `/time/${c.slug}`, label: `Time in ${c.city}` });
    if (out.length >= max) break;
  }
  return out;
}
