import FaqList from "@/components/FaqList";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import WorldClockBoard from "@/components/clock/WorldClockBoard";
import YourLocationBox from "@/components/clock/YourLocationBox";
import { RelatedTools } from "@/components/RelatedTools";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbSchema, faqSchema, webAppSchema } from "@/lib/schema";
import Link from "next/link";

export const dynamic = "force-static";

const TITLE = "World Clock: Current Time in Any City or Country";
const DESC =
  "Check the current time and date in any city or country, compare it with your own location, build a personal list of world clocks and open a full-screen clock for every city.";

export const metadata = buildMetadata({
  title: TITLE,
  description: DESC,
  path: "/what-time-is-it",
  keywords: [
    "world clock", "what time is it", "current time in any city", "time in other countries",
    "time difference between cities", "local time now", "world time",
  ],
});

const FAQS = [
  {
    q: "How do I check the current time in another country or city?",
    a: "Type a city or country name into the search box above the cards. Results appear instantly, each with its live time, date and offset from your location. Open the card’s ⋮ menu to add it to your list, or select the city name to open its dedicated clock page.",
  },
  {
    q: "What does “Today, +3 H” mean on a city card?",
    a: "The city’s local calendar date is the same as yours and its clock is 3 hours ahead of your location. “Tomorrow” means the city is already on the next calendar day, and “Yesterday” means it is still on the previous day. A minus sign means the city is behind your location.",
  },
  {
    q: "How does the site know my time zone?",
    a: "Your browser reports its IANA time zone (for example Asia/Karachi) through a standard JavaScript feature. No GPS or permission prompt is involved, and the value is read locally. Some privacy-focused browsers report UTC instead; if that happens, pick the correct place with “Change location”.",
  },
  {
    q: "Where are my city list and display settings saved?",
    a: "In your browser’s local storage on the device you are using. Clearing site data resets them to the defaults, and they are not synced between devices.",
  },
  {
    q: "Does the world clock handle daylight saving time automatically?",
    a: "Yes. Every card uses the time zone rules built into your browser, so clocks move at the right moment for each region. Each city’s dedicated page also shows whether daylight saving time is active today and when the next change happens.",
  },
];

export default function WorldClockPage() {
  return (
    <>
      <JsonLd
        data={[
          webAppSchema({ name: "World Clock", description: DESC, path: "/what-time-is-it" }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "World Clock", path: "/what-time-is-it" },
          ]),
          faqSchema(FAQS),
        ]}
      />
      <div className="mx-auto max-w-6xl px-4 py-8">
        <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "World Clock", path: "/what-time-is-it" }]} />
        <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          World Clock: Current Time in Every City
        </h1>
        <p className="prose-content mt-3 max-w-3xl leading-relaxed text-muted">
          See the exact local time in cities across the world, side by side with your own. Search for a place,
          keep the cities you care about on one screen, and open a dedicated clock for any of them.
        </p>

        <div className="mt-6">
          <YourLocationBox />
        </div>
        <WorldClockBoard />

        <div className="fs-hide prose-content mt-14 grid max-w-4xl gap-10">
          <section>
            <h2 className="text-xl font-bold text-ink">How to use the world clock</h2>
            <ol className="mt-3 list-decimal space-y-2 ps-5 leading-relaxed text-muted">
              <li>Check the <strong className="text-ink">Your location</strong> box. It shows your current time, date and time zone, taken from your device.</li>
              <li>Use <strong className="text-ink">Change location</strong> if you want to compare everything against another city, for example your office or a relative’s home.</li>
              <li>Search for any city or country. Matching cards show the live time and the offset from your reference location.</li>
              <li>Open a card’s <strong className="text-ink">⋮ menu</strong> to add or remove it from <em>My clocks</em>, set it as your location, or open its page.</li>
              <li>Open <strong className="text-ink">Settings</strong> to switch between 12-hour and 24-hour time, hide seconds or the date, and pick a colour theme. Your choices are saved in this browser.</li>
            </ol>
          </section>

          <section>
            <h2 className="text-xl font-bold text-ink">Reading the offset labels</h2>
            <p className="mt-3 leading-relaxed text-muted">
              Each card compares a city with your reference location at the same instant. The hours part is the
              difference between the two clocks, and the word before it tells you whether the city is on your
              calendar day, the next one or the previous one. That is useful when you plan a call: a card showing
              “Tomorrow, +13 H” means that when you are finishing your evening, the other person has already
              started their next morning.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-ink">Everyday uses</h2>
            <ul className="mt-3 list-disc space-y-2 ps-5 leading-relaxed text-muted">
              <li>Scheduling meetings and calls with teammates, clients or family in other countries.</li>
              <li>Checking whether a business or support desk abroad is open before you call.</li>
              <li>Following live events, markets, matches and launches that are announced in another time zone.</li>
              <li>Planning travel, flight arrivals and jet-lag recovery.</li>
            </ul>
            <p className="mt-3 leading-relaxed text-muted">
              Looking for a specific place? Browse the full <Link href="/time" className="text-accent hover:underline">directory of city clocks</Link>.
            </p>
          </section>
        </div>

        <div className="fs-hide max-w-4xl">
          <FaqList faqs={FAQS} />
        </div>

        <RelatedTools />
      </div>
    </>
  );
}
