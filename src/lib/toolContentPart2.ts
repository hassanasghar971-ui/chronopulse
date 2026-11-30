export type DocFaq = { q: string; a: string };
export type DocUse = { title: string; text: string };
export type DocShortcut = { keys: string[]; action: string };

/* ---------------- Clock ---------------- */

export const CLOCK_HOWTO: string[] = [
  "Choose Digital or Flip with the style buttons, or press Space to switch.",
  "Pick a time zone from the menu. Leave it on Your Location to follow your device.",
  "Open Display Settings to change 12/24-hour time, seconds, the date line and the colour theme.",
  "Press Full Screen (or F) and switch on Keep screen on so the display never dims.",
];

export const CLOCK_USES: DocUse[] = [
  { title: "Desk or wall display", text: "Run the clock full screen on a spare monitor, tablet or TV for a clean, always-visible time." },
  { title: "Classrooms and presentations", text: "Show a large, high-contrast clock so everyone can keep track of lesson and meeting time." },
  { title: "Streaming and studio work", text: "Keep a broadcast-style clock on a second screen while recording, streaming or hosting calls." },
  { title: "Bedside and travel", text: "Use the dark themes as a night clock, or pin a destination zone while you travel." },
];

export const CLOCK_SHORTCUTS: DocShortcut[] = [
  { keys: ["Space"], action: "Switch between Digital and Flip style" },
  { keys: ["F"], action: "Enter or exit Full Screen" },
];

export const CLOCK_FAQS: DocFaq[] = [
  { q: "Is the clock accurate?", a: "It reads your device clock and formats it for the zone you pick, so it is as accurate as your device. Most devices sync with internet time automatically." },
  { q: "Can I show seconds or a 24-hour clock?", a: "Yes. Open Display Settings and toggle 12-hour time, seconds and the date line. Your choices are saved on this device." },
  { q: "Will the screen stay on in full screen?", a: "Turn on Keep screen on. Browsers that support the Screen Wake Lock API will hold the screen awake while this tab is visible." },
  { q: "Does the flip clock work on phones?", a: "Yes. The flip cards scale to the screen width. If your device uses reduced motion, the flip animation is skipped and digits simply change." },
  { q: "Can I show a different city's time?", a: "Yes. Choose any listed city in the time zone menu and the clock follows its local time, including daylight saving changes." },
];

/* ---------------- Countdown ---------------- */

export const COUNTDOWN_HOWTO: string[] = [
  "Type an event name and choose a date and time, or tap a quick preset such as New Year.",
  "Press Start countdown. The days, hours, minutes and seconds update every second.",
  "Use Share to copy a link. The link stores the event name and the exact moment, so friends see the same countdown.",
  "Optionally turn on the spoken announcement and alerts so you are told when it ends.",
];

export const COUNTDOWN_USES: DocUse[] = [
  { title: "Launches and deadlines", text: "Count down to a product launch, assignment deadline or exam so the remaining time is always visible." },
  { title: "Holidays and birthdays", text: "Share a countdown to a trip, wedding or celebration with family and friends in one link." },
  { title: "Live events", text: "Put a full-screen countdown on a projector before a stream, class or conference session starts." },
  { title: "Personal goals", text: "Track the days left to a fitness target, a sale or a visa appointment." },
];

export const COUNTDOWN_SHORTCUTS: DocShortcut[] = [
  { keys: ["F"], action: "Enter or exit Full Screen" },
  { keys: ["R"], action: "Reset and create a new countdown" },
  { keys: ["L"], action: "Copy the shareable link" },
];

export const COUNTDOWN_FAQS: DocFaq[] = [
  { q: "How does the shareable link work?", a: "The link carries the event name and a timestamp in the address. Anyone who opens it sees a countdown to the same instant, converted to their own local time." },
  { q: "What happens when the countdown reaches zero?", a: "The page shows Time's up!, updates the tab title and, if you enabled them, speaks an announcement and sends a notification." },
  { q: "Will it keep running in a background tab?", a: "The countdown is calculated from the real clock, so it is correct whenever you look. Browsers may delay alerts in sleeping or throttled tabs, so keep the tab visible for important events." },
  { q: "Is my event sent to a server?", a: "No. The event is stored only in your browser. It is included in a link only when you choose to share it." },
  { q: "Can I count down to a date in another time zone?", a: "Pick the date and time in your own zone. For another zone, convert the moment first with the Time Zone Converter, then enter it here." },
];

/* ---------------- Map ---------------- */

export const MAP_HOWTO: string[] = [
  "Tap a city dot on the map or choose a UTC offset from the strip underneath.",
  "Read the selected zone's time and compare it with your own local time in the panel.",
  "Watch the shaded night area and the sun marker to see where it is day or night right now.",
  "Use Locate me to jump back to your own zone, or Reset to UTC to start from zero.",
];

export const MAP_USES: DocUse[] = [
  { title: "Scheduling across continents", text: "See at a glance which regions are awake before you book a call or a launch." },
  { title: "Travel planning", text: "Check the time difference and whether it will be daylight where you land." },
  { title: "Learning geography", text: "Explore how UTC offsets from -12 to +14 line up with the globe." },
  { title: "Remote teams", text: "Find cities that share an offset and spot who is online at the same moment." },
];

export const MAP_SHORTCUTS: DocShortcut[] = [
  { keys: ["F"], action: "Enter or exit Full Screen" },
  { keys: ["L"], action: "Locate me (select your own zone)" },
  { keys: ["R"], action: "Reset the selection to UTC" },
];

export const MAP_FAQS: DocFaq[] = [
  { q: "How is the day and night shading calculated?", a: "It uses the sun's approximate position for the current date and time, then shades the half of the globe facing away from the sun. It updates every minute." },
  { q: "Why do some cities not sit exactly in their band?", a: "Zone bands are nominal 15-degree strips. Real zones follow political borders and daylight saving rules, so some regions use a different offset than their longitude suggests." },
  { q: "What are UTC+13 and UTC+14?", a: "A few Pacific island groups use these offsets so they share a calendar day with neighbouring countries. They appear as narrow bands near the date line." },
  { q: "Does the map know my location?", a: "It uses your device's time zone setting to place the You marker. It does not ask for GPS or send your location anywhere." },
  { q: "Is the map accurate enough for navigation?", a: "No. It is a simplified, stylised map made for understanding time zones, not for navigation or exact borders." },
];
