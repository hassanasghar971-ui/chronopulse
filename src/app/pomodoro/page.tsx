import { autoMetadata } from "@/lib/seoAuto";
import { PAGE_SEO } from "@/lib/keywords";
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
const NAME = PAGE_SEO[PATH].title;
const DESC = PAGE_SEO[PATH].description;

export const metadata = autoMetadata({
  ...PAGE_SEO[PATH],
  path: PATH,
});

export default function PomodoroPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <ToolHead
        name={NAME}
        description={DESC}
        path={PATH}
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Pomodoro", path: PATH },
        ]}
        faqs={POMODORO_FAQS}
      />

      <header className="fs-hide mx-auto mb-6 max-w-3xl px-4 text-center">
        <h1 className="text-2xl font-bold sm:text-3xl">Pomodoro Timer with Rain Sound and 25/5 Presets</h1>
        <p className="mt-2 text-sm text-muted">
          Alternate focused work sessions with short and long breaks, add optional rain or white noise, and keep
          steady momentum.
        </p>
      </header>

      <PomodoroTimer />

      <ToolDocs
        howTo={POMODORO_HOWTO}
        uses={POMODORO_USES}
        shortcuts={POMODORO_SHORTCUTS}
        faqs={POMODORO_FAQS}
        related={[
          { href: "/timer", label: "Timer" },
          { href: "/stopwatch", label: "Stopwatch" },
          { href: "/clock", label: "Digital & Flip Clock" },
          { href: "/", label: "Alarm Clock" },
        ]}
      />
    </div>
  );
}
