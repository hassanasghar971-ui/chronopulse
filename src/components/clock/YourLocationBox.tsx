"use client";

import { useMemo } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useLocation } from "@/context/LocationContext";
import { useSettings } from "@/context/SettingsContext";
import { CITIES_SORTED, cityLabel } from "@/data/cities";
import { useLiveTitle } from "@/hooks/useLiveTitle";
import { useNow } from "@/hooks/useNow";
import { allTimeZones, formatClock, formatDate, relativeParts, utcLabel, zoned } from "@/lib/time";

export default function YourLocationBox() {
  const { t, lang } = useLanguage();
  const { settings, ready: settingsReady } = useSettings();
  const loc = useLocation();
  const now = useNow();

  const live = settingsReady && loc.ready && now !== null;
  const refZ = live && now !== null ? zoned(loc.ref.tz, now) : null;
  const devZ = live && now !== null ? zoned(loc.deviceTz, now) : null;
  const clock = refZ ? formatClock(refZ, { hour12: settings.hour12, seconds: settings.showSeconds }) : null;
  const rel = refZ && devZ ? relativeParts(devZ, refZ) : null;

  useLiveTitle(clock ? `${clock.main}${clock.suffix ? " " + clock.suffix : ""} · ${loc.ref.label}` : null);

  // Only built after mount (the select itself renders only when ready), so no hydration mismatch.
  const zones = useMemo(() => (loc.ready ? allTimeZones() : []), [loc.ready]);

  return (
    <section aria-labelledby="loc-heading" className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="loc-heading" className="text-sm font-semibold uppercase tracking-wider text-muted">
          {t("loc.title")}
        </h2>
        {loc.ready && (
          <span className="rounded-full border border-line bg-elevated px-3 py-1 text-xs text-muted">
            {loc.ref.isDevice ? t("loc.auto") : t("loc.custom")}
          </span>
        )}
      </div>

      <div className="mt-4 grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
        <div className="min-h-[8.5rem]">
          {clock && now !== null && refZ ? (
            <>
              <p className="text-lg font-semibold text-ink">{loc.ref.label}</p>
              <p className="digits mt-1 text-5xl leading-none sm:text-7xl">
                {clock.main}
                {clock.suffix && <span className="ms-2 text-xl font-semibold text-muted sm:text-2xl">{clock.suffix}</span>}
              </p>
              {settings.showDate && <p className="mt-2 text-muted">{formatDate(loc.ref.tz, lang, now, "long")}</p>}
            </>
          ) : (
            <p className="text-muted">{t("loc.detecting")}</p>
          )}
        </div>

        {rel && refZ && (
          <dl className="grid gap-3 text-sm md:min-w-[17rem]">
            <div>
              <dt className="text-muted">{t("loc.offset")}</dt>
              <dd className="font-semibold text-accent">{t(rel.key)}, {rel.diff}</dd>
            </div>
            <div>
              <dt className="text-muted">{t("loc.timezone")}</dt>
              <dd className="font-semibold text-ink">
                {loc.ref.tz} <span className="font-normal text-muted">({utcLabel(refZ.offsetMin)})</span>
              </dd>
            </div>
            {!loc.ref.isDevice && (
              <div>
                <dt className="text-muted">{t("loc.deviceZone")}</dt>
                <dd className="text-ink">{loc.deviceTz}</dd>
              </div>
            )}
          </dl>
        )}
      </div>

      {loc.ready && (
        <div className="mt-5 flex flex-wrap items-end gap-3 border-t border-line pt-4">
          <div className="min-w-[14rem] flex-1">
            <label htmlFor="loc-select" className="mb-1.5 block text-sm font-medium text-ink">
              {t("loc.change")}
            </label>
            <select
              id="loc-select"
              value={loc.refKey ?? ""}
              onChange={(e) => loc.setRefKey(e.target.value || null)}
              className="w-full rounded-xl border border-line bg-elevated px-3 py-2.5 text-ink"
            >
              <option value="">{t("loc.useDevice")}</option>
              <optgroup label={t("loc.cities")}>
                {CITIES_SORTED.map((c) => (
                  <option key={c.slug} value={`city:${c.slug}`}>{cityLabel(c)}</option>
                ))}
              </optgroup>
              {zones.length > 0 && (
                <optgroup label={t("loc.allZones")}>
                  {zones.map((z) => (
                    <option key={z} value={`tz:${z}`}>{z.replace(/_/g, " ")}</option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>
          {!loc.ref.isDevice && (
            <button type="button" className="btn btn-ghost" onClick={() => loc.setRefKey(null)}>
              {t("loc.useDevice")}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
