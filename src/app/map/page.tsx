import { autoMetadata } from "@/lib/seoAuto";
import { ToolHead } from "@/components/tools/ToolHead";
import { ToolDocs } from "@/components/tools/ToolDocs";
import { MapStage } from "@/components/tools/MapStage";
import { MAP_FAQS, MAP_HOWTO, MAP_SHORTCUTS, MAP_USES } from "@/lib/toolContentPart2";

export const dynamic = "force-static";

const NAME = "Time Zone Map";
const DESC =
  "An interactive world time zone map with UTC offsets from -12 to +14, a live day and night shadow, clickable cities and a side-by-side comparison with your local time.";

export const metadata = autoMetadata({
  title: "World Time Zone Map, Live Day and Night",
  description: DESC,
  path: "/map",
  keywords: ["time zone map", "world time zones", "UTC offset map", "day night map", "interactive time zone map"],
});

export default function MapPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <ToolHead
        name={NAME}
        description={DESC}
        path="/map"
        crumbs={[
          { name: "Home", path: "/" },
          { name: NAME, path: "/map" },
        ]}
        faqs={MAP_FAQS}
      />
      <header className="fs-hide mb-6">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">Interactive Time Zone Map</h1>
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
