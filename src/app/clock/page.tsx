import { autoMetadata } from "@/lib/seoAuto";
import { ToolHead } from "@/components/tools/ToolHead";
import { ToolDocs } from "@/components/tools/ToolDocs";
import { ClockStage } from "@/components/tools/ClockStage";
import { CLOCK_FAQS, CLOCK_HOWTO, CLOCK_SHORTCUTS, CLOCK_USES } from "@/lib/toolContentPart2";

export const dynamic = "force-static";

const NAME = "Digital & Flip Clock";
const DESC =
  "A full-screen digital and flip clock for any time zone. Show seconds, 12 or 24-hour time and the date, keep the screen awake and pick a dark theme.";

export const metadata = autoMetadata({
  title: "Digital & Flip Clock Online, Full Screen",
  description: DESC,
  path: "/clock",
  keywords: ["digital clock", "flip clock online", "full screen clock", "online clock", "desk clock"],
});

export default function ClockPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <ToolHead
        name={NAME}
        description={DESC}
        path="/clock"
        crumbs={[
          { name: "Home", path: "/" },
          { name: NAME, path: "/clock" },
        ]}
        faqs={CLOCK_FAQS}
      />
      <header className="fs-hide mb-6">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">Digital &amp; Flip Clock</h1>
        <p className="mt-2 max-w-3xl text-muted">
          A clean, always-on clock for your desk, classroom or studio. Switch between a digital face and a flip-card
          face, follow any city and go full screen.
        </p>
      </header>
      <ClockStage />
      <ToolDocs
        howTo={CLOCK_HOWTO}
        uses={CLOCK_USES}
        shortcuts={CLOCK_SHORTCUTS}
        faqs={CLOCK_FAQS}
        related={[
          { href: "/", label: "Alarm Clock" },
          { href: "/timer", label: "Timer" },
          { href: "/map", label: "Time Zone Map" },
          { href: "/what-time-is-it", label: "World Clock" },
        ]}
      />
    </div>
  );
}
