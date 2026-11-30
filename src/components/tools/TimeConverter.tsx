"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CITIES_SORTED } from "@/data/cities";
import { useNow } from "@/hooks/useNow";
import { usePersistentState } from "@/hooks/usePersistentState";
import { useHotkeys } from "@/hooks/useHotkeys";
import { useFullscreen } from "@/hooks/useFullscreen";
import { useLiveTitle } from "@/hooks/useLiveTitle";
import { useFavorites } from "@/hooks/useFavorites";
import { useTr } from "@/hooks/useTr";
import { useLanguage } from "@/context/LanguageContext";
import { useSettings } from "@/context/SettingsContext";
import { StageControls } from "@/components/tools/StageControls";
import { ShareButton } from "@/components/tools/ShareButton";
import { FIELD_CLASS, dateLine, offsetMinutes, utcLabel } from "@/lib/clockUtils";
import { copyText } from "@/lib/share";
import {
  CONVERTER_PRESETS,
  DEFAULT_CONVERTER,
  DEFAULT_ZONES,
  MAX_ZONES,
  UTC_ID,
  formatMinutes,
  localDayNumber,
  localMinutes,
  msToWall,
  overlapRanges,
  parseZoneParam,
  resolveZone,
  sanitizeConverterState,
  sanitizeZones,
  statusOf,
  validTz,
  wallToMs,
  type ConverterPreset,
  type ConverterState,
  type ZoneInfo,
} from "@/lib/converter";

const chipCls = (on: boolean) => `chip ${on ? "!border-accent !text-accent" : ""}`;
const smallBtn = "btn btn-ghost !px-3 !py-1 text-xs";

type Props = { initial?: string[] };

export function TimeConverter({ initial }: Props) {
  const tr = useTr();
  const { lang } = useLanguage();
  const { settings } = useSettings();
  const h12 = settings.hour12;
  const now = useNow();
  const { isFs, toggle: toggleFs } = useFullscreen();

  const [state, setState, ready] = usePersistentState<ConverterState>(
    "cp:converter:v1",
    DEFAULT_CONVERTER,
    sanitizeConverterState,
  );
  const pins = useFavorites("cp:converter:pins:v1", 12);
  const [fixedMs, setFixedMs] = useState<number | null>(null);
  const [copied, setCopied] = useState<"" | "ok" | "fail">("");

  const stateRef = useRef(state);
  stateRef.current = state;

  const commit = useCallback(
    (patch: Partial<ConverterState>) => {
      const next = { ...stateRef.current, ...patch };
      if (!next.zones.includes(next.base)) next.base = next.zones[0];
      stateRef.current = next;
      setState(next);
    },
    [setState],
  );

  // shared link / pair page -> apply once after saved state has loaded
  const applied = useRef(false);
  useEffect(() => {
    if (!ready || applied.current) return;
    applied.current = true;
    const q = new URLSearchParams(window.location.search);
    let zs = parseZoneParam(q.get("z"));
    if (!zs.length && initial && initial.length) zs = sanitizeZones(initial);
    if (zs.length) {
      const b = q.get("base");
      commit({ zones: zs, base: b && zs.includes(b) ? b : zs[0] });
    }
    const t = Number(q.get("t"));
    if (Number.isFinite(t) && t > 0) {
      const ms = t < 1e11 ? t * 1000 : t; // accept seconds or milliseconds
      if (ms > 9.46e11 && ms < 4.1e12) setFixedMs(ms);
    }
  }, [ready, initial, commit]);

  const zones = useMemo(
    () => state.zones.map(resolveZone).filter((z): z is ZoneInfo => z !== null),
    [state.zones],
  );
  const baseZone = zones.find((z) => z.id === state.base) ?? zones[0];
  const instant = fixedMs ?? now;

  const baseDate =
    instant !== null && baseZone ? msToWall(instant, baseZone.tz).slice(0, 10) : "";

  const overlap = useMemo(() => {
    if (!baseDate || !baseZone || zones.length < 2) return [];
    return overlapRanges(
      zones.map((z) => z.tz),
      baseZone.tz,
      baseDate,
      state.workStart,
      state.workEnd,
    );
  }, [baseDate, baseZone, zones, state.workStart, state.workEnd]);

  const timeOf = (z: ZoneInfo) =>
    instant === null ? "--:--" : formatMinutes(localMinutes(instant, z.tz), h12);
  const dateOf = (z: ZoneInfo) => (instant === null ? "" : dateLine(instant, z.tz, lang));

  useLiveTitle(instant !== null && baseZone ? `${timeOf(baseZone)} · ${baseZone.label}` : null);

  const diffLabel = (min: number) => {
    if (min === 0) return tr("converter.same", "Same time as base");
    const a = Math.abs(min);
    const h = Math.floor(a / 60);
    const m = a % 60;
    const amount = m ? `${h}h ${m}m` : `${h}h`;
    return `${amount} ${min > 0 ? tr("converter.ahead", "ahead") : tr("converter.behind", "behind")}`;
  };

  /* ---------- actions ---------- */
  const addZone = (id: string) => {
    const cur = stateRef.current.zones;
    if (!id || cur.includes(id) || cur.length >= MAX_ZONES || !resolveZone(id)) return;
    commit({ zones: [...cur, id] });
  };
  const removeZone = (id: string) => {
    const cur = stateRef.current.zones;
    if (cur.length <= 1) return;
    commit({ zones: cur.filter((z) => z !== id) });
  };
  const applyPreset = (p: ConverterPreset) => {
    const zs = sanitizeZones(p.zones);
    if (zs.length) commit({ zones: zs, base: zs[0] });
  };
  const addMyZone = () => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && validTz(tz)) addZone(tz);
  };
  const resetZones = () => {
    commit({ zones: [...DEFAULT_ZONES], base: DEFAULT_ZONES[0] });
    setFixedMs(null);
  };

  const setFromWall = (value: string) => {
    if (!baseZone) return;
    const ms = wallToMs(value, baseZone.tz);
    if (ms !== null) setFixedMs(ms);
  };
  const setMinuteOfDay = (min: number) => {
    if (!baseZone || !baseDate) return;
    const p = (n: number) => String(n).padStart(2, "0");
    setFromWall(`${baseDate}T${p(Math.floor(min / 60))}:${p(min % 60)}`);
  };

  const summary = zones.map((z) => `${z.label}: ${timeOf(z)} (${dateOf(z)})`).join("\n");
  const copySummary = async () => {
    try {
      const ok = (await copyText(summary)) as unknown;
      setCopied(ok === false ? "fail" : "ok");
    } catch {
      setCopied("fail");
    }
    window.setTimeout(() => setCopied(""), 2000);
  };

  useHotkeys(
    {
      " ": () => setFixedMs(fixedMs === null ? (now ?? null) : null),
      l: () => setFixedMs(null),
      r: resetZones,
      f: toggleFs,
    },
    ready,
  );

  if (!baseZone) return null;

  const params: Record<string, string> = {
    z: state.zones.join(","),
    base: baseZone.id,
  };
  if (fixedMs !== null) params.t = String(fixedMs);

  const baseOff = instant === null ? 0 : offsetMinutes(instant, baseZone.tz);
  const baseMinutes = instant === null ? 0 : localMinutes(instant, baseZone.tz);
  const availableCities = CITIES_SORTED.filter((c) => !state.zones.includes(c.slug));
  const pinnedToAdd = pins.items.filter((id) => !state.zones.includes(id) && resolveZone(id));

  return (
    <section
      className="fs-stage mx-auto w-full max-w-5xl px-4"
      aria-label={tr("converter.aria", "Time zone converter")}
    >
      {/* time picker */}
      <div className="fs-hide card space-y-4 p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="conv-dt" className="mb-1 block text-xs text-muted">
              {tr("converter.pickDate", "Date and time in the base zone")} · {baseZone.label}
            </label>
            <input
              id="conv-dt"
              type="datetime-local"
              className={FIELD_CLASS}
              value={instant !== null ? msToWall(instant, baseZone.tz) : ""}
              onChange={(e) => setFromWall(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="conv-slider" className="mb-1 block text-xs text-muted">
              {tr("converter.slider", "Time of day in the base zone")} · {formatMinutes(baseMinutes, h12)}
            </label>
            <input
              id="conv-slider"
              type="range"
              min={0}
              max={1425}
              step={15}
              value={baseMinutes - (baseMinutes % 15)}
              onChange={(e) => setMinuteOfDay(Number(e.target.value))}
              className="w-full accent-accent"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className={chipCls(fixedMs === null)}>
            {fixedMs === null ? tr("converter.live", "Live") : tr("converter.fixed", "Fixed time")}
          </span>
          {fixedMs === null ? (
            <button type="button" className={smallBtn} onClick={() => setFixedMs(now ?? null)}>
              {tr("converter.freeze", "Freeze time")}
            </button>
          ) : (
            <button type="button" className={smallBtn} onClick={() => setFixedMs(null)}>
              {tr("converter.goLive", "Back to live")}
            </button>
          )}
          <span className="ml-auto flex items-center gap-2 text-xs text-muted">
            {tr("converter.work", "Working hours")}
            <select
              aria-label={tr("converter.workFrom", "From")}
              className={`${FIELD_CLASS} !w-auto !py-1`}
              value={state.workStart}
              onChange={(e) => {
                const v = Number(e.target.value);
                commit({ workStart: v, workEnd: Math.max(state.workEnd, v + 1) });
              }}
            >
              {Array.from({ length: 24 }, (_, h) => (
                <option key={h} value={h}>
                  {formatMinutes(h * 60, h12)}
                </option>
              ))}
            </select>
            –
            <select
              aria-label={tr("converter.workTo", "To")}
              className={`${FIELD_CLASS} !w-auto !py-1`}
              value={state.workEnd}
              onChange={(e) => commit({ workEnd: Number(e.target.value) })}
            >
              {Array.from({ length: 24 }, (_, i) => i + 1)
                .filter((h) => h > state.workStart)
                .map((h) => (
                  <option key={h} value={h}>
                    {formatMinutes(h * 60, h12)}
                  </option>
                ))}
            </select>
          </span>
        </div>
      </div>

      {/* zone rows */}
      <ul className="mt-4 grid gap-3 lg:grid-cols-2">
        {zones.map((z) => {
          const isBase = z.id === baseZone.id;
          const off = instant === null ? 0 : offsetMinutes(instant, z.tz);
          const min = instant === null ? 0 : localMinutes(instant, z.tz);
          const status = statusOf(min, state.workStart, state.workEnd);
          const dayDelta =
            instant === null ? 0 : localDayNumber(instant, z.tz) - localDayNumber(instant, baseZone.tz);
          const pinned = pins.has(z.id);
          return (
            <li key={z.id} className="card p-3 sm:p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-base font-semibold">{z.label}</h3>
                    {isBase ? (
                      <span className="chip !border-accent !text-accent">{tr("converter.base", "Base")}</span>
                    ) : null}
                  </div>
                  <p className="text-xs text-muted">
                    {z.sub} · {utcLabel(off)}
                    {isBase ? "" : ` · ${diffLabel(off - baseOff)}`}
                  </p>
                </div>
                <div className="text-right">
                  <div className="digits fs-big text-2xl font-semibold text-digits sm:text-3xl">
                    {timeOf(z)}
                  </div>
                  <div className="text-xs text-muted">{dateOf(z)}</div>
                </div>
              </div>

              {/* 24h bar */}
              <div
                className="relative mt-3 flex h-3 gap-px overflow-hidden rounded"
                role="img"
                aria-label={`${z.label}: ${timeOf(z)}`}
              >
                {Array.from({ length: 24 }, (_, h) => {
                  const s = statusOf(h * 60, state.workStart, state.workEnd);
                  return (
                    <span
                      key={h}
                      className={`h-full flex-1 ${
                        s === "work" ? "bg-accent" : s === "night" ? "bg-line" : "bg-muted opacity-40"
                      }`}
                    />
                  );
                })}
                {instant !== null ? (
                  <span
                    className="absolute top-0 h-full w-0.5 bg-ink"
                    style={{ left: `${(min / 1440) * 100}%` }}
                  />
                ) : null}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                <span className="chip">
                  {status === "work"
                    ? tr("converter.status.work", "Working hours")
                    : status === "night"
                      ? tr("converter.status.night", "Night")
                      : tr("converter.status.off", "Outside work hours")}
                </span>
                {dayDelta !== 0 ? (
                  <span className="chip">
                    {dayDelta > 0
                      ? tr("converter.day.tomorrow", "Tomorrow")
                      : tr("converter.day.yesterday", "Yesterday")}
                  </span>
                ) : null}
                <span className="fs-hide ml-auto flex flex-wrap gap-2">
                  {!isBase ? (
                    <button type="button" className={smallBtn} onClick={() => commit({ base: z.id })}>
                      {tr("converter.setBase", "Set as base")}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className={smallBtn}
                    aria-pressed={pinned}
                    onClick={() => pins.toggle(z.id)}
                  >
                    {pinned ? "★ " : "☆ "}
                    {pinned ? tr("converter.unpin", "Unpin") : tr("converter.pin", "Pin")}
                  </button>
                  {zones.length > 1 ? (
                    <button type="button" className={smallBtn} onClick={() => removeZone(z.id)}>
                      {tr("converter.remove", "Remove")}
                    </button>
                  ) : null}
                </span>
              </div>
            </li>
          );
        })}
      </ul>

      {/* overlap */}
      <div className="card mt-4 p-4 sm:p-5">
        <h2 className="text-base font-semibold">{tr("converter.overlap", "Overlapping working hours")}</h2>
        {zones.length < 2 ? (
          <p className="mt-2 text-sm text-muted">
            {tr("converter.overlapNeed", "Add at least two zones to find overlap.")}
          </p>
        ) : overlap.length === 0 ? (
          <p className="mt-2 text-sm text-muted">
            {tr("converter.overlapNone", "No shared working hours on this day. Try widening the range.")}
          </p>
        ) : (
          <>
            <ul className="mt-3 flex flex-wrap gap-2">
              {overlap.map((r) => {
                const p = (n: number) => String(n).padStart(2, "0");
                const startWall = `${baseDate}T${p(Math.floor(r.start / 60))}:${p(r.start % 60)}`;
                return (
                  <li key={r.start} className="flex items-center gap-2 rounded-xl border border-line bg-elevated px-3 py-2 text-sm">
                    <span className="digits font-semibold">
                      {formatMinutes(r.start, h12)} – {formatMinutes(r.end, h12)}
                    </span>
                    <button type="button" className={smallBtn} onClick={() => setFromWall(startWall)}>
                      {tr("converter.use", "Use this time")}
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="mt-2 text-xs text-muted">
              {tr("converter.overlapHint", "Times are shown in the base zone.")} ({baseZone.label})
            </p>
          </>
        )}
      </div>

      {/* manage zones */}
      <div className="fs-hide card mt-4 space-y-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label={tr("converter.add", "Add a city…")}
            className={`${FIELD_CLASS} !w-auto min-w-[12rem] flex-1`}
            value=""
            disabled={state.zones.length >= MAX_ZONES}
            onChange={(e) => addZone(e.target.value)}
          >
            <option value="">{tr("converter.add", "Add a city…")}</option>
            {availableCities.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.city}, {c.country}
              </option>
            ))}
          </select>
          <button
            type="button"
            className={smallBtn}
            disabled={state.zones.includes(UTC_ID) || state.zones.length >= MAX_ZONES}
            onClick={() => addZone(UTC_ID)}
          >
            {tr("converter.addUtc", "Add UTC")}
          </button>
          <button
            type="button"
            className={smallBtn}
            disabled={state.zones.length >= MAX_ZONES}
            onClick={addMyZone}
          >
            {tr("converter.myZone", "Add my time zone")}
          </button>
          {state.zones.length >= MAX_ZONES ? (
            <span className="text-xs text-muted">{tr("converter.max", "Maximum 8 zones")}</span>
          ) : null}
        </div>

        <div>
          <div className="mb-2 text-xs text-muted">{tr("converter.presets", "Quick presets")}</div>
          <div className="flex flex-wrap gap-2">
            {CONVERTER_PRESETS.map((p) => (
              <button key={p.id} type="button" className="chip" onClick={() => applyPreset(p)}>
                {tr(`converter.preset.${p.id}`, p.label)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-2 text-xs text-muted">{tr("converter.pinned", "Pinned zones")}</div>
          {pinnedToAdd.length === 0 ? (
            <p className="text-xs text-muted">
              {tr("converter.pinnedEmpty", "Pin a zone to keep it one tap away.")}
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {pinnedToAdd.map((id) => (
                <button key={id} type="button" className="chip" onClick={() => addZone(id)}>
                  ★ {resolveZone(id)?.label ?? id}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ShareButton
            path="/time-converter"
            params={params}
            title={tr("converter.shareTitle", "Time zone comparison")}
          />
          <button type="button" className={smallBtn} onClick={copySummary}>
            {copied === "ok"
              ? tr("share.copied", "Copied")
              : copied === "fail"
                ? tr("share.failed", "Could not copy")
                : tr("converter.copySummary", "Copy summary")}
          </button>
          <button type="button" className={smallBtn} onClick={resetZones}>
            {tr("converter.reset", "Reset zones")}
          </button>
        </div>
      </div>

      <div className="mt-4 flex justify-center">
        <StageControls isFs={isFs} onFullscreen={toggleFs} />
      </div>
    </section>
  );
}
