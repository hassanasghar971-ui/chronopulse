"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useNow } from "@/hooks/useNow";
import { usePersistentState } from "@/hooks/usePersistentState";
import { useHotkeys } from "@/hooks/useHotkeys";
import { useFullscreen } from "@/hooks/useFullscreen";
import { useLiveTitle } from "@/hooks/useLiveTitle";
import { useWakeLock } from "@/hooks/useWakeLock";
import { useTr } from "@/hooks/useTr";
import { ShareButton } from "@/components/tools/ShareButton";
import { StageControls } from "@/components/tools/StageControls";
import { buildShareUrl, copyText } from "@/lib/share";
import { cancelSpeech, speak, speechSupported } from "@/lib/audio";
import { requestNotify, showNotification } from "@/lib/notify";
import { FIELD_CLASS, pad2 } from "@/lib/clockUtils";

type Saved = { title: string; target: number };
type Active = { title: string; target: number };
type PresetId = "newyear" | "midnight" | "hour" | "weekend" | "month";

const SAVED_DEFAULT: Saved = { title: "", target: 0 };
const MAX_TS = 4_102_444_800_000; // 2100-01-01
const PRESETS: { id: PresetId; fallback: string }[] = [
  { id: "newyear", fallback: "New Year" },
  { id: "midnight", fallback: "Midnight" },
  { id: "hour", fallback: "One hour" },
  { id: "weekend", fallback: "Weekend" },
  { id: "month", fallback: "Next month" },
];

function cleanTitle(s: string): string {
  return Array.from(s)
    .filter((ch) => {
      const c = ch.charCodeAt(0);
      return c >= 32 && c !== 127;
    })
    .join("")
    .trim()
    .slice(0, 80);
}

function sanitizeSaved(raw: unknown): Saved {
  if (!raw || typeof raw !== "object") return SAVED_DEFAULT;
  const r = raw as { title?: unknown; target?: unknown };
  const target = typeof r.target === "number" && Number.isFinite(r.target) && r.target > 0 && r.target <= MAX_TS ? r.target : 0;
  const title = typeof r.title === "string" ? cleanTitle(r.title) : "";
  return target ? { title, target } : SAVED_DEFAULT;
}

function parseParams(search: string): Active | null {
  const p = new URLSearchParams(search);
  const raw = p.get("t");
  if (!raw || !/^\d{10,13}$/.test(raw)) return null;
  const n = Number(raw);
  const target = raw.length <= 10 ? n * 1000 : n;
  if (!Number.isFinite(target) || target > MAX_TS) return null;
  return { title: cleanTitle(p.get("title") ?? ""), target };
}

function syncUrl(a: Active | null) {
  if (typeof window === "undefined") return;
  let q = "";
  if (a) {
    const sp = new URLSearchParams({ t: String(a.target) });
    if (a.title) sp.set("title", a.title);
    q = `?${sp.toString()}`;
  }
  window.history.replaceState(null, "", `${window.location.pathname}${q}`);
}

function toLocalInput(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function presetTarget(id: PresetId): number {
  const b = new Date();
  const y = b.getFullYear();
  const m = b.getMonth();
  const d = b.getDate();
  switch (id) {
    case "newyear":
      return new Date(y + 1, 0, 1, 0, 0, 0).getTime();
    case "midnight":
      return new Date(y, m, d + 1, 0, 0, 0).getTime();
    case "hour":
      return b.getTime() + 3_600_000;
    case "weekend": {
      const add = (6 - b.getDay() + 7) % 7 || 7;
      return new Date(y, m, d + add, 0, 0, 0).getTime();
    }
    case "month":
      return new Date(y, m + 1, 1, 0, 0, 0).getTime();
  }
}

function formatTarget(ms: number, lang: string): string {
  const opts: Intl.DateTimeFormatOptions = { dateStyle: "full", timeStyle: "short" };
  try {
    return new Intl.DateTimeFormat(`${lang}-u-nu-latn`, opts).format(ms);
  } catch {
    return new Intl.DateTimeFormat("en-US", opts).format(ms);
  }
}

export function CountdownTool() {
  const tr = useTr();
  const { lang } = useLanguage();
  const now = useNow();
  const fs = useFullscreen();

  const [saved, setSaved, savedReady] = usePersistentState("cp:countdown:v1", SAVED_DEFAULT, sanitizeSaved);
  const [speakEnd, setSpeakEnd] = usePersistentState("cp:countdown:speak:v1", false, (r: unknown) => r === true);

  const [active, setActive] = useState<Active | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [title, setTitle] = useState("");
  const [dt, setDt] = useState("");
  const [badDate, setBadDate] = useState(false);
  const [perm, setPerm] = useState<string>("unsupported");
  const [copied, setCopied] = useState(false);

  const bootRef = useRef(false);
  const armedRef = useRef(false);
  const firedRef = useRef(false);

  const begin = useCallback(
    (name: string, target: number, persist: boolean) => {
      setActive({ title: name, target });
      armedRef.current = target > Date.now();
      firedRef.current = false;
      setBadDate(false);
      if (persist) setSaved({ title: name, target });
      syncUrl({ title: name, target });
    },
    [setSaved],
  );

  // Boot: URL params > saved > setup form
  useEffect(() => {
    if (!savedReady || bootRef.current) return;
    bootRef.current = true;
    const fromUrl = parseParams(window.location.search);
    if (fromUrl) begin(fromUrl.title, fromUrl.target, false);
    else if (saved.target > 0) begin(saved.title, saved.target, false);
    setDt(toLocalInput(new Date().setHours(24 + 9, 0, 0, 0)));
    setLoaded(true);
    if (typeof Notification !== "undefined") setPerm(Notification.permission);
  }, [savedReady, saved, begin]);

  const name = active ? active.title || tr("countdown.defaultName", "Countdown") : "";
  const remaining = active && now !== null ? active.target - now : null;
  const finished = remaining !== null && remaining <= 0;

  // End alert (once per countdown)
  useEffect(() => {
    if (!active || !finished || firedRef.current) return;
    firedRef.current = true;
    if (!armedRef.current) return; // opened after it already ended
    const label = active.title || tr("countdown.defaultName", "Countdown");
    const done = tr("countdown.done", "Time's up!");
    if (speakEnd && speechSupported()) speak(`${label} ${tr("countdown.speakDone", "has finished")}`, lang);
    if (typeof Notification !== "undefined" && Notification.permission === "granted") {
      void showNotification(label, done, "cp-countdown");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished, active, speakEnd, lang]);

  const left = Math.max(0, remaining ?? 0);
  const total = Math.ceil(left / 1000);
  const days = Math.floor(total / 86400);
  const hrs = Math.floor((total % 86400) / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const clockText = `${days > 0 ? days + "d " : ""}${pad2(hrs)}:${pad2(mins)}:${pad2(secs)}`;

  useLiveTitle(active && now !== null ? `${finished ? tr("countdown.done", "Time's up!") : clockText} · ${name}` : null);
  const wake = useWakeLock({ when: Boolean(active) && !finished });

  const startFromForm = () => {
    const ms = new Date(dt).getTime();
    if (!dt || !Number.isFinite(ms) || ms <= Date.now() || ms > MAX_TS) {
      setBadDate(true);
      return;
    }
    begin(cleanTitle(title), ms, true);
  };

  const startPreset = (id: PresetId, label: string) => {
    const target = presetTarget(id);
    const n = id === "newyear" ? `${label} ${new Date(target).getFullYear()}` : label;
    setTitle(n);
    setDt(toLocalInput(target));
    begin(n, target, true);
  };

  const reset = () => {
    cancelSpeech();
    setActive(null);
    setSaved(SAVED_DEFAULT);
    syncUrl(null);
  };

  const shareParams = (a: Active): Record<string, string> =>
    a.title ? { t: String(a.target), title: a.title } : { t: String(a.target) };

  const copyLink = () => {
    if (!active) return;
    const url = buildShareUrl("/countdown", shareParams(active));
    void Promise.resolve(copyText(url)).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    });
  };

  useHotkeys({ f: () => fs.toggle(), r: reset, l: copyLink }, true);

  const enableAlerts = () => {
    void Promise.resolve(requestNotify()).then(() => {
      if (typeof Notification !== "undefined") setPerm(Notification.permission);
    });
  };

  if (!loaded) {
    return <div className="card min-h-[22rem]" aria-busy="true" />;
  }

  /* ---------- Running ---------- */
  if (active) {
    const units = [
      { v: String(days), l: tr("countdown.days", "Days") },
      { v: pad2(hrs), l: tr("countdown.hours", "Hours") },
      { v: pad2(mins), l: tr("countdown.minutes", "Minutes") },
      { v: pad2(secs), l: tr("countdown.seconds", "Seconds") },
    ];
    return (
      <section className="fs-stage flex flex-col gap-4" aria-label={name}>
        <div className="card flex min-h-[18rem] flex-col items-center justify-center gap-4 p-4 sm:p-8">
          <h2 className="max-w-full break-words text-center text-xl font-semibold text-ink sm:text-3xl">{name}</h2>
          <p className="text-center text-sm text-muted">{formatTarget(active.target, lang)}</p>

          {finished ? (
            <p role="status" className="rounded-xl border border-line bg-surface px-5 py-3 text-center text-2xl font-bold text-accent">
              {tr("countdown.done", "Time's up!")}
            </p>
          ) : null}

          <div className="grid w-full max-w-3xl grid-cols-4 gap-2" aria-live="off">
            {units.map((u) => (
              <div key={u.l} className="min-w-0 rounded-xl border border-line bg-surface p-2 text-center">
                <div className="digits overflow-hidden text-[clamp(1.5rem,8vw,4.5rem)] font-semibold leading-none tabular-nums text-digits">
                  {u.v}
                </div>
                <div className="mt-1 truncate text-[10px] uppercase tracking-wide text-muted sm:text-xs">{u.l}</div>
              </div>
            ))}
          </div>
          <p className="text-center text-xs text-muted">{tr("countdown.localNote", "Shown in your local time zone. A shared link points to the same instant for everyone.")}</p>
        </div>

        <StageControls isFs={fs.isFs} onFullscreen={() => fs.toggle()} wake={wake}>
          <ShareButton path="/countdown" params={shareParams(active)} title={name} text={`${name} · ChronoPulse`} />
          <button type="button" className="btn btn-ghost" onClick={reset}>
            {tr("countdown.new", "New countdown")} <span className="text-muted">(R)</span>
          </button>
        </StageControls>

        <div className="fs-hide card flex flex-wrap items-center gap-4 p-4">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[var(--accent,#38BDF8)]"
              checked={speakEnd}
              disabled={typeof window !== "undefined" && !speechSupported()}
              onChange={() => setSpeakEnd(!speakEnd)}
            />
            {tr("countdown.speak", "Speak an announcement when it ends")}
          </label>
          {perm === "default" ? (
            <button type="button" className="btn btn-ghost" onClick={enableAlerts}>
              {tr("countdown.notify", "Enable alerts")}
            </button>
          ) : null}
          <button type="button" className="btn btn-ghost" onClick={copyLink}>
            {tr("countdown.copyLink", "Copy link (L)")}
          </button>
          <span className="text-xs text-accent" role="status" aria-live="polite">
            {copied ? "✓" : ""}
          </span>
        </div>
      </section>
    );
  }

  /* ---------- Setup ---------- */
  return (
    <section className="flex flex-col gap-4" aria-label={tr("countdown.start", "Start countdown")}>
      <div className="card flex flex-col gap-4 p-4 sm:p-6">
        <label>
          <span className="mb-1 block text-xs text-muted">{tr("countdown.name", "Event name")}</span>
          <input
            type="text"
            maxLength={80}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={tr("countdown.namePh", "e.g. Launch day")}
            className={FIELD_CLASS}
          />
        </label>
        <label>
          <span className="mb-1 block text-xs text-muted">{tr("countdown.date", "Date and time")}</span>
          <input
            type="datetime-local"
            value={dt}
            onChange={(e) => {
              setDt(e.target.value);
              setBadDate(false);
            }}
            className={FIELD_CLASS}
          />
        </label>
        {badDate ? (
          <p role="alert" className="text-sm text-accent">
            {tr("countdown.future", "Pick a date and time in the future.")}
          </p>
        ) : null}
        <div>
          <button type="button" className="btn btn-primary" onClick={startFromForm}>
            {tr("countdown.start", "Start countdown")}
          </button>
        </div>
      </div>

      <div className="card p-4 sm:p-6">
        <h2 className="text-base font-semibold text-ink">{tr("countdown.presets", "Quick presets")}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {PRESETS.map((p) => {
            const label = tr(`countdown.preset.${p.id}`, p.fallback);
            return (
              <button key={p.id} type="button" className="chip hover:text-accent" onClick={() => startPreset(p.id, label)}>
                {label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default CountdownTool;
