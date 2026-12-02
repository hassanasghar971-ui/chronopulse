import { autoMetadata } from "@/lib/seoAuto";
import { PAGE_SEO } from "@/lib/keywords";
import { ToolHead } from "@/components/tools/ToolHead";
import { ToolDocs } from "@/components/tools/ToolDocs";
import { MapStage } from "@/components/tools/MapStage";
import { MAP_FAQS, MAP_HOWTO, MAP_SHORTCUTS, MAP_USES } from "@/lib/toolContentPart2";

export const dynamic = "force-static";

const PATH = "/map";
const NAME = PAGE_SEO[PATH].title;
const DESC = PAGE_SEO[PATH].description;

export const metadata = autoMetadata({
  ...PAGE_SEO[PATH],
  path: PATH,
});

export default function MapPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <ToolHead
        name={NAME}
        description={DESC}
        path={PATH}
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Time Zone Map", path: PATH },
        ]}
        faqs={MAP_FAQS}
      />
      <header className="fs-hide mb-6">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">Time Zone Map: UTC Offsets with Day and Night</h1>
        <p className="mt-2 max-w-3xl text-muted">
          Tap a city or a UTC offset to see its local time, compare it with yours and watch where the sun is shining
          right now.
        </p>
      </header>
      <MapStage />
      <ToolDocs
        howTo={MAP_HOWTO}
        uses={MAP_USES}
        shortcuts={MAP_SHORTCUTS}
        faqs={MAP_FAQS}
        related={[
          { href: "/what-time-is-it", label: "World Clock" },
          { href: "/clock", label: "Digital & Flip Clock" },
          { href: "/countdown", label: "Countdown" },
          { href: "/", label: "Alarm Clock" },
        ]}
      />
    </div>
  );
}
