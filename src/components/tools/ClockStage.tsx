"use client";

import { useEffect, useMemo, useState } from "react";
import { CITIES } from "@/data/cities";
import { useSettings } from "@/context/SettingsContext";
import { useLanguage } from "@/context/LanguageContext";
import { useLocation } from "@/context/LocationContext";
import { useNow } from "@/hooks/useNow";
import { usePersistentState } from "@/hooks/usePersistentState";
import { useHotkeys } from "@/hooks/useHotkeys";
import { useFullscreen } from "@/hooks/useFullscreen";
import { useLiveTitle } from "@/hooks/useLiveTitle";
import { useWakeLock } from "@/hooks/useWakeLock";
import { useTr } from "@/hooks/useTr";
import { StageControls } from "@/components/tools/StageControls";
import { EMPTY_PARTS, FIELD_CLASS, clockPartsAt, dateLine, offsetMinutes, utcLabel } from "@/lib/clockUtils";

type Prefs = { style: "digital" | "flip"; zone: string };
const DEFAULT_PREFS: Prefs = { style: "digital", zone: "device" };

function sanitizePrefs(raw: unknown): Prefs {
  if (!raw || typeof raw !== "object") return DEFAULT_PREFS;
  const r = raw as { style?: unknown; zone?: unknown };
  const style = r.style === "flip" ? "flip" : "digital";
  const zone =
    typeof r.zone === "string" && (r.zone === "device" || CITIES.some((c) => c.slug === r.zone))
      ? r.zone
      : "device";
  return { style, zone };
}

function FlipDigit({ value }: { value: string }) {
  const [st, setSt] = useState({ cur: value, prev: value, n: 0 });

  useEffect(() => {
    setSt((s) => (s.cur === value ? s : { cur: value, prev: s.cur, n: s.n + 1 }));
  }, [value]);

  const { cur, prev, n } = st;
  return (
    <span className="flip-card" aria-hidden="true">
      <span className="flip-half flip-top bg-elevated">
        <span className="flip-glyph flip-glyph-top text-digits">{cur}</span>
      </span>
      <span className="flip-half flip-bottom bg-elevated">
        <span className="flip-glyph flip-glyph-bottom text-digits">{n > 0 ? prev : cur}</span>
      </span>
      {n > 0 ? (
        <span key={n} className="contents">
          <span className="flip-half flip-top flip-flap-top bg-elevated">
            <span className="flip-glyph flip-glyph-top text-digits">{prev}</span>
          </span>
          <span className="flip-half flip-bottom flip-flap-bottom bg-elevated">
            <span className="flip-glyph flip-glyph-bottom text-digits">{cur}</span>
          </span>
        </span>
      ) : null}
    </span>
  );
}

function FlipGroup({ value }: { value: string }) {
  return (
    <span className="flex items-center gap-[0.06em]">
      {value.split("").map((d, i) => (
        <FlipDigit key={i} value={d} />
      ))}
    </span>
  );
}

export function ClockStage() {
  const tr = useTr();
  const { settings, openDrawer } = useSettings();
  const { lang } = useLanguage();
  const loc = useLocation();
  const now = useNow();
  const fs = useFullscreen();
  const wake = useWakeLock({ when: true });
  const [prefs, setPrefs] = usePersistentState("cp:clock:v1", DEFAULT_PREFS, sanitizePrefs);

  const hour12 = Boolean(settings.hour12);
  const showSeconds = Boolean(settings.showSeconds);
  const showDate = Boolean(settings.showDate);

  const deviceTz = loc.deviceTz || "UTC";
  const city = prefs.zone === "device" ? undefined : CITIES.find((c) => c.slug === prefs.zone);
  const tz = city ? city.tz : deviceTz;
  const label = city ? `${city.city}, ${city.country}` : tr("clock.yourLocation", "Your Location");

  const sorted = useMemo(() => [...CITIES].sort((a, b) => a.city.localeCompare(b.city)), []);

  const parts = now === null ? EMPTY_PARTS : clockPartsAt(now, tz, hour12);
  const off = now === null ? 0 : offsetMinutes(now, tz);

  const toggleStyle = () => setPrefs({ ...prefs, style: prefs.style === "flip" ? "digital" : "flip" });

  useHotkeys({ " ": toggleStyle, f: () => fs.toggle() }, true);

  useLiveTitle(
    now === null
      ? null
      : `${parts.h}:${parts.m}${showSeconds ? ":" + parts.s : ""}${parts.ap ? " " + parts.ap : ""} · ${label}`,
  );

  const hh = parts.h.length === 1 ? `0${parts.h}` : parts.h;

  return (
    <section className="fs-stage flex flex-col gap-4" aria-label={tr("clock.aria", "Clock display")}>
      <div className="card flex min-h-[14rem] flex-col items-center justify-center gap-4 p-6 sm:p-10">
        {prefs.style === "flip" ? (
          <div className="flip-wrap digits flex items-center justify-center gap-[0.12em]" aria-live="off">
            <FlipGroup value={hh} />
            <span className="text-[0.55em] text-muted">:</span>
            <FlipGroup value={parts.m} />
            {showSeconds ? (
              <>
                <span className="text-[0.55em] text-muted">:</span>
                <FlipGroup value={parts.s} />
              </>
            ) : null}
            {parts.ap ? <span className="self-end pb-[0.1em] text-[0.22em] font-semibold text-muted">{parts.ap}</span> : null}
          </div>
        ) : (
          <div
            className="clock-digital digits flex items-baseline justify-center gap-[0.12em] font-semibold leading-none tabular-nums text-digits"
            aria-live="off"
          >
            <span>
              {parts.h}:{parts.m}
            </span>
            {showSeconds ? <span className="text-[0.55em] text-muted">:{parts.s}</span> : null}
            {parts.ap ? <span className="text-[0.3em] text-muted">{parts.ap}</span> : null}
          </div>
        )}

        {showDate && now !== null ? (
          <p className="text-center text-base text-ink sm:text-lg">{dateLine(now, tz, lang)}</p>
        ) : (
          <p className="text-base sm:text-lg">&nbsp;</p>
        )}
        <p className="text-center text-sm text-muted">
          {label} · <span className="tabular-nums">{now === null ? "UTC" : utcLabel(off)}</span>
        </p>
      </div>

      <StageControls isFs={fs.isFs} onFullscreen={() => fs.toggle()} wake={wake} />

      <div className="fs-hide card flex flex-col gap-4 p-4">
        <div className="flex flex-wrap items-end gap-4">
          <div role="group" aria-label={tr("clock.style", "Clock style")}>
            <p className="mb-1 text-xs text-muted">{tr("clock.style", "Clock style")}</p>
            <div className="flex gap-2">
              <button
                type="button"
                className={`btn ${prefs.style === "digital" ? "btn-primary" : "btn-ghost"}`}
                aria-pressed={prefs.style === "digital"}
                onClick={() => setPrefs({ ...prefs, style: "digital" })}
              >
                {tr("clock.digital", "Digital")}
              </button>
              <button
                type="button"
                className={`btn ${prefs.style === "flip" ? "btn-primary" : "btn-ghost"}`}
                aria-pressed={prefs.style === "flip"}
                onClick={() => setPrefs({ ...prefs, style: "flip" })}
              >
                {tr("clock.flip", "Flip")}
              </button>
            </div>
          </div>

          <label className="min-w-[12rem] flex-1">
            <span className="mb-1 block text-xs text-muted">{tr("clock.zone", "Time zone")}</span>
            <select
              className={FIELD_CLASS}
              value={prefs.zone}
              onChange={(e) => setPrefs({ ...prefs, zone: e.target.value })}
            >
              <option value="device">
                {tr("clock.yourLocation", "Your Location")} ({deviceTz.replace(/_/g, " ")})
              </option>
              {sorted.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.city}, {c.country}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-ghost" onClick={() => openDrawer()}>
            {tr("clock.openSettings", "Display settings")}
          </button>
          <p className="text-xs text-muted">
            {tr("clock.settingsHint", "12/24-hour, seconds, date and colours are in Display Settings.")}
          </p>
        </div>
      </div>
    </section>
  );
}

export default ClockStage;
