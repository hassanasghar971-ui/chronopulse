import { autoMetadata } from "@/lib/seoAuto";
import { ToolHead } from "@/components/tools/ToolHead";
import { ToolDocs } from "@/components/tools/ToolDocs";
import { CountdownTool } from "@/components/tools/CountdownTool";
import { AudioGuide } from "@/components/tools/AudioGuide";
import { BackgroundTip } from "@/components/tools/BackgroundTip";
import {
  COUNTDOWN_FAQS,
  COUNTDOWN_HOWTO,
  COUNTDOWN_SHORTCUTS,
  COUNTDOWN_USES,
} from "@/lib/toolContentPart2";

export const dynamic = "force-static";

const NAME = "Countdown Timer";
const DESC =
  "Count down to any date or event in days, hours, minutes and seconds. Use quick presets, go full screen and share a link that opens the same countdown for everyone.";

export const metadata = autoMetadata({
  title: "Countdown Timer to Any Date, Shareable Link",
  description: DESC,
  path: "/countdown",
  keywords: ["countdown timer", "countdown to date", "event countdown", "new year countdown", "shareable countdown"],
});

export default function CountdownPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <ToolHead
        name={NAME}
        description={DESC}
        path="/countdown"
        crumbs={[
          { name: "Home", path: "/" },
          { name: NAME, path: "/countdown" },
        ]}
        faqs={COUNTDOWN_FAQS}
      />
      <header className="fs-hide mb-6">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">Countdown to Any Date</h1>
        <p className="mt-2 max-w-3xl text-muted">
          Name your event, pick the moment and watch the time left tick down. Share the link and everyone sees the same
          countdown in their own time zone.
        </p>
      </header>
      <CountdownTool />
      <div className="fs-hide mx-auto mt-4 w-full max-w-3xl space-y-4">
        <AudioGuide />
        <BackgroundTip />
      </div>
      <ToolDocs
        howTo={COUNTDOWN_HOWTO}
        uses={COUNTDOWN_USES}
        shortcuts={COUNTDOWN_SHORTCUTS}
        faqs={COUNTDOWN_FAQS}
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
