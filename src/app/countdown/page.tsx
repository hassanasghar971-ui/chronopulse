import { autoMetadata } from "@/lib/seoAuto";
import { PAGE_SEO } from "@/lib/keywords";
import { ToolHead } from "@/components/tools/ToolHead";
import { ToolDocs } from "@/components/tools/ToolDocs";
import { CountdownTool } from "@/components/tools/CountdownTool";
import { COUNTDOWN_FAQS, COUNTDOWN_HOWTO, COUNTDOWN_SHORTCUTS, COUNTDOWN_USES } from "@/lib/toolContentPart2";

export const dynamic = "force-static";

const PATH = "/countdown";
const NAME = PAGE_SEO[PATH].title;
const DESC = PAGE_SEO[PATH].description;

export const metadata = autoMetadata({
  ...PAGE_SEO[PATH],
  path: PATH,
});

export default function CountdownPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <ToolHead
        name={NAME}
        description={DESC}
        path={PATH}
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Countdown", path: PATH },
        ]}
        faqs={COUNTDOWN_FAQS}
      />
      <header className="fs-hide mb-6">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">Countdown Timer to a Date</h1>
        <p className="mt-2 max-w-3xl text-muted">
          Set a target date and time or pick a quick preset, watch days, hours, minutes and seconds tick down, and share
          a link to the exact countdown.
        </p>
      </header>
      <CountdownTool />
      <ToolDocs
        howTo={COUNTDOWN_HOWTO}
        uses={COUNTDOWN_USES}
        shortcuts={COUNTDOWN_SHORTCUTS}
        faqs={COUNTDOWN_FAQS}
        related={[
          { href: "/timer", label: "Timer" },
          { href: "/clock", label: "Digital & Flip Clock" },
          { href: "/map", label: "Time Zone Map" },
          { href: "/", label: "Alarm Clock" },
        ]}
      />
    </div>
  );
}
