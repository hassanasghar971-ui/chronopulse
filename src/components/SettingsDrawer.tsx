"use client";

import { useEffect, useRef } from "react";
import LanguageSelect from "@/components/LanguageSelect";
import { CloseIcon } from "@/components/ui/Icons";
import Switch from "@/components/ui/Switch";
import { FONT_STACKS, THEMES, getTheme, type FontStyle } from "@/config/themes";
import { useLanguage } from "@/context/LanguageContext";
import { useSettings, type Precision } from "@/context/SettingsContext";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <span className="text-sm font-medium text-ink">{label}</span>
      {children}
    </div>
  );
}

const FONT_OPTIONS: { id: FontStyle; label: string }[] = [
  { id: "led", label: "LED" },
  { id: "broadcast", label: "Broadcast" },
  { id: "classic", label: "Classic" },
];

const PRECISIONS: { id: Precision; label: string }[] = [
  { id: 1, label: ".0" },
  { id: 2, label: ".00" },
  { id: 3, label: ".000" },
];

export default function SettingsDrawer() {
  const { settings, update, setTheme, setNightMode, reset, drawerOpen, closeDrawer } = useSettings();
  const { t } = useLanguage();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!drawerOpen) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeDrawer();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, closeDrawer]);

  const night = getTheme(settings.theme).dark;
  const pill = (active: boolean) =>
    `rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors ${
      active ? "border-accent bg-accent/15 text-accent" : "border-line bg-elevated text-muted hover:text-ink"
    }`;

  return (
    <div className={`fixed inset-0 z-50 ${drawerOpen ? "" : "pointer-events-none"}`} inert={!drawerOpen}>
      <div
        onClick={closeDrawer}
        className={`absolute inset-0 bg-black/60 transition-opacity duration-200 ${drawerOpen ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={t("settings.title")}
        className={`absolute inset-y-0 end-0 flex w-full max-w-sm flex-col border-s border-line bg-surface shadow-2xl transition-transform duration-200 ${
          drawerOpen ? "translate-x-0" : "ltr:translate-x-full rtl:-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-lg font-bold text-ink">{t("settings.title")}</h2>
          <button
            ref={closeRef}
            type="button"
            onClick={closeDrawer}
            aria-label="Close"
            className="rounded-lg p-1.5 text-muted hover:bg-elevated hover:text-ink"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="flex-1 divide-y divide-line overflow-y-auto px-5">
          <div>
            <Row label={t("settings.digitalFont")}>
              <Switch label={t("settings.digitalFont")} checked={settings.digitalFont} onChange={(v) => update({ digitalFont: v })} />
            </Row>
            {settings.digitalFont && (
              <div className="flex gap-2 pb-3">
                {FONT_OPTIONS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => update({ fontStyle: f.id })}
                    className={`${pill(settings.fontStyle === f.id)} flex-1 text-center`}
                    aria-pressed={settings.fontStyle === f.id}
                  >
                    <span className="block text-base tabular-nums" style={{ fontFamily: FONT_STACKS[f.id] }}>12:34</span>
                    <span className="block text-[11px] font-medium opacity-80">{f.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <Row label={t("settings.hour12")}>
            <Switch label={t("settings.hour12")} checked={settings.hour12} onChange={(v) => update({ hour12: v })} />
          </Row>
          <Row label={t("settings.showDate")}>
            <Switch label={t("settings.showDate")} checked={settings.showDate} onChange={(v) => update({ showDate: v })} />
          </Row>
          <Row label={t("settings.showSeconds")}>
            <Switch label={t("settings.showSeconds")} checked={settings.showSeconds} onChange={(v) => update({ showSeconds: v })} />
          </Row>
          <Row label={t("settings.nightMode")}>
            <Switch label={t("settings.nightMode")} checked={night} onChange={setNightMode} />
          </Row>

          <div className="py-4">
            <p className="mb-3 text-sm font-medium text-ink">{t("settings.colors")}</p>
            <div className="flex flex-wrap gap-3">
              {THEMES.map((th) => {
                const selected = settings.theme === th.id;
                return (
                  <button
                    key={th.id}
                    type="button"
                    title={th.name}
                    aria-label={th.name}
                    aria-pressed={selected}
                    onClick={() => setTheme(th.id)}
                    className={`relative h-11 w-11 rounded-full border-2 transition-transform hover:scale-105 ${
                      selected ? "border-accent" : "border-line"
                    }`}
                    style={{ background: th.bg }}
                  >
                    <span className="absolute inset-2 rounded-full" style={{ background: th.digits }} />
                    <span className="absolute bottom-1 end-1 h-3 w-3 rounded-full border border-black/30" style={{ background: th.accent }} />
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-muted">{getTheme(settings.theme).name}</p>
          </div>

          <div className="py-4">
            <p className="mb-3 text-sm font-medium text-ink">{t("settings.precision")}</p>
            <div className="flex gap-2">
              {PRECISIONS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => update({ precision: p.id })}
                  aria-pressed={settings.precision === p.id}
                  className={`${pill(settings.precision === p.id)} digits flex-1`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="py-4">
            <p className="mb-2 text-sm font-medium text-ink">{t("settings.language")}</p>
            <LanguageSelect className="w-full" />
          </div>
        </div>

        <div className="flex items-center gap-3 border-t border-line px-5 py-4">
          <button type="button" onClick={reset} className="btn btn-ghost flex-1">
            {t("settings.reset")}
          </button>
          <button type="button" onClick={closeDrawer} className="btn btn-primary flex-1">
            {t("settings.ok")}
          </button>
        </div>
      </aside>
    </div>
  );
}
