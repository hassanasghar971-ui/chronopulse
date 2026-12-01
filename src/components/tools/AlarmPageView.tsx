import Link from "next/link";
import {
  ALARM_FAQS,
  ALARM_HOWTO,
  ALARM_SHORTCUTS,
  ALARM_USES,
  type Faq,
} from "@/lib/toolContent";
import { bedtimes, dayPart, formatHMText, nearbyAlarms, type AlarmPreset } from "@/lib/toolUtils";
import { AlarmClock } from "./AlarmClock";
import { ToolArticle } from "./ToolArticle";
import { ToolHead } from "./ToolHead";

const RELATED = [
  { href: "/timer", title: "Online Timer" },
  { href: "/stopwatch", title: "Stopwatch" },
  { href: "/what-time-is-it", title: "World Clock" },
];

export function AlarmPageView({ preset, schemaPath = "/" }: { preset?: AlarmPreset; schemaPath?: string }) {
  const name = preset ? `Set an Alarm for ${preset.label}` : "Online Alarm Clock";
  const description = preset
    ? `Set an online alarm for ${preset.label} in one click, with five sounds, snooze and a live countdown to the ring time.`
    : "Free online alarm clock with five sounds, snooze, daily repeat, custom labels and browser notifications. No sign-up, no download.";

  const faqs: Faq[] = preset
    ? [
        ...ALARM_FAQS.slice(0, 4),
        {
          q: `How do I know how long is left until ${preset.label}?`,
          a: `After you press Set alarm, the status line shows Rings in Xh Ym and updates every second from your device clock, so it is always correct for your own time zone.`,
        },
      ]
    : ALARM_FAQS;

  const path = preset ? `/alarm/${preset.slug}` : schemaPath;
  const crumbs = preset
    ? [
        { name: "Home", path: "/" },
        { name: "Alarm Clock", path: "/" },
        { name: preset.label, path },
      ]
    : [
        { name: "Home", path: "/" },
        { name: "Alarm Clock", path: schemaPath },
      ];
  // Breadcrumb me duplicate path avoid: Home == Alarm Clock (/) ho to ek hi rakho.
  const uniqueCrumbs = crumbs.filter((c, i, arr) => arr.findIndex((x) => x.path === c.path) === i);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <ToolHead name={name} description={description} path={path} crumbs={uniqueCrumbs} faqs={faqs} />

      <header className="fs-hide mb-6">
        <h1 className="text-3xl font-bold text-ink sm:text-4xl">{name}</h1>
        {preset ? (
          <>
            <p className="mt-3 max-w-3xl text-muted">
              A {preset.label} alarm lands in {dayPart(preset.h24)}. The clock below is already set to that time, so one
              press of Set alarm is all it takes. The status line tells you exactly how many hours and minutes remain.
            </p>
            <p className="mt-2 max-w-3xl text-muted">
              Add a label, pick a sound and choose whether it repeats daily. Everything stays in your browser, and you can
              add more alarms alongside this one.
            </p>
          </>
        ) : (
          <p className="mt-3 max-w-3xl text-muted">
            Set one or many alarms, pick from five built-in sounds, snooze for 5 or 10 minutes and watch a live countdown
            to the next ring. It runs entirely in your browser, so there is nothing to install.
          </p>
        )}
      </header>

      <AlarmClock
        initialHour24={preset ? preset.h24 : undefined}
        initialMinute={preset ? preset.minute : undefined}
      />

      <ToolArticle
        howTo={ALARM_HOWTO}
        uses={ALARM_USES}
        shortcuts={ALARM_SHORTCUTS}
        faqs={faqs}
        related={RELATED}
      >
        {preset && (
          <>
            <section aria-labelledby="bed">
              <h2 id="bed" className="text-2xl font-semibold text-ink">
                Best bedtimes for a {preset.label} alarm
              </h2>
              <p className="mt-3 max-w-3xl text-muted">
                Sleep moves in cycles of roughly 90 minutes. Waking at the end of a cycle tends to feel easier than waking
                in the middle of one. These bedtimes assume about 15 minutes to fall asleep.
              </p>
              <table className="mt-4 w-full max-w-xl text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-muted">
                    <th className="py-2 pe-4 font-medium">Go to bed at</th>
                    <th className="py-2 pe-4 font-medium">Cycles</th>
                    <th className="py-2 font-medium">Sleep</th>
                  </tr>
                </thead>
                <tbody>
                  {bedtimes(preset.h24, preset.minute).map((b) => (
                    <tr key={b.cycles} className="border-b border-line">
                      <td className="py-2 pe-4 digits text-ink">{formatHMText(b.h24, b.minute, true)}</td>
                      <td className="py-2 pe-4 text-muted">{b.cycles}</td>
                      <td className="py-2 text-muted">{b.hours} hours</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <section aria-labelledby="near">
              <h2 id="near" className="text-2xl font-semibold text-ink">
                Other popular alarm times
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {nearbyAlarms(preset.slug).map((p) => (
                  <Link key={p.slug} href={`/alarm/${p.slug}`} className="chip">
                    {p.label}
                  </Link>
                ))}
                <Link href="/" className="chip">
                  Custom alarm
                </Link>
              </div>
            </section>
          </>
        )}
      </ToolArticle>
    </div>
  );
}
