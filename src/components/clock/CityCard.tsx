"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ExpandIcon, MoreVertIcon } from "@/components/ui/Icons";
import { useLanguage } from "@/context/LanguageContext";
import { useLocation } from "@/context/LocationContext";
import { useSettings } from "@/context/SettingsContext";
import type { City } from "@/data/cities";
import { formatClock, formatDate, relativeParts, zoned, type Zoned } from "@/lib/time";

interface Props {
  city: City;
  now: number;
  refZ: Zoned; // reference location snapshot, computed once per tick by the parent
}

const itemCls = "block w-full px-3 py-2 text-start text-sm text-ink hover:bg-surface";
const iconBtn = "rounded-lg p-1.5 text-muted hover:bg-elevated hover:text-ink";

export default function CityCard({ city, now, refZ }: Props) {
  const { t, lang } = useLanguage();
  const { settings } = useSettings();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const z = zoned(city.tz, now);
  const clock = formatClock(z, { hour12: settings.hour12, seconds: settings.showSeconds });
  const rel = relativeParts(z, refZ);
  const saved = loc.hasCity(city.slug);
  const isMine = loc.ref.slug === city.slug;
  const href = `/time/${city.slug}`;
  const act = (fn: () => void) => () => {
    fn();
    setOpen(false);
  };

  return (
    <article className="card relative min-h-[10.5rem] p-4">
      <header className="flex items-start justify-between gap-2">
        <h3 className="min-w-0 text-base leading-snug">
          <Link href={href} className="font-semibold text-ink hover:text-accent">
            {city.city}
            <span className="font-normal text-muted">, {city.country}</span>
          </Link>
        </h3>
        <div className="flex shrink-0 items-center">
          <Link href={href} className={iconBtn} title={t("card.openClock")} aria-label={`${t("card.openClock")}: ${city.city}`}>
            <ExpandIcon width={18} height={18} />
          </Link>
          <div className="relative" ref={wrapRef}>
            <button
              ref={btnRef}
              type="button"
              className={iconBtn}
              aria-label={`${t("card.menu")}: ${city.city}`}
              aria-haspopup="true"
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
            >
              <MoreVertIcon width={18} height={18} />
            </button>
            {open && (
              <ul className="absolute end-0 top-full z-30 mt-1 w-56 overflow-hidden rounded-xl border border-line bg-elevated py-1 shadow-xl">
                <li>
                  <Link href={href} className={itemCls}>{t("card.openPage")}</Link>
                </li>
                <li>
                  <button type="button" className={itemCls} onClick={act(() => loc.setRefKey(`city:${city.slug}`))}>
                    {t("card.setLocation")}
                  </button>
                </li>
                <li>
                  {saved ? (
                    <button type="button" className={itemCls} onClick={act(() => loc.removeCity(city.slug))}>
                      {t("card.remove")}
                    </button>
                  ) : (
                    <button type="button" className={itemCls} onClick={act(() => loc.addCity(city.slug))}>
                      {t("card.add")}
                    </button>
                  )}
                </li>
              </ul>
            )}
          </div>
        </div>
      </header>

      <p className="digits mt-3 text-4xl leading-none sm:text-[2.6rem]">
        {clock.main}
        {clock.suffix && <span className="ms-1.5 text-base font-semibold text-muted">{clock.suffix}</span>}
      </p>
      {settings.showDate && <p className="mt-1.5 text-sm text-muted">{formatDate(city.tz, lang, now)}</p>}
      <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-accent">
        <span>{t(rel.key)}, {rel.diff}</span>
        {isMine && (
          <span className="rounded-full border border-accent/40 px-2 py-0.5 text-[11px] font-medium">{t("card.mine")}</span>
        )}
      </p>
    </article>
  );
}
