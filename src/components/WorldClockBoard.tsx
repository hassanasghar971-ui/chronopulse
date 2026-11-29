"use client";

import { useDeferredValue, useMemo, useState } from "react";
import CityCard from "@/components/clock/CityCard";
import { CloseIcon, SearchIcon } from "@/components/ui/Icons";
import { useLanguage } from "@/context/LanguageContext";
import { useLocation } from "@/context/LocationContext";
import { useSettings } from "@/context/SettingsContext";
import { CITY_BY_SLUG, searchCities, type City } from "@/data/cities";
import { useNow } from "@/hooks/useNow";
import { zoned } from "@/lib/time";

const GRID = "mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3";

export default function WorldClockBoard() {
  const { t } = useLanguage();
  const { ready: settingsReady } = useSettings();
  const loc = useLocation();
  const now = useNow();
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query);
  const searching = deferred.trim().length > 0;

  const list = useMemo<City[]>(() => {
    if (searching) return searchCities(deferred);
    return loc.cities.map((s) => CITY_BY_SLUG.get(s)).filter((x): x is City => !!x);
  }, [searching, deferred, loc.cities]);

  const live = settingsReady && loc.ready && now !== null;
  const refZ = live && now !== null ? zoned(loc.ref.tz, now) : null;

  return (
    <section aria-labelledby="board-heading" className="mt-8">
      <h2 id="board-heading" className="sr-only">World clock</h2>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[16rem] flex-1">
          <SearchIcon className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("world.search")}
            aria-label={t("world.search")}
            autoComplete="off"
            className="w-full rounded-xl border border-line bg-surface py-2.5 pe-10 ps-10 text-ink placeholder:text-muted focus:border-accent"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={t("world.clear")}
              className="absolute end-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted hover:text-ink"
            >
              <CloseIcon width={16} height={16} />
            </button>
          )}
        </div>
        {!searching && (
          <button type="button" onClick={loc.resetCities} className="btn btn-ghost">
            {t("world.reset")}
          </button>
        )}
      </div>

      <p className="mt-4 text-sm font-semibold text-ink" aria-live="polite">
        {searching ? t("world.found", { n: list.length }) : t("world.myClocks", { n: list.length })}
      </p>
      {searching && <p className="mt-1 text-xs text-muted">{t("world.hintAdd")}</p>}

      {!live || !refZ || now === null ? (
        <div className={GRID} aria-hidden>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card min-h-[10.5rem] animate-pulse" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <p className="card mt-4 p-6 text-center text-muted">
          {searching ? t("world.noResults") : t("world.emptyList")}
        </p>
      ) : (
        <div className={GRID}>
          {list.map((city) => (
            <CityCard key={city.slug} city={city} now={now} refZ={refZ} />
          ))}
        </div>
      )}
    </section>
  );
}
