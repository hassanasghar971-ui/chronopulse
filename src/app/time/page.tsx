import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import { CITIES, REGIONS } from "@/data/cities";
import { breadcrumbSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-static";

export const metadata = buildMetadata({
  title: "Current Time in Cities Around the World",
  description:
    "Directory of live city clocks: open the current local time, date, UTC offset and daylight saving details for cities across Asia, Europe, Africa and the Americas.",
  path: "/time",
  keywords: ["time in cities", "world time directory", "current local time by city", "time zones by country"],
});

export default function TimeIndexPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "World Clock", path: "/what-time-is-it" },
          { name: "City clocks", path: "/time" },
        ])}
      />
      <div className="mx-auto max-w-6xl px-4 py-8">
        <Breadcrumbs
          items={[
            { name: "Home", path: "/" },
            { name: "World Clock", path: "/what-time-is-it" },
            { name: "City clocks", path: "/time" },
          ]}
        />
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Current time in cities worldwide</h1>
        <p className="mt-3 max-w-3xl leading-relaxed text-muted">
          Choose a city to open its live clock, with the local date, UTC offset, daylight saving status and the
          difference from your own location. To compare several cities at once, use the{" "}
          <Link href="/what-time-is-it" className="text-accent hover:underline">World Clock</Link>.
        </p>

        <div className="mt-8 grid gap-8 md:grid-cols-2">
          {REGIONS.map((region) => (
            <section key={region} aria-labelledby={`r-${region}`}>
              <h2 id={`r-${region}`} className="text-lg font-bold text-ink">{region}</h2>
              <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                {CITIES.filter((c) => c.region === region).map((c) => (
                  <li key={c.slug}>
                    <Link href={`/time/${c.slug}`} className="text-muted hover:text-accent">
                      {c.city} <span className="text-xs opacity-70">· {c.country}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
