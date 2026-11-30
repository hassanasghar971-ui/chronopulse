"use client";

import Link from "next/link";
import { useMemo } from "react";
import { CITIES } from "@/data/cities";
import { SHAPES } from "@/data/worldShapes";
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
import {
  EMPTY_PARTS,
  FIELD_CLASS,
  diffText,
  fixedDateLine,
  fixedOffsetParts,
  isDaytimeAt,
  offsetMinutes,
  utcLabel,
} from "@/lib/clockUtils";

const W = 720;
const H = 360;
const px = (lon: number) => ((lon + 180) / 360) * W;
const py = (lat: number) => ((90 - lat) / 180) * H;

const LAND = SHAPES.map((pts) => pts.map(([lon, lat]) => `${px(lon).toFixed(1)},${py(lat).toFixed(1)}`).join(" "));
const OFFSETS = Array.from({ length: 27 }, (_, i) => (i - 12) * 60); // -12 .. +14

type Sel = { k: "me" } | { k: "off"; v: number } | { k: "city"; v: string };
const DEFAULT_SEL: Sel = { k: "me" };

function sanitizeSel(raw: unknown): Sel {
  if (!raw || typeof raw !== "object") return DEFAULT_SEL;
  const r = raw as { k?: unknown; v?: unknown };
  if (r.k === "off" && typeof r.v === "number" && Number.isFinite(r.v) && r.v >= -720 && r.v <= 840) {
    return { k: "off", v: Math.round(r.v) };
  }
  if (r.k === "city" && typeof r.v === "string" && CITIES.some((c) => c.slug === r.v)) {
    return { k: "city", v: r.v };
  }
  return DEFAULT_SEL;
}

/* ---- sun + terminator ---- */

function sunPoint(ms: number): { lat: number; lon: number } {
  const d = new Date(ms);
  const dayOfYear = Math.floor((ms - Date.UTC(d.getUTCFullYear(), 0, 0)) / 86_400_000);
  const utcH = d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600;
  const B = (2 * Math.PI * (dayOfYear - 81)) / 365;
  const eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B); // minutes
  const lat = 23.45 * Math.sin(B);
  const lon = ((((12 - utcH - eot / 60) * 15) % 360) + 540) % 360 - 180;
  return { lat, lon };
}

function nightPoints(sun: { lat: number; lon: number }): string {
  let tanD = Math.tan((sun.lat * Math.PI) / 180);
  if (Math.abs(tanD) < 1e-4) tanD = tanD < 0 ? -1e-4 : 1e-4;
  const pts: string[] = [];
  for (let lon = -180; lon <= 180; lon += 3) {
    const lat = (Math.atan(-Math.cos(((lon - sun.lon) * Math.PI) / 180) / tanD) * 180) / Math.PI;
    pts.push(`${px(lon).toFixed(1)},${py(lat).toFixed(1)}`);
  }
  if (sun.lat >= 0) pts.push(`${W},${H}`, `0,${H}`);
  else pts.push(`${W},0`, "0,0");
  return pts.join(" ");
}

function bandRange(min: number): [number, number] {
  const h = min / 60;
  if (h === 13) return [-176, -168];
  if (h === 14) return [-161, -153];
  const c = h * 15;
  return [Math.max(-180, c - 7.5), Math.min(180, c + 7.5)];
}

function chipLabel(min: number): string {
  const h = min / 60;
  return `UTC${h >= 0 ? "+" : "-"}${Math.abs(h)}`;
}

export function MapStage() {
  const tr = useTr();
  const { settings } = useSettings();
  const { lang } = useLanguage();
  const loc = useLocation();
  const now = useNow();
  const fs = useFullscreen();
  const wake = useWakeLock({ when: true });
  const [sel, setSel] = usePersistentState("cp:map:v1", DEFAULT_SEL, sanitizeSel);

  const hour12 = Boolean(settings.hour12);
  const ready = now !== null;
  const nowMs = now ?? 0;
  const minuteMs = ready ? Math.floor(nowMs / 60000) * 60000 : 0;

  const sun = useMemo(() => sunPoint(minuteMs), [minuteMs]);
  const night = useMemo(() => nightPoints(sun), [sun]);
  const offs = useMemo(() => CITIES.map((c) => offsetMinutes(minuteMs, c.tz)), [minuteMs]);
  const sorted = useMemo(() => [...CITIES].sort((a, b) => a.city.localeCompare(b.city)), []);

  const devTz = loc.deviceTz || "UTC";
  const myOff = ready ? offsetMinutes(nowMs, devTz) : 0;
  const meCity = CITIES.find((c) => c.tz === devTz);
  const meLon = meCity ? meCity.lon : Math.max(-180, Math.min(180, (myOff / 60) * 15));
  const meLat = meCity ? meCity.lat : 20;

  const selIdx = sel.k === "city" ? CITIES.findIndex((c) => c.slug === sel.v) : -1;
  const selCity = selIdx >= 0 ? CITIES[selIdx] : undefined;
  const selOff = sel.k === "me" ? myOff : sel.k === "off" ? sel.v : selIdx >= 0 ? offs[selIdx] : myOff;
  const [bandFrom, bandTo] = bandRange(selOff);

  const selLabel = selCity
    ? `${selCity.city}, ${selCity.country}`
    : sel.k === "me"
      ? `${tr("map.you", "You")} · ${utcLabel(selOff)}`
      : utcLabel(selOff);

  const selParts = ready ? fixedOffsetParts(nowMs, selOff, hour12) : EMPTY_PARTS;
  const myParts = ready ? fixedOffsetParts(nowMs, myOff, hour12) : EMPTY_PARTS;
  const diff = selOff - myOff;
  const diffLabel =
    diff === 0
      ? tr("map.same", "Same time as you")
      : `${diffText(diff)} ${diff > 0 ? tr("map.ahead", "ahead of you") : tr("map.behind", "behind you")}`;
  const isDay = ready ? isDaytimeAt(nowMs, selOff) : true;

  const here = CITIES.filter((_, i) => offs[i] === selOff);

  const toMe = () => setSel({ k: "me" });
  const toUtc = () => setSel({ k: "off", v: 0 });
  useHotkeys({ f: () => fs.toggle(), l: toMe, r: toUtc }, true);

  useLiveTitle(ready ? `${selParts.h}:${selParts.m}${selParts.ap ? " " + selParts.ap : ""} · ${selLabel}` : null);

  const time = (p: typeof EMPTY_PARTS) => `${p.h}:${p.m}${p.ap ? " " + p.ap : ""}`;

  return (
    <section className="fs-stage flex flex-col gap-4" aria-label={tr("map.aria", "World time zone map.")}>
      <div className="card overflow-hidden p-2 sm:p-3">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="mx-auto block h-auto w-full rounded-xl bg-surface"
          style={{ maxHeight: fs.isFs ? "68vh" : undefined }}
          role="group"
          aria-label={tr("map.aria", "World time zone map.")}
        >
          {/* graticule */}
          {Array.from({ length: 25 }, (_, i) => (
            <line key={`m${i}`} x1={i * 30} y1={0} x2={i * 30} y2={H} className="stroke-line" strokeOpacity={0.5} strokeWidth={0.5} />
          ))}
          {[-60, -30, 0, 30, 60].map((lat) => (
            <line key={`p${lat}`} x1={0} y1={py(lat)} x2={W} y2={py(lat)} className="stroke-line" strokeOpacity={0.5} strokeWidth={0.5} />
          ))}

          {/* land */}
          {LAND.map((pts, i) => (
            <polygon key={i} points={pts} className="fill-elevated stroke-line" strokeWidth={0.6} />
          ))}

          {/* selected zone band */}
          <rect x={px(bandFrom)} y={0} width={Math.max(2, px(bandTo) - px(bandFrom))} height={H} className="fill-accent" fillOpacity={0.2} />
          <line x1={px(bandFrom)} y1={0} x2={px(bandFrom)} y2={H} className="stroke-accent" strokeWidth={0.8} strokeOpacity={0.7} />
          <line x1={px(bandTo)} y1={0} x2={px(bandTo)} y2={H} className="stroke-accent" strokeWidth={0.8} strokeOpacity={0.7} />

          {/* night */}
          {ready ? <polygon points={night} fill="#000" fillOpacity={0.45} pointerEvents="none" /> : null}

          {/* sun */}
          {ready ? (
            <g pointerEvents="none">
              <circle cx={px(sun.lon)} cy={py(sun.lat)} r={9} fill="#F59E0B" fillOpacity={0.25} />
              <circle cx={px(sun.lon)} cy={py(sun.lat)} r={4.5} fill="#F59E0B" />
            </g>
          ) : null}

          {/* cities */}
          {CITIES.map((c, i) => {
            const picked = selCity?.slug === c.slug;
            const inZone = offs[i] === selOff;
            const x = px(c.lon);
            const y = py(c.lat);
            const choose = () => setSel({ k: "city", v: c.slug });
            return (
              <g
                key={c.slug}
                role="button"
                tabIndex={0}
                aria-label={`${c.city}, ${c.country}`}
                aria-pressed={picked}
                className="cursor-pointer"
                onClick={choose}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    choose();
                  }
                }}
              >
                <circle cx={x} cy={y} r={8} fill="transparent" />
                <circle
                  cx={x}
                  cy={y}
                  r={picked ? 4 : 2.4}
                  className={picked || inZone ? "fill-accent" : "fill-digits"}
                  fillOpacity={picked || inZone ? 1 : 0.7}
                />
                {picked ? <circle cx={x} cy={y} r={7.5} fill="none" className="stroke-accent" strokeWidth={1.2} /> : null}
              </g>
            );
          })}

          {/* selected label */}
          {selCity ? (
            <text
              x={px(selCity.lon) + (px(selCity.lon) > W * 0.8 ? -9 : 9)}
              y={py(selCity.lat) - 9}
              textAnchor={px(selCity.lon) > W * 0.8 ? "end" : "start"}
              fontSize={11}
              fontWeight={600}
              className="fill-ink"
              stroke="#000"
              strokeOpacity={0.6}
              strokeWidth={3}
              style={{ paintOrder: "stroke" }}
              pointerEvents="none"
            >
              {selCity.city}
            </text>
          ) : null}

          {/* you */}
          {ready ? (
            <g pointerEvents="none">
              <circle
                cx={px(meLon)}
                cy={py(meLat)}
                r={6}
                className="animate-ping fill-accent motion-reduce:animate-none"
                fillOpacity={0.5}
                style={{ transformBox: "fill-box", transformOrigin: "center" }}
              />
              <circle cx={px(meLon)} cy={py(meLat)} r={3.6} fill="#fff" className="stroke-accent" strokeWidth={1.6} />
            </g>
          ) : null}
        </svg>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="card p-4">
          <p className="text-xs text-muted">{tr("map.selected", "Selected zone")}</p>
          <p className="mt-1 truncate font-semibold text-ink">{selLabel}</p>
          <p className="digits mt-2 text-3xl font-semibold tabular-nums text-digits">{ready ? time(selParts) : "--:--"}</p>
          <p className="mt-1 text-xs text-muted">
            {ready ? fixedDateLine(nowMs, selOff, lang) : "\u00A0"} · {utcLabel(selOff)} ·{" "}
            {isDay ? tr("map.day", "Daytime") : tr("map.night", "Night")}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-muted">{tr("map.you", "You")}</p>
          <p className="mt-1 truncate font-semibold text-ink">{devTz.replace(/_/g, " ")}</p>
          <p className="digits mt-2 text-3xl font-semibold tabular-nums text-digits">{ready ? time(myParts) : "--:--"}</p>
          <p className="mt-1 text-xs text-muted">{utcLabel(myOff)}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-muted">Δ</p>
          <p className="mt-1 font-semibold text-ink">{ready ? diffLabel : "\u00A0"}</p>
          <p className="mt-3 text-xs text-muted">{tr("map.citiesHere", "Cities in this zone")}</p>
          {here.length === 0 ? (
            <p className="mt-1 text-xs text-muted">{tr("map.noCities", "No listed city uses this offset right now.")}</p>
          ) : (
            <ul className="mt-1 flex flex-wrap gap-1.5">
              {here.slice(0, 8).map((c) => (
                <li key={c.slug}>
                  <Link href={`/time/${c.slug}`} className="chip text-xs hover:text-accent">
                    {c.city}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <StageControls isFs={fs.isFs} onFullscreen={() => fs.toggle()} wake={wake}>
        <button type="button" className="btn btn-ghost" onClick={toMe}>
          {tr("map.locate", "Locate me")} <span className="text-muted">(L)</span>
        </button>
        <button type="button" className="btn btn-ghost" onClick={toUtc}>
          {tr("map.reset", "Reset to UTC")} <span className="text-muted">(R)</span>
        </button>
      </StageControls>

      <div className="fs-hide card flex flex-col gap-3 p-4">
        <label className="max-w-sm">
          <span className="mb-1 block text-xs text-muted">{tr("map.pickCity", "Jump to a city")}</span>
          <select
            className={FIELD_CLASS}
            value={selCity ? selCity.slug : ""}
            onChange={(e) => (e.target.value ? setSel({ k: "city", v: e.target.value }) : toMe())}
          >
            <option value="">—</option>
            {sorted.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.city}, {c.country}
              </option>
            ))}
          </select>
        </label>

        <div>
          <p className="mb-1 text-xs text-muted">{tr("map.pickOffset", "Pick a UTC offset")}</p>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2" role="group" aria-label={tr("map.pickOffset", "Pick a UTC offset")}>
            {OFFSETS.map((min) => {
              const active = selOff === min;
              return (
                <button
                  key={min}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSel({ k: "off", v: min })}
                  className={`btn shrink-0 flex-col !px-3 !py-1.5 text-xs ${active ? "btn-primary" : "btn-ghost"}`}
                >
                  <span className="font-semibold">{chipLabel(min)}</span>
                  <span className="tabular-nums opacity-80">{ready ? time(fixedOffsetParts(nowMs, min, hour12)) : "--:--"}</span>
                </button>
              );
            })}
          </div>
        </div>

        <p className="text-xs text-muted">{tr("map.note", "Stylised map: continents are simplified and zone bands are nominal 15° strips.")}</p>
      </div>
    </section>
  );
}

export default MapStage;
