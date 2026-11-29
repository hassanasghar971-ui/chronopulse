"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useFullscreen } from "@/hooks/useFullscreen";
import { useLiveTitle } from "@/hooks/useLiveTitle";
import { useHotkeys } from "@/hooks/useHotkeys";
import { usePersistentState } from "@/hooks/usePersistentState";
import { useWakeLock } from "@/hooks/useWakeLock";
import { isSoundId, speak, startSound, unlockAudio, type SoundId } from "@/lib/audio";
import { showNotification } from "@/lib/notify";
import { FIELD, TIMER_PRESETS, clampInt, formatCountdown, toHms } from "@/lib/toolUtils";
import { ProgressRing } from "./ProgressRing";
import { SoundControls } from "./SoundControls";
import { StageBar } from "./StageBar";

type Status = "idle" | "running" | "paused" | "done";
type Store = {
  total: number; // seconds
  status: Status;
  endAt: number | null;
  remainingMs: number;
  sound: SoundId;
  volume: number;
  speak: boolean;
};

const DEFAULT: Store = {
  total: 300,
  status: "idle",
  endAt: null,
  remainingMs: 300_000,
  sound: "chime",
  volume: 0.7,
  speak: false,
};
const MAX_SEC = 99 * 3600 + 59 * 60 + 59;

function sanitize(raw: unknown): Store | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const total = clampInt(r.total, 1, MAX_SEC);
  const status: Status =
    r.status === "running" || r.status === "paused" || r.status === "done" ? r.status : "idle";
  return {
    total,
    status,
    endAt: typeof r.endAt === "number" ? r.endAt : null,
    remainingMs: typeof r.remainingMs === "number" ? Math.min(total * 1000, Math.max(0, r.remainingMs)) : total * 1000,
    sound: isSoundId(r.sound) ? r.sound : "chime",
    volume: typeof r.volume === "number" ? Math.min(1, Math.max(0, r.volume)) : 0.7,
    speak: r.speak === true,
  };
}

const HMS_KEYS = [
  { k: "h", key: "timer.hours", max: 99 },
  { k: "m", key: "timer.minutes", max: 59 },
  { k: "s", key: "timer.seconds", max: 59 },
] as const;

export function TimerTool({ initialSeconds }: { initialSeconds?: number }) {
  const { t, lang } = useLanguage();
  const { isFs, toggle: toggleFs } = useFullscreen();
  const wake = useWakeLock();

  const [s, setS, ready] = usePersistentState<Store>("cp:timer:v1", DEFAULT, sanitize);
  const [hms, setHms] = useState(toHms(initialSeconds ?? DEFAULT.total));
  const [nowMs, setNowMs] = useState(0);
  const [alerting, setAlerting] = useState(false);

  const sRef = useRef(s);
  useEffect(() => {
    sRef.current = s;
  });
  const stopRef = useRef<(() => void) | null>(null);
  const autoRef = useRef<number | undefined>(undefined);
  const alertedFor = useRef<number | null>(null);
  const inited = useRef(false);

  const silence = useCallback(() => {
    stopRef.current?.();
    stopRef.current = null;
    if (autoRef.current) window.clearTimeout(autoRef.current);
  }, []);
  useEffect(() => silence, [silence]);

  /* ---- first load: restore + route duration ---- */
  useEffect(() => {
    if (!ready || inited.current) return;
    inited.current = true;
    let n = s;
    if (n.status === "running" && n.endAt !== null && n.endAt <= Date.now()) {
      n = { ...n, status: "done", endAt: null, remainingMs: 0 };
    }
    if (initialSeconds && n.status !== "running" && n.status !== "paused") {
      n = { ...n, total: initialSeconds, status: "idle", endAt: null, remainingMs: initialSeconds * 1000 };
    }
    if (n !== s) setS(n);
    setHms(toHms(n.total));
  }, [ready, s, initialSeconds, setS]);

  /* ---- alert ---- */
  const triggerAlert = useCallback(() => {
    const cur = sRef.current;
    silence();
    setAlerting(true);
    stopRef.current = startSound(cur.sound, cur.volume, true);
    autoRef.current = window.setTimeout(() => {
      silence();
      setAlerting(false);
    }, 60_000);
    showNotification(t("timer.timesUp"), formatCountdown(cur.total), "cp-timer");
    if (cur.speak) speak(t("timer.timesUp"), lang);
  }, [silence, t, lang]);

  const finish = useCallback(
    (endAt: number) => {
      if (alertedFor.current === endAt) return; // double-fire guard (timeout + interval)
      alertedFor.current = endAt;
      setS((p) => (p.status === "running" ? { ...p, status: "done", endAt: null, remainingMs: 0 } : p));
      triggerAlert();
    },
    [setS, triggerAlert]
  );

  /* ---- ticker + exact timeout ---- */
  useEffect(() => {
    if (s.status !== "running" || s.endAt === null) return;
    const endAt = s.endAt;
    setNowMs(Date.now());
    const iv = window.setInterval(() => {
      const n = Date.now();
      setNowMs(n);
      if (n >= endAt) finish(endAt);
    }, 200);
    const to = window.setTimeout(() => finish(endAt), Math.max(0, endAt - Date.now()));
    const vis = () => {
      if (document.visibilityState === "visible" && Date.now() >= endAt) finish(endAt);
    };
    document.addEventListener("visibilitychange", vis);
    return () => {
      window.clearInterval(iv);
      window.clearTimeout(to);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [s.status, s.endAt, finish]);

  const clock = nowMs || (ready ? Date.now() : 0);
  const remaining =
    s.status === "running" && s.endAt !== null
      ? Math.max(0, Math.min(s.total * 1000, s.endAt - clock))
      : s.remainingMs;
  const remSec = Math.ceil(remaining / 1000);
  const progress = s.status === "idle" ? 1 : s.total ? remaining / (s.total * 1000) : 0;

  useLiveTitle(
    s.status === "running"
      ? `⏳ ${formatCountdown(remSec)}`
      : s.status === "paused"
      ? `⏸ ${formatCountdown(remSec)}`
      : s.status === "done"
      ? `⏰ ${t("timer.timesUp")}`
      : null
  );

  /* ---- actions ---- */
  const start = () => {
    void unlockAudio();
    silence();
    setAlerting(false);
    const rem = s.status === "paused" ? s.remainingMs : s.total * 1000;
    if (rem <= 0) return;
    alertedFor.current = null;
    const n = Date.now();
    setNowMs(n);
    setS((p) => ({ ...p, status: "running", endAt: n + rem, remainingMs: rem }));
  };
  const pause = () =>
    setS((p) => ({
      ...p,
      status: "paused",
      remainingMs: Math.max(0, (p.endAt ?? Date.now()) - Date.now()),
      endAt: null,
    }));
  const reset = () => {
    silence();
    setAlerting(false);
    setS((p) => ({ ...p, status: "idle", endAt: null, remainingMs: p.total * 1000 }));
  };
  const stopAlert = () => {
    silence();
    setAlerting(false);
  };
  const applyDuration = (sec: number) => {
    const v = Math.min(MAX_SEC, Math.max(1, sec));
    silence();
    setAlerting(false);
    setHms(toHms(v));
    setS((p) => ({ ...p, total: v, status: "idle", endAt: null, remainingMs: v * 1000 }));
  };
  const setFromInputs = () => applyDuration(hms.h * 3600 + hms.m * 60 + hms.s);

  useHotkeys({
    " ": () => {
      if (alerting) stopAlert();
      else if (s.status === "running") pause();
      else start();
    },
    r: () => reset(),
  });

  const presetLabel = (sec: number) =>
    sec === 3600
      ? `1 ${t("timer.hour")}`
      : `${sec / 60} ${t("timer.min")}${sec === 1500 ? ` · ${t("timer.pomodoro")}` : ""}`;

  return (
    <div>
      <div className="fs-stage card p-5 sm:p-8">
        <StageBar isFs={isFs} onFs={toggleFs} wake={wake} />
        <div className="mt-4">
          <ProgressRing progress={progress} label={t("tool.start")}>
            <div>
              <div
                className={`digits fs-big text-[clamp(2.2rem,11vw,4.5rem)] leading-none [html[data-fs='1']_&]:text-[clamp(3rem,16vmin,9rem)] ${
                  s.status === "done" ? "animate-pulse text-accent" : "text-digits"
                }`}
                role="timer"
              >
                {formatCountdown(remSec)}
              </div>
              {s.status === "done" && <p className="mt-2 text-lg text-ink">{t("timer.timesUp")}</p>}
            </div>
          </ProgressRing>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {s.status === "running" ? (
            <button type="button" className="btn btn-primary min-w-28" onClick={pause}>
              {t("tool.pause")}
            </button>
          ) : (
            <button type="button" className="btn btn-primary min-w-28" onClick={start}>
              {s.status === "paused" ? t("tool.resume") : s.status === "done" ? t("timer.restart") : t("tool.start")}
            </button>
          )}
          {s.status !== "idle" && (
            <button type="button" className="btn min-w-28" onClick={reset}>
              {t("tool.reset")}
            </button>
          )}
          {alerting && (
            <button type="button" className="btn min-w-28" onClick={stopAlert}>
              {t("timer.stopAlert")}
            </button>
          )}
        </div>
      </div>

      <div className="fs-hide mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card grid gap-5 p-5 sm:p-6" aria-labelledby="custom-timer">
          <h2 id="custom-timer" className="text-lg font-semibold text-ink">
            {t("timer.custom")}
          </h2>
          <div className="grid grid-cols-3 gap-3">
            {HMS_KEYS.map(({ k, key, max }) => (
              <label key={k} className="grid gap-1 text-sm text-muted">
                {t(key)}
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={max}
                  value={hms[k]}
                  onChange={(e) => setHms((v) => ({ ...v, [k]: clampInt(e.target.value, 0, max) }))}
                  onKeyDown={(e) => e.key === "Enter" && setFromInputs()}
                  className={`${FIELD} digits text-center text-xl`}
                />
              </label>
            ))}
          </div>
          <button type="button" className="btn" onClick={setFromInputs}>
            {t("timer.setTimer")}
          </button>

          <div>
            <p className="mb-2 text-sm text-muted">{t("timer.presets")}</p>
            <div className="flex flex-wrap gap-2">
              {TIMER_PRESETS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  className="chip"
                  aria-pressed={s.total === sec}
                  onClick={() => applyDuration(sec)}
                >
                  {presetLabel(sec)}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="card grid content-start gap-5 p-5 sm:p-6">
          <SoundControls
            sound={s.sound}
            volume={s.volume}
            onSound={(sound) => setS((p) => ({ ...p, sound }))}
            onVolume={(volume) => setS((p) => ({ ...p, volume }))}
          />
          <label className="flex items-center gap-3 text-sm text-ink">
            <input
              type="checkbox"
              className="h-4 w-4 accent-accent"
              checked={s.speak}
              onChange={(e) => setS((p) => ({ ...p, speak: e.target.checked }))}
            />
            {t("timer.speak")}
          </label>
        </section>
      </div>
    </div>
  );
}
