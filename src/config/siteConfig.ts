/**
 * Central site configuration. Change the brand here and it updates everywhere.
 * No environment variables are required; the optional fallback below never breaks builds.
 */
export const siteConfig = {
  name: "ChronoPulse",
  nameParts: ["Chrono", "Pulse"] as const,
  tagline: "World Clock, Alarm, Timer & Stopwatch",
  description:
    "ChronoPulse is a free, fast online world clock with alarm, timer, stopwatch, countdown, time zone map, Pomodoro and a time zone converter. Check the current time in any city, compare time zones and stay on schedule.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://chronopulse-five.vercel.app").trim().replace(/\/+$/, ""),
  locale: "en_US",
  themeColor: "#090D16",
  keywords: [
    "world clock",
    "current time in any city",
    "online alarm clock",
    "online timer",
    "online stopwatch",
    "countdown timer",
    "time zone converter",
    "time zone map",
    "pomodoro timer",
    "what time is it",
  ],
  founder: "Hassan Asghar",
  contact: {
    email: "hassanasghar7868686@gmail.com",
    phones: [
      { raw: "00923451098607", display: "+92 345 1098607", wa: "https://wa.me/923451098607" },
      { raw: "00923497726469", display: "+92 349 7726469", wa: "https://wa.me/923497726469" },
    ],
  },
  // Keep disabled until approved and consent logic (Phase 5) is live.
  adsense: { enabled: false, publisherId: "ca-pub-0000000000000000" },
  adsterra: { enabled: false },
} as const;

export const toolNav = [
  { href: "/what-time-is-it", labelKey: "nav.worldClock", match: ["/time"] },
  { href: "/", labelKey: "nav.alarm", match: ["/alarm-clock", "/alarm"] },
  { href: "/timer", labelKey: "nav.timer", match: [] },
  { href: "/stopwatch", labelKey: "nav.stopwatch", match: [] },
  { href: "/clock", labelKey: "nav.clock", match: [] },
  { href: "/countdown", labelKey: "nav.countdown", match: [] },
  { href: "/map", labelKey: "nav.map", match: [] },
  { href: "/pomodoro", labelKey: "nav.pomodoro", match: [] },
  { href: "/time-converter", labelKey: "nav.converter", match: [] },
] as const;

export const legalNav = [
  { href: "/about", labelKey: "legal.about" },
  { href: "/contact", labelKey: "legal.contact" },
  { href: "/privacy-policy", labelKey: "legal.privacy" },
  { href: "/terms-of-service", labelKey: "legal.terms" },
  { href: "/cookie-policy", labelKey: "legal.cookies" },
  { href: "/disclaimer", labelKey: "legal.disclaimer" },
] as const;
