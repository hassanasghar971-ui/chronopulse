import { autoMetadata } from "@/lib/seoAuto";
import { ToolHead } from "@/components/tools/ToolHead";
import { ToolDocs } from "@/components/tools/ToolDocs";
import { PomodoroTimer } from "@/components/tools/PomodoroTimer";
import {
  POMODORO_FAQS,
  POMODORO_HOWTO,
  POMODORO_SHORTCUTS,
  POMODORO_USES,
} from "@/lib/toolContentPart3";

export const dynamic = "force-static";

const PATH = "/pomodoro";
const NAME = "Pomodoro Timer";
const DESC =
  "Free online Pomodoro timer with focus and break sessions, presets, soft rain or white noise, spoken alerts and a keep-screen-on option. Works in your browser.";

export const metadata = autoMetadata({
  title: "Pomodoro Timer – Focus & Break Sessions",
  description: DESC,
  path: PATH,
  keywords: [
    "pomodoro timer",
    "online pomodoro",
    "focus timer",
    "study timer",
    "work break timer",
    "pomodoro with rain sound",
  ],
});

export default function PomodoroPage() {
  return (
    <>
      <ToolHead
        name={NAME}
        description={DESC}
        path={PATH}
        crumbs={[
          { name: "Home", path: "/" },
          { name: NAME, path: PATH },
        ]}
        faqs={POMODORO_FAQS}
      />

      <header className="fs-hide mx-auto mb-4 max-w-3xl px-4 text-center">
        <h1 className="text-2xl font-bold sm:text-3xl">Pomodoro Timer</h1>
        <p className="mt-2 text-sm text-muted">
          Work in focused rounds, rest on schedule, and let a quiet ambient sound and a gentle chime keep the rhythm.
        </p>
      </header>

      <PomodoroTimer />

      <ToolDocs
        howTo={POMODORO_HOWTO}
        uses={POMODORO_USES}
        shortcuts={POMODORO_SHORTCUTS}
        faqs={POMODORO_FAQS}
        related={[
          { href: "/timer", label: "Countdown Timer" },
          { href: "/stopwatch", label: "Stopwatch" },
          { href: "/alarm-clock", label: "Alarm Clock" },
          { href: "/countdown", label: "Countdown to a Date" },
        ]}
      />
    </>
  );
}
