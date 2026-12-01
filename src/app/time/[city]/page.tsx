import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import FaqList from "@/components/FaqList";
import JsonLd from "@/components/JsonLd";
import CityClock from "@/components/clock/CityClock";
import { RelatedTools } from "@/components/RelatedTools";
import { CITIES, coordsLabel, getCity, relatedCities } from "@/data/cities";
import { cityFaqs } from "@/lib/cityContent";
import { breadcrumbSchema, faqSchema, webAppSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";
import { utcLabel, zoneFacts } from "@/lib/time";

export const dynamic = "force-static";
export const dynamicParams = false; // unknown slugs return 404 instead of rendering

type Props = { params: Promise<{ city: string }> };

export function generateStaticParams() {
  return CITIES.map((c) => ({ city: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city: slug } = await params;
  const c = getCity(slug);
  if (!c) return {};
  const f = zoneFacts(c.tz);
  return buildMetadata({
    title: `Current Time in ${c.city}, ${c.country}`,
    description: `Live local time in ${c.city}, ${c.country}: current time, date, ${utcLabel(f.standard)} offset, daylight saving status and the time difference from your location.`,
    path: `/time/${c.slug}`,
    keywords: [
      `time in ${c.city}`, `current time in ${c.city}`, `what time is it in ${c.city}`,
      `${c.city} time zone`, `${c.country} time`, c.tz,
    ],
  });
}

export default async function CityPage({ params }: Props) {
  const { city: slug } = await params;
  const c = getCity(slug);
  if (!c) notFound();

  const f = zoneFacts(c.tz);
  const faqs = cityFaqs(c, f);
  const related = relatedCities(c, 8);
  const path = `/time/${c.slug}`;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "World Clock", path: "/what-time-is-it" },
    { name: `${c.city}`, path },
  ];

  const rows: [string, string][] = [
    ["City / country", `${c.city}, ${c.country}`],
    ["Region", c.region],
    ["IANA time zone", c.tz],
    ["Time zone name", f.standardName],
    ["Standard UTC offset", utcLabel(f.standard)],
    [
      "Daylight saving time",
      f.observesDst ? `Observed. Clocks move to ${utcLabel(f.dst)} while it is active.` : "Not observed under current rules",
    ],
    ["Coordinates", coordsLabel(c)],
  ];

  return (
    <>
      <JsonLd
        data={[
          webAppSchema({
            name: `Current time in ${c.city}`,
            description: `Live clock for ${c.city}, ${c.country} (${c.tz}).`,
            path,
          }),
          breadcrumbSchema(crumbs),
          faqSchema(faqs),
        ]}
      />
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="fs-hide">
          <Breadcrumbs items={crumbs} />
        </div>

        <CityClock slug={c.slug} name={c.city} country={c.country} tz={c.tz} />

        <div className="fs-hide mt-12 grid max-w-4xl gap-10">
          <section aria-labelledby="facts-h">
            <h2 id="facts-h" className="text-xl font-bold text-ink">Time zone facts for {c.city}</h2>
            <dl className="card mt-4 divide-y divide-line">
              {rows.map(([k, v]) => (
                <div key={k} className="grid gap-1 px-4 py-3 sm:grid-cols-[14rem_1fr]">
                  <dt className="text-sm text-muted">{k}</dt>
                  <dd className="text-sm font-medium text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="about-h" className="prose-content">
            <h2 id="about-h" className="text-xl font-bold text-ink">About time in {c.city}</h2>
            <p className="mt-3 leading-relaxed text-muted">{c.note}</p>
            <p className="mt-3 leading-relaxed text-muted">
              The clock above uses your device’s system time and converts it to {c.tz}, so it keeps ticking
              even if your connection drops. Use the buttons under the clock to add {c.city} to your own list of
              world clocks, make it your reference location, or show it full screen with the <kbd className="rounded border border-line px-1.5 text-xs">F</kbd> key.
              Rules for time zones and daylight saving change from time to time, so check an official source
              before anything time-critical such as travel or legal deadlines.
            </p>
          </section>

          <section aria-labelledby="near-h">
            <h2 id="near-h" className="text-xl font-bold text-ink">Time in nearby cities</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link href={`/time/${r.slug}`} className="chip">{r.city}, {r.country}</Link>
                </li>
              ))}
              <li>
                <Link href="/what-time-is-it" className="chip">All world clocks →</Link>
              </li>
            </ul>
          </section>

          <FaqList faqs={faqs} title={`${c.city} time: frequently asked questions`} />

          <RelatedTools />
        </div>
      </div>
    </>
  );
}
