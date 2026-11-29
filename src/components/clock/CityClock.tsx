"use client";

import { useEffect, useMemo, useState } from "react";
import { MaximizeIcon } from "@/components/ui/Icons";
import { useLanguage } from "@/context/LanguageContext";
import { useLocation } from "@/context/LocationContext";
import { useSettings } from "@/context/SettingsContext";
import { useFullscreen } from "@/hooks/useFullscreen";
import { useLiveTitle } from "@/hooks/useLiveTitle";
import { useNow } from "@/hooks/useNow";
import {
  formatClock, formatDate, formatDelta, getDtf, nextTransition, relativeParts, utcLabel, zoneFacts, zoned,
  type Transition,
} from "@/lib/time";

interface Props {
  slug: string;
  name: string;
  country: string;
  tz: string;
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="card p-4">
      <dt className="text-xs font-medium uppercase tracking-wider text-muted">{label}</dt>
      <dd className="mt-1.5 text-base font-semibold text-ink">{value}</dd>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </div>
  );
}

export default function CityClock({ slug, name, country, tz }: Props) {
  const { t, lang } = useLanguage();
  const { settings, ready: settingsReady, openDrawer } = useSettings();
  const loc = useLocation();
  const now = useNow();
  const { isFs, toggle } = useFullscreen();

  const facts = useMemo(() => zoneFacts(tz), [tz]);
  const [next, setNext] = useState<Transition | null | undefined>(undefined);
  useEffect(() => {
    setNext(nextTransition(tz, Date.now()));
  }, [tz]);

  const live = settingsReady && loc.ready && now !== null;
  const z = live && now !== null ? zoned(tz, now) : null;
  const refZ = live && now !== null ? zoned(loc.ref.tz, now) : null;
  const clock = z ? formatClock(z, { hour12: settings.hour12, seconds: settings.showSeconds }) : null;
  const rel = z && refZ ? relativeParts(z, refZ) : null;
  const saved = loc.hasCity(slug);

  useLiveTitle(clock ? `${clock.main}${clock.suffix ? " " + clock.suffix : ""} · ${name}` : null);

  let nextText = "…";
  if (next === null) nextText = t("clock.noChange");
  else if (next) {
    const when = getDtf(tz, `${lang}-u-nu-latn`, { dateStyle: "medium", timeStyle: "short" }).format(next.at);
    const delta = next.toMin - next.fromMin;
    nextText = `${when}`;
    nextText += ` · ${t(delta > 0 ? "clock.forward" : "clock.back", { d: formatDelta(delta) })}`;
  }

  const dstNow = !facts.observesDst
    ? t("clock.notObserved")
    : z && z.offsetMin === facts.dst
      ? t("clock.active")
      : t("clock.inactive");

  return (
    <>
      <section aria-label={`${name} clock`} className="fs-stage card px-4 py-8 text-center sm:px-10 sm:py-12">
        <h1 className="text-xl font-bold text-ink sm:text-2xl">
          Current time in {name}, <span className="text-muted">{country}</span>
        </h1>

        <p className="digits fs-big mt-5 text-6xl leading-none sm:text-8xl" aria-live="off">
          {clock ? clock.main : "--:--:--"}
          {clock?.suffix && <span className="ms-3 text-2xl font-semibold text-muted sm:text-4xl">{clock.suffix}</span>}
        </p>

        {settings.showDate && now !== null && live && (
          <p className="mt-4 text-lg text-muted">{formatDate(tz, lang, now, "long")}</p>
        )}
        {rel && (
          <p className="mt-2 text-base font-semibold text-accent">
            {t(rel.key)}, {rel.diff}
            <span className="ms-2 text-sm font-normal text-muted">({loc.ref.label})</span>
          </p>
        )}

        <div className="fs-hide mt-7 flex flex-wrap items-center justify-center gap-2.5">
          {saved ? (
            <button type="button" className="btn btn-ghost" onClick={() => loc.removeCity(slug)}>{t("card.remove")}</button>
          ) : (
            <button type="button" className="btn btn-ghost" onClick={() => loc.addCity(slug)}>{t("card.add")}</button>
          )}
          <button type="button" className="btn btn-ghost" onClick={() => loc.setRefKey(`city:${slug}`)}>
            {t("card.setLocation")}
          </button>
          <button type="button" className="btn btn-ghost" onClick={openDrawer}>{t("settings.title")}</button>
          <button type="button" className="btn btn-primary" onClick={() => void toggle()}>
            <MaximizeIcon width={16} height={16} />
            {t("clock.fullscreen")}
          </button>
        </div>

        <button type="button" onClick={() => void toggle()} className="fs-show btn btn-ghost mt-8 opacity-60 hover:opacity-100">
          {isFs ? t("clock.exitFullscreen") : ""}
        </button>
      </section>

      <dl className="fs-hide mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label={t("clock.utcNow")} value={z ? utcLabel(z.offsetMin) : "…"} sub={tz} />
        <Stat label={t("clock.dstNow")} value={z ? dstNow : "…"} />
        <Stat label={t("clock.nextChange")} value={nextText} />
        <Stat
          label={t("clock.diff")}
          value={rel ? `${t(rel.key)}, ${rel.diff}` : "…"}
          sub={rel ? loc.ref.label : undefined}
        />
      </dl>
    </>
  );
}
