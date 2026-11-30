import type { DocFaq, DocShortcut, DocUse } from "@/lib/toolContentPart2";

/* ---------------- Pomodoro ---------------- */

export const POMODORO_HOWTO: string[] = [
  "Pick a preset such as Classic 25/5, or set your own focus, break and round lengths with the − and + buttons.",
  "Press Start. The ring shrinks as the focus session runs, and the tab title shows the time left.",
  "Choose Soft Rain or White Noise if you like background sound. It plays only during focus and fades out on breaks.",
  "When a session ends you get a chime, and optionally a spoken announcement and a notification. The next phase begins on its own if auto-start is on.",
  "After the last round you get a long break, then the cycle pauses so you decide when to begin again.",
];

export const POMODORO_USES: DocUse[] = [
  { title: "Study blocks", text: "Split revision into short, focused sprints so reading and practice questions stay fresh." },
  { title: "Deep work", text: "Use the 50/10 preset for writing, design or coding that needs longer unbroken attention." },
  { title: "Chores and admin", text: "Run a 15-minute sprint on emails or tidying, then stop. Small timeboxes make dull tasks easier to start." },
  { title: "Workouts and breaks", text: "Use focus rounds as work intervals and the break as rest, with a spoken cue so you can keep your eyes off the screen." },
];

export const POMODORO_SHORTCUTS: DocShortcut[] = [
  { keys: ["Space"], action: "Start or pause the timer" },
  { keys: ["L"], action: "Skip to the next phase" },
  { keys: ["R"], action: "Reset to the first focus session" },
  { keys: ["F"], action: "Toggle Full Screen" },
];

export const POMODORO_FAQS: DocFaq[] = [
  {
    q: "What is the Pomodoro technique?",
    a: "It is a time-management method that alternates short, focused work sessions (traditionally 25 minutes) with short breaks, and adds a longer break after several rounds. This page automates that rhythm.",
  },
  {
    q: "Can I change the session lengths?",
    a: "Yes. Choose a preset or adjust focus, short break, long break and the number of rounds. Your choices are saved in this browser and restored on your next visit.",
  },
  {
    q: "Will the timer stay accurate if I switch tabs?",
    a: "The timer calculates the remaining time from a fixed end timestamp, so the clock stays correct. However, browsers can slow down background tabs, so the alert may arrive a little late. Keep the tab open and use Keep Screen On to reduce this.",
  },
  {
    q: "Why do I not hear the ambient sound or chime?",
    a: "Browsers block audio until you interact with the page. Press Start or Test alert once, and check that your device is not muted. Sound will not play if the device is asleep or the browser is closed.",
  },
  {
    q: "Does it work offline?",
    a: "After your first visit the page can load from the installed app cache, and all timing and audio happen on your device. Notifications and background behaviour still depend on your browser and operating system.",
  },
];

/* ---------------- Time Zone Converter ---------------- */

export const CONVERTER_HOWTO: string[] = [
  "Add up to eight cities with the Add a city menu, or load a quick preset such as Pakistan · UK · US East.",
  "Leave the time on Live, or pick a date and time in your base zone. The slider moves the time through the day.",
  "Read every zone side by side. Each card shows the local time, date, UTC offset, and whether it is working hours, night, or the next or previous day.",
  "Check the Overlapping working hours box to find windows when all zones are within working hours, then press Use this time.",
  "Press Share to copy a link that restores the same zones and time, or Copy summary to paste the times into a chat.",
];

export const CONVERTER_USES: DocUse[] = [
  { title: "Scheduling meetings", text: "Find a slot that is reasonable for everyone on a distributed team before you send the invite." },
  { title: "Calls with family abroad", text: "See at a glance whether it is morning or midnight where your relatives live." },
  { title: "Live events and launches", text: "Convert a release or stream start time into the zones your audience lives in." },
  { title: "Travel and support hours", text: "Plan flights, check when a customer support desk opens, or compare store hours across regions." },
];

export const CONVERTER_SHORTCUTS: DocShortcut[] = [
  { keys: ["Space"], action: "Freeze the current time, or return to live" },
  { keys: ["L"], action: "Return to live time" },
  { keys: ["R"], action: "Reset zones to the defaults" },
  { keys: ["F"], action: "Toggle Full Screen" },
];

export const CONVERTER_FAQS: DocFaq[] = [
  {
    q: "How does the converter handle daylight saving time?",
    a: "It uses the time zone rules built into your browser, which include daylight saving changes. The offset shown for each zone is the one that applies on the date you have selected.",
  },
  {
    q: "What does the base zone do?",
    a: "The base zone is the one your date and time input refers to. Other cards show how far ahead or behind they are compared with it. Press Set as base on any card to change it.",
  },
  {
    q: "How are overlapping working hours calculated?",
    a: "The tool checks the base zone's calendar day in 30-minute steps and keeps the periods when every selected zone is inside your chosen working hours. You can change the working hours range at any time.",
  },
  {
    q: "Can I share a comparison?",
    a: "Yes. The Share button creates a link containing your zones, base zone and, if frozen, the selected time. Anyone who opens it sees the same comparison.",
  },
  {
    q: "Are my zones saved?",
    a: "Your zones, base zone, working hours and pinned zones are stored in this browser only. Nothing is sent to a server, and you can clear them by resetting the zones or clearing site data.",
  },
];
