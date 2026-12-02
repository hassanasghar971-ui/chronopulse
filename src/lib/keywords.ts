// Page-wise title/description (long-tail focus). Titles chhote rakhe hain
// taaki autoMetadata ka 60-char clip aur brand suffix kaat na de.
export type PageSeo = { title: string; description: string };

export const PAGE_SEO = {
  "/": {
    title: "Online Alarm Clock with Snooze and 5 Sounds",
    description:
      "Free online alarm clock with five sounds, snooze for 5 or 10 minutes, daily repeat, custom labels and a volume slider. Runs in your browser, no sign-up.",
  },
  "/timer": {
    title: "Online Timer with Alarm Sound and Progress Ring",
    description:
      "Set an online timer in hours, minutes and seconds, pick a preset, watch the progress ring and hear an alarm when time is up. Free, no download.",
  },
  "/stopwatch": {
    title: "Online Stopwatch with Laps and CSV Export",
    description:
      "Precise online stopwatch with lap times, split display and CSV export. Start, lap and reset from the keyboard. Free and runs in your browser.",
  },
  "/what-time-is-it": {
    title: "What Time Is It Now? Local Time and World Clock",
    description:
      "See the exact time in your location and add cities to your own world clock board. Live seconds, 12h or 24h, saved in your browser.",
  },
  "/clock": {
    title: "Full Screen Digital & Flip Clock for Desk or Class",
    description:
      "Free full-screen digital and flip clock with seconds, 12h or 24h, themes and screen wake lock. A big, clean desk, study or classroom clock in your browser.",
  },
  "/countdown": {
    title: "Countdown Timer to a Date with Shareable Link",
    description:
      "Count down to any date or event, add a title and share the link. Quick presets, a live days, hours and minutes display and an optional sound at zero.",
  },
  "/map": {
    title: "Time Zone Map: UTC Offsets with Day and Night",
    description:
      "Interactive time zone map from UTC-12 to UTC+14 with a live day and night shadow. Click any offset to see the current time there.",
  },
  "/pomodoro": {
    title: "Pomodoro Timer with Rain Sound and 25/5 Presets",
    description:
      "Free pomodoro timer with 25/5 and other presets, soft rain or white noise, focus and break cycles and a chime. Made for study and deep work.",
  },
  "/time-converter": {
    title: "Compare Time Zones & Find Overlapping Work Hours",
    description:
      "Compare several cities side by side, see overlapping working hours on a 24-hour bar and share the result with a link. Plan meetings across time zones.",
  },
} satisfies Record<string, PageSeo>;

export type SeoPath = keyof typeof PAGE_SEO;
