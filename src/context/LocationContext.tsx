"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { CITY_BY_SLUG, DEFAULT_CITY_SLUGS, cityLabel } from "@/data/cities";
import { tzDisplayName } from "@/lib/time";

export const CITIES_KEY = "cp:cities:v1";
export const REF_KEY = "cp:ref:v1";

export interface RefLocation {
  tz: string;
  label: string;
  slug?: string;
  isDevice: boolean;
}

interface Ctx {
  ready: boolean;
  deviceTz: string;
  /** null = auto (device) | "city:<slug>" | "tz:<IANA id>" */
  refKey: string | null;
  ref: RefLocation;
  setRefKey: (key: string | null) => void;
  cities: string[];
  hasCity: (slug: string) => boolean;
  addCity: (slug: string) => void;
  removeCity: (slug: string) => void;
  resetCities: () => void;
}

const LocationContext = createContext<Ctx | null>(null);

const isValidTz = (tz: string) => {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
};

function sanitizeCities(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [...DEFAULT_CITY_SLUGS];
  const seen = new Set<string>();
  for (const v of raw) if (typeof v === "string" && CITY_BY_SLUG.has(v)) seen.add(v);
  return [...seen];
}

export function LocationProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [deviceTz, setDeviceTz] = useState("UTC");
  const [refKey, setRefKeyState] = useState<string | null>(null);
  const [cities, setCities] = useState<string[]>([...DEFAULT_CITY_SLUGS]);

  useEffect(() => {
    const load = () => {
      try {
        setDeviceTz(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
      } catch {
        setDeviceTz("UTC");
      }
      try {
        const raw = localStorage.getItem(CITIES_KEY);
        setCities(raw ? sanitizeCities(JSON.parse(raw)) : [...DEFAULT_CITY_SLUGS]);
      } catch {
        setCities([...DEFAULT_CITY_SLUGS]);
      }
      try {
        setRefKeyState(localStorage.getItem(REF_KEY));
      } catch {
        setRefKeyState(null);
      }
    };
    load();
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === CITIES_KEY || e.key === REF_KEY) load();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(CITIES_KEY, JSON.stringify(cities));
    } catch {
      /* storage unavailable */
    }
  }, [cities, ready]);

  useEffect(() => {
    if (!ready) return;
    try {
      if (refKey) localStorage.setItem(REF_KEY, refKey);
      else localStorage.removeItem(REF_KEY);
    } catch {
      /* storage unavailable */
    }
  }, [refKey, ready]);

  const ref = useMemo<RefLocation>(() => {
    if (refKey?.startsWith("city:")) {
      const c = CITY_BY_SLUG.get(refKey.slice(5));
      if (c) return { tz: c.tz, label: cityLabel(c), slug: c.slug, isDevice: false };
    }
    if (refKey?.startsWith("tz:")) {
      const tz = refKey.slice(3);
      if (isValidTz(tz)) return { tz, label: tzDisplayName(tz), isDevice: false };
    }
    return { tz: deviceTz, label: tzDisplayName(deviceTz), isDevice: true };
  }, [refKey, deviceTz]);

  const setRefKey = useCallback((k: string | null) => setRefKeyState(k || null), []);
  const addCity = useCallback(
    (slug: string) => setCities((c) => (c.includes(slug) || !CITY_BY_SLUG.has(slug) ? c : [slug, ...c])),
    [],
  );
  const removeCity = useCallback((slug: string) => setCities((c) => c.filter((s) => s !== slug)), []);
  const resetCities = useCallback(() => setCities([...DEFAULT_CITY_SLUGS]), []);
  const hasCity = useCallback((slug: string) => cities.includes(slug), [cities]);

  const value = useMemo<Ctx>(
    () => ({ ready, deviceTz, refKey, ref, setRefKey, cities, hasCity, addCity, removeCity, resetCities }),
    [ready, deviceTz, refKey, ref, setRefKey, cities, hasCity, addCity, removeCity, resetCities],
  );
  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

export function useLocation() {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error("useLocation must be used inside <LocationProvider>");
  return ctx;
}
