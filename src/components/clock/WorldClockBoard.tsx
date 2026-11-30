"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CITIES } from "@/data/cities";
import { useLanguage } from "@/context/LanguageContext";
import { useSettings } from "@/context/SettingsContext";
import { useLocation } from "@/context/LocationContext";

type CityItem = (typeof CITIES)[number];

type Props = {
  className?: string;
  /** false karne par "Add city" panel chhup jata hai */
  showAdd?: boolean;
  // Page agar koi extra prop pass kare to TypeScript build na toote.
  [extra: string]: unknown;
};

/* ---------------- helpers (self-contained, Intl-based) ---------------- */

function useTick(): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

type Parts = { h: string; m: string; s: string; ap: string };

const EMPTY: Parts = { h: "--", m: "--", s: "--", ap: "" };

function clockParts(ms: number, tz: string, hour12: boolean): Parts {
  try {
    const f = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      hour: hour12 ? "numeric" : "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: hour12 ? "h12" : "h23",
    });
    const o: Record<string, string> = {};
    for (const p of f.formatToParts(ms)) o[p.type] = p.value;
    return {
      h: o.hour ?? "--",
      m: o.minute ?? "--",
      s: o.second ?? "--",
      ap: hour12 ? (o.dayPeriod ?? "") : "",
    };
  } catch {
    return EMPTY;
  }
}

function offsetMin(ms: number, tz: string): number {
  try {
    const f = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    });
    const o: Record<string, number> = {};
    for (const p of f.formatToParts(ms)) {
      if (p.type !== "literal") o[p.type] = Number(p.value);
    }
    const asUtc = Date.UTC(o.year, o.month - 1, o.day, o.hour % 24, o.minute, o.second);
    return Math.round((asUtc - Math.floor(ms / 1000) * 1000) / 60000);
  } catch {
    return 0;
  }
}

function utcText(min: number): string {
  const sign = min < 0 ? "-" : "+";
  const abs = Math.abs(min);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return `UTC${sign}${h}${m ? ":" + String(m).padStart(2, "0") : ""}`;
}

function dateText(ms: number, tz: string, lang: string): string {
  const opts: Intl.DateTimeFormatOptions = {
    timeZone: tz,
    weekday: "short",
    month: "short",
    day: "numeric",
  };
  try {
    return new Intl.DateTimeFormat(`${lang}-u-nu-latn`, opts).format(ms);
  } catch {
    try {
      return new Intl.DateTimeFormat("en-US", opts).format(ms);
    } catch {
      return "";
    }
  }
}

function isDay(ms: number, min: number): boolean {
  const h = new Date(ms + min * 60000).getUTCHours();
  return h >= 6 && h < 18;
}

/* ---------------- card ---------------- */

type CardProps = {
  title: string;
  subtitle?: string;
  tz: string;
  now: number | null;
  hour12: boolean;
  showDate: boolean;
  showSeconds: boolean;
  lang: string;
  refOffset: number;
  href?: string;
  badge?: string;
  tr: (key: string, fallback: string) => string;
  children?: React.ReactNode;
};

function ClockCard(p: CardProps) {
  const ready = p.now !== null;
  const parts = ready ? clockParts(p.now as number, p.tz, p.hour12) : EMPTY;
  const off = ready ? offsetMin(p.now as number, p.tz) : 0;
  const diff = off - p.refOffset;
  const day = ready ? isDay(p.now as number, off) : true;

  let diffLabel = p.tr("board.same", "Same time");
  if (diff !== 0) {
    const abs = Math.abs(diff);
    const h = Math.floor(abs / 60);
    const m = abs % 60;
    const span = `${h}h${m ? " " + m + "m" : ""}`;
    diffLabel = `${span} ${diff > 0 ? p.tr("board.ahead", "ahead") : p.tr("board.behind", "behind")}`;
  }

  const heading = p.href ? (
    <Link href={p.href} className="font-semibold text-ink hover:text-accent">
      {p.title}
    </Link>
  ) : (
    <span className="font-semibold text-ink">{p.title}</span>
  );

  return (
    <article className="card flex flex-col gap-3 p-4">
      <header className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="truncate text-base">{heading}</h2>
          {p.subtitle ? <p className="truncate text-xs text-muted">{p.subtitle}</p> : null}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {p.badge ? <span className="chip">{p.badge}</span> : null}
          <span className="chip" aria-label={day ? "Daytime" : "Night"}>
            {day ? p.tr("board.day", "Day") : p.tr("board.night", "Night")}
          </span>
        </div>
      </header>

      <div className="digits flex items-baseline gap-1 text-4xl font-semibold tabular-nums text-digits sm:text-5xl" aria-live="off">
        <span>
          {parts.h}:{parts.m}
        </span>
        {p.showSeconds ? <span className="text-2xl text-muted sm:text-3xl">:{parts.s}</span> : null}
        {parts.ap ? <span className="ml-1 text-base text-muted">{parts.ap}</span> : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-muted">
        <span>{p.showDate && ready ? dateText(p.now as number, p.tz, p.lang) : "\u00A0"}</span>
        <span className="tabular-nums">
          {ready ? utcText(off) : "UTC"} · {ready ? diffLabel : ""}
        </span>
      </div>

      {p.children ? <div className="flex flex-wrap gap-2 pt-1">{p.children}</div> : null}
    </article>
  );
}

/* ---------------- board ---------------- */

export function WorldClockBoard({ className = "", showAdd = true }: Props) {
  const now = useTick();
  const { lang, t } = useLanguage();
  const { settings } = useSettings();
  const loc = useLocation();
  const [q, setQ] = useState("");

  // t() ka key type strict hai (en.json keys), aur board.* keys abhi en.json me nahi hain.
  // Isliye t ko loose signature par cast karte hain. Key na mile to fallback dikhta hai.
  const looseT = t as unknown as (key: string) => string;
  const tr = (key: string, fallback: string): string => {
    const v = looseT(key);
    return v && v !== key ? v : fallback;
  };

  const yourTz = loc.deviceTz || "UTC";
  const refTz = (loc.ref as unknown as { tz?: string } | null)?.tz || yourTz;

  const selected = useMemo<CityItem[]>(() => {
    const raw = (loc.cities ?? []) as unknown as Array<string | { slug: string }>;
    return raw
      .map((c) => {
        const slug = typeof c === "string" ? c : c.slug;
        return CITIES.find((x) => x.slug === slug);
      })
      .filter((c): c is CityItem => Boolean(c));
  }, [loc.cities]);

  const matches = useMemo<CityItem[]>(() => {
    const taken = new Set(selected.map((c) => c.slug));
    const needle = q.trim().toLowerCase();
    return CITIES.filter((c) => !taken.has(c.slug))
      .filter(
        (c) =>
          !needle ||
          c.city.toLowerCase().includes(needle) ||
          c.country.toLowerCase().includes(needle) ||
          c.tz.toLowerCase().includes(needle),
      )
      .sort((a, b) => a.city.localeCompare(b.city))
      .slice(0, 8);
  }, [selected, q]);

  const add = loc.addCity as unknown as (slug: string) => void;
  const remove = loc.removeCity as unknown as (slug: string) => void;
  const setRef = loc.setRefKey as unknown as (key: string) => void;

  const refOffset = now !== null ? offsetMin(now, refTz) : 0;
  const common = {
    now,
    hour12: Boolean(settings.hour12),
    showDate: Boolean(settings.showDate),
    showSeconds: Boolean(settings.showSeconds),
    lang,
    refOffset,
    tr,
  };

  return (
    <section className={`flex flex-col gap-6 ${className}`} aria-label="World clock">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <ClockCard
          {...common}
          title={tr("board.yourLocation", "Your Location")}
          subtitle={yourTz.replace(/_/g, " ")}
          tz={yourTz}
          badge={tr("board.device", "Device")}
        >
          <button type="button" className="btn btn-ghost text-xs" onClick={() => setRef("device")}>
            {tr("board.useAsRef", "Use as reference")}
          </button>
        </ClockCard>

        {selected.map((c) => (
          <ClockCard
            key={c.slug}
            {...common}
            title={c.city}
            subtitle={c.country}
            tz={c.tz}
            href={`/time/${c.slug}`}
          >
            <button type="button" className="btn btn-ghost text-xs" onClick={() => setRef(c.slug)}>
              {tr("board.setRef", "Set as reference")}
            </button>
            <button
              type="button"
              className="btn btn-ghost text-xs"
              onClick={() => remove(c.slug)}
              aria-label={`${tr("board.remove", "Remove")} ${c.city}`}
            >
              {tr("board.remove", "Remove")}
            </button>
          </ClockCard>
        ))}
      </div>

      {showAdd ? (
        <div className="card flex flex-col gap-3 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-ink">{tr("board.addCity", "Add a city")}</h2>
            <button type="button" className="btn btn-ghost text-xs" onClick={() => loc.resetCities()}>
              {tr("board.reset", "Reset cities")}
            </button>
          </div>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={tr("board.search", "Search city, country or time zone")}
            aria-label={tr("board.search", "Search city, country or time zone")}
            className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
          />
          {matches.length === 0 ? (
            <p className="text-sm text-muted">{tr("board.noMatch", "No more cities match.")}</p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {matches.map((c) => (
                <li key={c.slug}>
                  <button type="button" className="chip hover:text-accent" onClick={() => add(c.slug)}>
                    + {c.city}
                    <span className="ml-1 text-muted">· {c.country}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </section>
  );
}

export default WorldClockBoard;
