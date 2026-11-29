"use client";

import {
  createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode,
} from "react";
import { DEFAULT_THEME, THEME_IDS, getTheme, type FontStyle, type ThemeId } from "@/config/themes";

export type Precision = 1 | 2 | 3;

export interface Settings {
  theme: ThemeId;
  lastDarkTheme: ThemeId;
  digitalFont: boolean;
  fontStyle: FontStyle;
  hour12: boolean;
  showDate: boolean;
  showSeconds: boolean;
  precision: Precision; // stopwatch fraction digits
}

export const SETTINGS_KEY = "cp:settings:v1";

export const DEFAULT_SETTINGS: Settings = {
  theme: DEFAULT_THEME,
  lastDarkTheme: DEFAULT_THEME,
  digitalFont: true,
  fontStyle: "led",
  hour12: true,
  showDate: true,
  showSeconds: true,
  precision: 2,
};

interface Ctx {
  settings: Settings;
  /** false until localStorage has been read; gate time-format output on this to avoid hydration mismatch */
  ready: boolean;
  update: (patch: Partial<Settings>) => void;
  setTheme: (id: ThemeId) => void;
  setNightMode: (on: boolean) => void;
  reset: () => void;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
}

const SettingsContext = createContext<Ctx | null>(null);

function sanitize(raw: unknown): Settings {
  const o = (typeof raw === "object" && raw ? raw : {}) as Partial<Settings>;
  const m = { ...DEFAULT_SETTINGS, ...o };
  if (!THEME_IDS.includes(m.theme)) m.theme = DEFAULT_THEME;
  if (!THEME_IDS.includes(m.lastDarkTheme) || !getTheme(m.lastDarkTheme).dark) m.lastDarkTheme = DEFAULT_THEME;
  if (![1, 2, 3].includes(m.precision)) m.precision = 2;
  if (!["led", "broadcast", "classic"].includes(m.fontStyle)) m.fontStyle = "led";
  return m;
}

function applyToDom(s: Settings) {
  const root = document.documentElement;
  const theme = getTheme(s.theme);
  root.dataset.theme = s.theme;
  root.dataset.digital = s.digitalFont ? "on" : "off";
  root.dataset.fontStyle = s.fontStyle;
  root.style.colorScheme = theme.dark ? "dark" : "light";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme.bg);
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Load once + sync across tabs
  useEffect(() => {
    const load = () => {
      try {
        const raw = localStorage.getItem(SETTINGS_KEY);
        setSettings(sanitize(raw ? JSON.parse(raw) : {}));
      } catch {
        setSettings(DEFAULT_SETTINGS);
      }
    };
    load();
    setReady(true);
    const onStorage = (e: StorageEvent) => e.key === SETTINGS_KEY && load();
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Persist + apply
  useEffect(() => {
    if (!ready) return;
    applyToDom(settings);
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      /* storage may be unavailable (private mode) */
    }
  }, [settings, ready]);

  const update = useCallback((patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch })), []);

  const setTheme = useCallback((id: ThemeId) => {
    setSettings((s) => ({ ...s, theme: id, lastDarkTheme: getTheme(id).dark ? id : s.lastDarkTheme }));
  }, []);

  const setNightMode = useCallback((on: boolean) => {
    setSettings((s) => ({ ...s, theme: on ? s.lastDarkTheme : "daylight-crisp" }));
  }, []);

  const reset = useCallback(() => setSettings(DEFAULT_SETTINGS), []);
  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const value = useMemo<Ctx>(
    () => ({ settings, ready, update, setTheme, setNightMode, reset, drawerOpen, openDrawer, closeDrawer }),
    [settings, ready, update, setTheme, setNightMode, reset, drawerOpen, openDrawer, closeDrawer],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used inside <SettingsProvider>");
  return ctx;
}
