import { autoMetadata } from "@/lib/seoAuto";
import { PAGE_SEO } from "@/lib/keywords";
import { ToolHead } from "@/components/tools/ToolHead";
import { ToolDocs } from "@/components/tools/ToolDocs";
import { ClockStage } from "@/components/tools/ClockStage";
import { CLOCK_FAQS, CLOCK_HOWTO, CLOCK_SHORTCUTS, CLOCK_USES } from "@/lib/toolContentPart2";

export const dynamic = "force-static";

const PATH = "/clock";
const NAME = PAGE_SEO[PATH].title;
const DESC = PAGE_SEO[PATH].description;

export const metadata = autoMetadata({
  ...PAGE_SEO[PATH],
  path: PATH,
});

export default function ClockPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <ToolHead
        name={NAME}
        description={DESC}
        path={PATH}
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Digital & Flip Clock", path: PATH },
        ]}
        faqs={CLOCK_FAQS}
      />
      <header className="fs-hide mb-6">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">Full Screen Digital &amp; Flip Clock</h1>
        <p className="mt-2 max-w-3xl text-muted">
          Switch between digital and flip styles, pick any time zone, adjust display settings and keep your screen awake
          for desk, study or classroom use.
        </p>
      </header>
      <ClockStage />
      <ToolDocs
        howTo={CLOCK_HOWTO}
        uses={CLOCK_USES}
        shortcuts={CLOCK_SHORTCUTS}
        faqs={CLOCK_FAQS}
        related={[
          { href: "/what-time-is-it", label: "World Clock" },
          { href: "/map", label: "Time Zone Map" },
          { href: "/countdown", label: "Countdown" },
          { href: "/", label: "Alarm Clock" },
        ]}
      />
    </div>
  );
}
