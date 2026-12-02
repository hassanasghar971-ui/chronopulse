import { autoMetadata } from "@/lib/seoAuto";
import { PAGE_SEO } from "@/lib/keywords";
import { ToolHead } from "@/components/tools/ToolHead";
import { ToolDocs } from "@/components/tools/ToolDocs";
import { TimeConverter } from "@/components/tools/TimeConverter";
import {
  CONVERTER_FAQS,
  CONVERTER_HOWTO,
  CONVERTER_SHORTCUTS,
  CONVERTER_USES,
} from "@/lib/toolContentPart3";

export const dynamic = "force-static";

const PATH = "/time-converter";
const NAME = PAGE_SEO[PATH].title;
const DESC = PAGE_SEO[PATH].description;

export const metadata = autoMetadata({
  ...PAGE_SEO[PATH],
  path: PATH,
});

export default function TimeConverterPage() {
  return (
    <>
      <ToolHead
        name={NAME}
        description={DESC}
        path={PATH}
        crumbs={[
          { name: "Home", path: "/" },
          { name: "Time Zone Converter", path: PATH },
        ]}
        faqs={CONVERTER_FAQS}
      />

      <header className="fs-hide mx-auto mb-4 max-w-3xl px-4 text-center">
        <h1 className="text-2xl font-bold sm:text-3xl">Compare Time Zones &amp; Find Overlapping Work Hours</h1>
        <p className="mt-2 text-sm text-muted">
          Line up several cities, find a time that suits everyone, and share the result with one link.
        </p>
      </header>

      <TimeConverter />

      <ToolDocs
        howTo={CONVERTER_HOWTO}
        uses={CONVERTER_USES}
        shortcuts={CONVERTER_SHORTCUTS}
        faqs={CONVERTER_FAQS}
        related={[
          { href: "/what-time-is-it", label: "World Clock" },
          { href: "/map", label: "Time Zone Map" },
          { href: "/countdown", label: "Countdown to a Date" },
          { href: "/alarm-clock", label: "Alarm Clock" },
        ]}
      />
    </>
  );
}
