import type { City } from "@/data/cities";
import { utcLabel, type ZoneFacts } from "@/lib/time";

/** Visible FAQ text and FAQPage JSON-LD both come from here, so they always match. */
export function cityFaqs(c: City, f: ZoneFacts): { q: string; a: string }[] {
  return [
    {
      q: `What time zone is ${c.city} in?`,
      a: `${c.city} is in the ${c.tz} time zone (${f.standardName}). Its standard offset is ${utcLabel(f.standard)}.`,
    },
    {
      q: `Does ${c.city} use daylight saving time?`,
      a: f.observesDst
        ? `Yes. ${c.city} switches between ${utcLabel(f.standard)} (standard time) and ${utcLabel(f.dst)} (daylight saving time). The live panel on this page shows which one applies today and when the next change happens.`
        : `No. Under current time zone rules ${c.city} stays on ${utcLabel(f.standard)} all year, so its clocks are not changed in spring or autumn.`,
    },
    {
      q: `What is the time difference between ${c.city} and my location?`,
      a: `The label under the clock, such as “Today, +3 H”, shows it automatically. It compares ${c.city} with your device’s time zone, or with the location you chose on the World Clock page. For a manual check, subtract your own UTC offset from ${c.city}’s current UTC offset.`,
    },
    {
      q: `How accurate is the time shown for ${c.city}?`,
      a: `The page reads your device’s system clock and converts it to ${c.tz} using the IANA time zone database built into your browser. If your device clock is wrong, every city will be off by the same amount. For official timekeeping, use a national time service.`,
    },
    {
      q: `How can I add ${c.city} to my world clock list?`,
      a: `Open the World Clock page, search for “${c.city}”, open the ⋮ menu on its card and choose “Add to my clocks”. You can also use the add button on this page. Your list is saved only in your own browser.`,
    },
  ];
}
