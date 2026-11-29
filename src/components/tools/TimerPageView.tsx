import Link from "next/link";
import {
  TIMER_FAQS,
  TIMER_HOWTO,
  TIMER_SHORTCUTS,
  TIMER_USES,
  durationFaqs,
  timerBlurb,
} from "@/lib/toolContent";
import { TIMER_DURATIONS, durationLabel, timerSlug } from "@/lib/toolUtils";
import { TimerTool } from "./TimerTool";
import { ToolArticle } from "./ToolArticle";
import { ToolHead } from "./ToolHead";

const RELATED = [
  { href: "/", title: "Alarm Clock" },
  { href: "/stopwatch", title: "Stopwatch" },
  { href: "/pomodoro", title: "Pomodoro" },
];

export function TimerPageView({ seconds }: { seconds?: number }) {
  const label = seconds ? durationLabel(seconds) : "";
  const name = seconds ? `${label} Timer` : "Online Timer";
  const path = seconds ? `/timer/${timerSlug(seconds)}` : "/timer";
  const description = seconds
    ? `Start a ${label} countdown timer instantly, with a progress ring, loud alert sound and a live countdown in the tab title.`
    : "Free online countdown timer with hours, minutes and seconds, quick presets, a progress ring, alert sounds and optional voice announcement.";
  const faqs = seconds ? durationFaqs(label, seconds) : TIMER_FAQS;

  const crumbs = seconds
    ? [
        { name: "Home", path: "/" },
        { name: "Timer", path: "/timer" },
        { name: label, path },
      ]
    : [
        { name: "Home", path: "/" },
        { name: "Timer", path: "/timer" },
      ];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <ToolHead name={name} description={description} path={path} crumbs={crumbs} faqs={faqs} />

      <header className="fs-hide mb-6">
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">{name}</h1>
        <p className="mt-3 max-w-3xl text-muted">
          {seconds
            ? `The timer below is preloaded with ${label}. Press Start and keep the tab open. ${timerBlurb(seconds)}`
            : "Set any duration up to 99 hours, or tap a preset. A progress ring and the browser tab title show the time left, and a sound plays when the countdown ends."}
        </p>
      </header>

      <TimerTool initialSeconds={seconds} />

      <ToolArticle howTo={TIMER_HOWTO} uses={TIMER_USES} shortcuts={TIMER_SHORTCUTS} faqs={faqs} related={RELATED}>
        <section aria-labelledby="more-timers">
          <h2 id="more-timers" className="text-2xl font-semibold text-ink">
            More timers
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {TIMER_DURATIONS.filter((s) => s !== seconds).map((s) => (
              <Link key={s} href={`/timer/${timerSlug(s)}`} className="chip">
                {durationLabel(s)}
              </Link>
            ))}
          </div>
        </section>
      </ToolArticle>
    </div>
  );
}
