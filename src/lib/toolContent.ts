export type Faq = { q: string; a: string };
export type Use = { title: string; text: string };

/* ================= ALARM ================= */

export const ALARM_HOWTO = [
  "Pick the hour and minute with the selectors. You can switch between AM/PM and 24-hour display from Settings.",
  "Add an optional label, then decide whether the alarm repeats every day or rings only once.",
  "Choose one of five sounds, press Test sound, and set the volume so you can hear it from across the room.",
  "Press Set alarm. The status line shows the time left, for example: Rings in 7h 20m.",
  "Keep this tab open. When the alarm rings, press Stop, or Snooze for 5 or 10 minutes.",
];

export const ALARM_USES: Use[] = [
  { title: "Morning wake-up", text: "Set a repeating alarm with a soft sound for weekdays and a different one-off alarm for early flights." },
  { title: "Power naps", text: "Lie down, set an alarm for 20 to 25 minutes ahead, and wake up before deep sleep makes you groggy." },
  { title: "Medication and habits", text: "Label alarms such as Vitamins or Stretch so the reminder tells you what to do, not just that time has passed." },
  { title: "Study and work blocks", text: "Mark the end of a focus block or a meeting prep slot without installing an app." },
  { title: "Cooking and laundry", text: "When the oven is on and your phone is in another room, a browser tab on a laptop is a handy backup." },
];

export const ALARM_SHORTCUTS: [string, string][] = [
  ["Space", "Stop the ringing alarm"],
  ["S", "Snooze 5 minutes while ringing"],
  ["F", "Toggle Full-Screen clock"],
  ["Enter", "Set the alarm (while a form field is focused)"],
];

export const ALARM_FAQS: Faq[] = [
  {
    q: "Will the alarm ring if I close the tab or the browser?",
    a: "No. The alarm runs inside the open page, so the tab must stay open. Alarms are saved on your device and come back when you reopen the page, but a closed tab cannot make sound.",
  },
  {
    q: "Does it work when my phone is locked or the computer sleeps?",
    a: "Not reliably. Phones and laptops often freeze background tabs to save battery. Use the Keep screen on option and leave the device plugged in, and keep a built-in alarm as a backup for anything important.",
  },
  {
    q: "Why can I not hear the alarm?",
    a: "Check the device volume, the tab mute icon, silent mode on phones, and press Test sound once. Browsers only allow audio after you interact with the page, so click anywhere before relying on the alarm.",
  },
  {
    q: "Can I set more than one alarm?",
    a: "Yes. Every alarm you add appears in the list with its own on/off switch, label and repeat setting. If two alarms are due together, they ring one after the other.",
  },
  {
    q: "Are my alarms uploaded anywhere?",
    a: "No. Alarms, labels and sound choices are stored in your browser using localStorage. Clearing site data removes them.",
  },
];

/* ================= TIMER ================= */

export const TIMER_HOWTO = [
  "Type hours, minutes and seconds, then press Set timer. Or tap a preset such as 5 min or 25 min Pomodoro.",
  "Press Start. A progress ring and the browser tab title show the remaining time.",
  "Use Pause to hold the countdown and Resume to continue. Reset returns to the full duration.",
  "Pick an alert sound, test it, and optionally switch on the spoken Time is up announcement.",
  "Press F for Full-Screen and place the tab where you can see it, for example on a kitchen tablet.",
];

export const TIMER_USES: Use[] = [
  { title: "Cooking", text: "Pasta, eggs, tea steeping or resting dough: start a named duration and walk away." },
  { title: "Focus sessions", text: "Use the 25 minute preset for Pomodoro-style work, then take a short break." },
  { title: "Workouts", text: "Time planks, rest between sets or interval rounds from a phone propped against a wall." },
  { title: "Study and exams", text: "Practice with exam-length countdowns so pacing feels natural on the day." },
  { title: "Presentations", text: "Show a Full-Screen countdown to keep a talk, break or breakout session on schedule." },
];

export const TIMER_SHORTCUTS: [string, string][] = [
  ["Space", "Start, pause or resume (also stops a ringing alert)"],
  ["R", "Reset the timer"],
  ["F", "Toggle Full-Screen"],
];

export const TIMER_FAQS: Faq[] = [
  {
    q: "Does the timer keep running if I switch to another tab?",
    a: "Yes. The end time is stored as an exact timestamp, so the countdown stays correct. Some browsers slow down background tabs, which can delay the alert by a few seconds, so keep this tab visible for critical timing.",
  },
  {
    q: "What happens if I reload the page while a timer is running?",
    a: "The running timer is saved on your device. After a reload it continues with the correct remaining time, or shows Time is up if it already finished.",
  },
  {
    q: "Can the timer speak when it ends?",
    a: "Yes. Turn on the Speak option and your browser's built-in voice will announce that time is up, in addition to the alert sound. Voice availability depends on your device.",
  },
  {
    q: "What is the longest timer I can set?",
    a: "You can set up to 99 hours, 59 minutes and 59 seconds.",
  },
  {
    q: "Is any data sent to a server?",
    a: "No. The timer runs entirely in your browser and only stores your last settings locally.",
  },
];

export function timerBlurb(sec: number): string {
  if (sec === 1500)
    return "Twenty-five minutes is the classic Pomodoro focus length. Work on one task until the alert sounds, then take a five minute break.";
  if (sec <= 120)
    return "Short countdowns suit quick jobs: steeping tea, holding a stretch, a rest between exercise sets or a speaking drill.";
  if (sec <= 600)
    return "A few minutes is enough for a microwave meal, a short break, a breathing exercise or a quick tidy-up sprint.";
  if (sec <= 1800)
    return "Mid-length timers fit focus blocks, laundry cycles, baking steps and practice sessions where you want a clear stopping point.";
  return "Longer countdowns work for slow cooking, study blocks, meetings and workouts. Enable Keep screen on if you want the display visible throughout.";
}

export function durationFaqs(label: string, sec: number): Faq[] {
  return [
    ...TIMER_FAQS.slice(0, 4),
    {
      q: `How many seconds are in ${label}?`,
      a: `${label} equals ${sec.toLocaleString("en-US")} seconds, or ${(sec * 1000).toLocaleString("en-US")} milliseconds. Press Start above to begin the countdown right away.`,
    },
  ];
}

/* ================= STOPWATCH ================= */

export const SW_HOWTO = [
  "Press Start to begin timing. The display shows hours, minutes, seconds and fractions of a second.",
  "While running, press Lap to record a split without stopping the clock. Each lap shows its split and the running total.",
  "Press Stop to pause. Start resumes from the same time, and Reset appears so you can clear everything.",
  "Choose .0, .00 or .000 precision under the buttons, depending on how fine you want the readout.",
  "Use Copy or Export CSV to move lap data into a spreadsheet. Everything is saved automatically in your browser.",
];

export const SW_USES: Use[] = [
  { title: "Running and cycling laps", text: "Record splits and see your fastest and slowest lap highlighted automatically." },
  { title: "Speeches and talks", text: "Check how long each section takes while rehearsing." },
  { title: "Lab work and experiments", text: "Log reaction times or intervals and export them as CSV." },
  { title: "Cooking and baking", text: "Count up how long something has been resting, proofing or simmering." },
  { title: "Games and challenges", text: "Time speedruns, puzzles or friendly races with lap markers for each stage." },
];

export const SW_SHORTCUTS: [string, string][] = [
  ["Space", "Start or stop"],
  ["L", "Record a lap"],
  ["R", "Reset (when stopped)"],
  ["F", "Toggle Full-Screen"],
];

export const SW_FAQS: Faq[] = [
  {
    q: "Does the stopwatch keep counting if I close the tab?",
    a: "Yes. The start time is saved, so when you reopen the page the stopwatch shows the correct elapsed time. Long runs show a day counter such as 1d 02:15:09.",
  },
  {
    q: "How accurate is it?",
    a: "The display is based on your device clock and refreshes with every screen frame, so readings are accurate to a few milliseconds. Button presses add human reaction delay, as with any stopwatch.",
  },
  {
    q: "How are the fastest and slowest laps chosen?",
    a: "Once you have two or more laps, the lap with the shortest split is marked Fastest and the longest split is marked Slowest.",
  },
  {
    q: "Can I export my laps?",
    a: "Yes. Copy puts the lap table on your clipboard as tab-separated text, and Export CSV downloads a file you can open in Excel or Google Sheets.",
  },
  {
    q: "Where is my data stored?",
    a: "Only in your browser's localStorage. Nothing is uploaded, and Reset clears it.",
  },
];
