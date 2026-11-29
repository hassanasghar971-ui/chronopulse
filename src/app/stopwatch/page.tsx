import { Stopwatch } from "@/components/tools/Stopwatch";
import { ToolArticle } from "@/components/tools/ToolArticle";
import { ToolHead } from "@/components/tools/ToolHead";
import { buildMetadata } from "@/lib/seo";
import { SW_FAQS, SW_HOWTO, SW_SHORTCUTS, SW_USES } from "@/lib/toolContent";

export const dynamic = "force-static";

const TITLE = "Online Stopwatch: Lap Timer with Split Times";
const DESC =
  "Free online stopwatch with lap and split times, fastest and slowest lap highlight, selectable precision, auto-save, CSV export and Full-Screen mode.";

export const metadata = buildMetadata({
  title: TITLE,
  description: DESC,
  path: "/stopwatch",
  keywords: ["online stopwatch", "lap timer", "split time", "stopwatch with laps"],
});

export default function Page() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <ToolHead
        name="Online Stopwatch"
        description={DESC}
        path="/stopwatch"
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Stopwatch", path: "/stopwatch" },
        ]}
        faqs={SW_FAQS}
      />
      <header className="fs-hide mb-6">
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">Online Stopwatch</h1>
        <p className="mt-3 max-w-3xl text-muted">
          Time anything down to the millisecond, record laps with split differences and export them as CSV. Your time is
          saved automatically, so a reload or a closed tab never loses progress.
        </p>
      </header>

      <Stopwatch />

      <ToolArticle
        howTo={SW_HOWTO}
        uses={SW_USES}
        shortcuts={SW_SHORTCUTS}
        faqs={SW_FAQS}
        related={[
          { href: "/timer", title: "Online Timer" },
          { href: "/", title: "Alarm Clock" },
          { href: "/pomodoro", title: "Pomodoro" },
        ]}
      />
    </div>
  );
}
