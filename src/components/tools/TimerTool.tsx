"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useTr } from "@/hooks/useTr";
import { useNow } from "@/hooks/useNow";
import { usePersistentState } from "@/hooks/usePersistentState";
import { useHotkeys } from "@/hooks/useHotkeys";
import { useWakeLock } from "@/hooks/useWakeLock";
import { useFullscreen } from "@/hooks/useFullscreen";
import { useLiveTitle } from "@/hooks/useLiveTitle";
import { isSoundId, unlockAudio, type SoundId } from "@/lib/audio";
import { clearNotifications, requestNotify, showNotification } from "@/lib/notify";
import { DEFAULT_SOUND, startAlert } from "@/lib/alertKit";
import { SoundControls } from "@/components/tools/SoundControls";
import { StageControls } from "@/components/tools/StageControls";
import { ShareButton } from "@/components/tools/ShareButton";
import { AudioGuide } from "@/components/tools/AudioGuide";
import { BackgroundTip } from "@/components/tools/BackgroundTip";

type Status = "idle" | "running" | "paused" | "done";

interface TimerState {
  h: number;
  m: number;
  s: number;
  sound: SoundId;
  volume: number;
  fade: boolean;
  speak: boolean;
  status: Status;
  endsAt: number | null;
  remainingMs: number;
  totalMs: number;
}

const DEFAULT_STATE: TimerState = {
  h: 0,
  m: 5,
  s: 0,
  sound: DEFAULT_SOUND,
  volume: 0.8,
  fade: false,
  speak: false,
  status: "idle",
  endsAt: null,
  remainingMs: 0,
  totalMs: 0,
};

const PRESETS = [60, 180, 300, 600, 900, 1200, 1800, 2700, 3600];
const MAX_SECONDS = 99 * 3600 + 59 * 60 + 59;

const int = (v: unknown, min: number, max: number, d: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : d;
const p2 = (n: number) => String(n).padStart(2, "0");

function sanitize(raw: unknown): TimerState {
  if (!raw || typeof raw !== "object") return DEFAULT_STATE;
  const r = raw as Record<string, unknown>;
  const status: Status =
    r.status === "running" || r.status === "paused" || r.status === "done" ? r.status : "idle";
  const endsAt = typeof r.endsAt === "number" && r.endsAt > 0 ? r.endsAt : null;
  return {
    h: int(r.h, 0, 99, 0),
    m: int(r.m, 0, 59, 5),
    s: int(r.s, 0, 59, 0),
    sound: typeof r.sound === "string" && isSoundId(r.sound) ? (r.sound as SoundId) : DEFAULT_SOUND,
    volume: typeof r.volume === "number" ? Math.min(1, Math.max(0, r.volume)) : 0.8,
    fade: r.fade === true,
    speak: r.speak === true,
    status: status === "running" && endsAt === null ? "idle" : status === "done" ? "idle" : status,
    endsAt,
    remainingMs: int(r.remainingMs, 0, MAX_SECONDS * 1000, 0),
    totalMs: int(r.totalMs, 0, MAX_SECONDS * 1000, 0),
  };
}

function formatHms(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${p2(Math.floor(total / 3600))}:${p2(Math.floor((total % 3600) / 60))}:${p2(total % 60)}`;
}

function presetLabel(sec: number): string {
  return sec >= 3600 ? `${sec / 3600} hr` : `${sec / 60} min`;
}

const FIELD_CLS =
  "digits w-20 rounded-xl border border-line bg-elevated px-3 py-2 text-center text-xl text-ink focus:border-accent focus:outline-none disabled:opacity-50";

const RADIUS = 90;
const CIRC = 2 * Math.PI * RADIUS;

export interface TimerToolProps {
  initialSeconds?: number;
}

export function TimerTool({ initialSeconds }: TimerToolProps) {
  const tr = useTr();
  const { lang } = useLanguage();
  const now = useNow();
  const [st, setSt, ready] = usePersistentState<TimerState>("cp:timer:v2", DEFAULT_STATE, sanitize);
  const { isFs, toggle: toggleFs } = useFullscreen();
  const [ringing, setRinging] = useState(false);
  const stopRef = useRef<null | (() => void)>(null);
  const stRef = useRef(st);

  useEffect(() => {
    stRef.current = st;
  }, [st]);

  const patch = useCallback(
    (p: Partial<TimerState>) => {
      const next = { ...stRef.current, ...p };
      stRef.current = next;
      setSt(next);
    },
    [setSt],
  );

  const wake = useWakeLock({ when: st.status === "running" });

  const stopRing = useCallback(() => {
    stopRef.current?.();
    stopRef.current = null;
    setRinging(false);
    void clearNotifications("cp-timer");
  }, []);

  useEffect(
    () => () => {
      stopRef.current?.();
    },
    [],
  );

  const setSeconds = useCallback(
    (sec: number) => {
      const c = Math.min(MAX_SECONDS, Math.max(0, Math.round(sec)));
      patch({ h: Math.floor(c / 3600), m: Math.floor((c % 3600) / 60), s: c % 60 });
    },
    [patch],
  );

  // Apply /timer/[duration] prop or ?s= share param once.
  const applied = useRef(false);
  useEffect(() => {
    if (!ready || applied.current) return;
    applied.current = true;
    if (stRef.current.status !== "idle") return;
    let sec: number | null = typeof initialSeconds === "number" ? initialSeconds : null;
    if (sec === null) {
      const q = Number(new URLSearchParams(window.location.search).get("s"));
      if (Number.isFinite(q) && q > 0) sec = q;
    }
    if (sec !== null && sec > 0) setSeconds(sec);
  }, [ready, initialSeconds, setSeconds]);

  // Finish.
  useEffect(() => {
    if (!ready || now === null || ringing) return;
    const s = stRef.current;
    if (s.status !== "running" || s.endsAt === null || now < s.endsAt) return;
    const late = Date.now() - s.endsAt;
    if (late > 5000) {
      patch({ status: "idle", endsAt: null, remainingMs: 0 }); // ended while away
      return;
    }
    patch({ status: "done", endsAt: null, remainingMs: 0 });
    stopRef.current = startAlert({
      sound: s.sound,
      volume: s.volume,
      fade: s.fade,
      speakText: s.speak ? tr("timerx.endSpeech", "Time is up") : undefined,
      lang,
    });
    setRinging(true);
    if (document.visibilityState !== "visible") {
      void showNotification(tr("timerx.doneTitle", "Timer finished"), formatHms(s.totalMs), "cp-timer");
    }
  }, [now, ready, ringing, patch, tr, lang]);

  const inputMs = (st.h * 3600 + st.m * 60 + st.s) * 1000;
  const remMs =
    st.status === "running" && st.endsAt !== null && now !== null
      ? Math.max(0, st.endsAt - now)
      : st.status === "paused" || st.status === "done"
        ? st.remainingMs
        : inputMs;
  const total = st.status === "idle" ? inputMs : st.totalMs;
  const progress = total > 0 ? Math.min(1, remMs / total) : 0;

  const start = useCallback(() => {
    const s = stRef.current;
    const t = Date.now();
    if (s.status === "paused") {
      patch({ status: "running", endsAt: t + s.remainingMs });
      return;
    }
    const ms = (s.h * 3600 + s.m * 60 + s.s) * 1000;
    if (ms <= 0) return;
    void unlockAudio();
    void requestNotify();
    patch({ status: "running", endsAt: t + ms, remainingMs: ms, totalMs: ms });
  }, [patch]);

  const pause = useCallback(() => {
    const s = stRef.current;
    if (s.status !== "running" || s.endsAt === null) return;
    patch({ status: "paused", remainingMs: Math.max(0, s.endsAt - Date.now()), endsAt: null });
  }, [patch]);

  const reset = useCallback(() => {
    stopRing();
    patch({ status: "idle", endsAt: null, remainingMs: 0 });
  }, [patch, stopRing]);

  const primary = useCallback(() => {
    const s = stRef.current;
    if (s.status === "done") return reset();
    if (s.status === "running") return pause();
    start();
  }, [pause, reset, start]);

  useHotkeys({ " ": primary, r: reset, f: toggleFs }, true);

  const display = formatHms(remMs);
  useLiveTitle(
    st.status === "done" || ringing
      ? `⏰ ${tr("timerx.timesUp", "Time's up!")}`
      : st.status === "running"
        ? `⏳ ${display}`
        : null,
  );

  const editable = st.status === "idle";
  const secondsTotal = Math.round(total / 1000);

  const num = (key: "h" | "m" | "s", max: number, label: string) => (
    <label className="flex flex-col items-center gap-1 text-xs text-muted">
      <input
        type="number"
        inputMode="numeric"
        min={0}
        max={max}
        disabled={!editable}
        value={st[key]}
        onChange={(e) => {
          const v = Number(e.target.value);
          patch({ [key]: Number.isFinite(v) ? Math.min(max, Math.max(0, Math.floor(v))) : 0 });
        }}
        className={FIELD_CLS}
        aria-label={label}
      />
      {label}
    </label>
  );

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4">
      <section className="card fs-stage p-5 text-center sm:p-8" aria-live="off">
        <div className="relative mx-auto h-64 w-64 sm:h-80 sm:w-80">
          <svg viewBox="0 0 220 220" className="h-full w-full -rotate-90" aria-hidden="true">
            <circle cx="110" cy="110" r={RADIUS} fill="none" strokeWidth="8" stroke="currentColor" className="text-line" />
            <circle
              cx="110"
              cy="110"
              r={RADIUS}
              fill="none"
              strokeWidth="8"
              strokeLinecap="round"
              stroke="currentColor"
              className="text-accent transition-[stroke-dashoffset] duration-1000 ease-linear"
              strokeDasharray={CIRC}
              strokeDashoffset={CIRC * (1 - progress)}
            />
          </svg>
          <div className="digits fs-big absolute inset-0 grid place-items-center text-4xl font-semibold text-digits sm:text-5xl">
            {display}
          </div>
        </div>

        {editable ? (
          <div className="mt-4 flex items-start justify-center gap-2">
            {num("h", 99, tr("timerx.h", "Hours"))}
            {num("m", 59, tr("timerx.m", "Minutes"))}
            {num("s", 59, tr("timerx.s", "Seconds"))}
          </div>
        ) : null}

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {st.status === "done" ? (
            <button className="btn btn-primary" onClick={reset}>
              {tr("alarmx.stop", "Stop")}
            </button>
          ) : (
            <>
              <button className="btn btn-primary" onClick={primary} disabled={editable && inputMs <= 0}>
                {st.status === "running"
                  ? tr("timerx.pause", "Pause")
                  : st.status === "paused"
                    ? tr("timerx.resume", "Resume")
                    : tr("timerx.start", "Start")}
              </button>
              {st.status !== "idle" ? (
                <button className="btn btn-ghost" onClick={reset}>
                  {tr("timerx.reset", "Reset")}
                </button>
              ) : null}
            </>
          )}
        </div>

        <StageControls isFs={isFs} onFullscreen={toggleFs} wake={wake} />
      </section>

      <div className="fs-hide space-y-4">
        <section className="card space-y-3 p-4 sm:p-6">
          <div className="flex flex-wrap gap-2" aria-label={tr("timerx.presets", "Quick presets")}>
            {PRESETS.map((sec) => (
              <button
                key={sec}
                type="button"
                className="chip"
                disabled={!editable}
                onClick={() => setSeconds(sec)}
              >
                {presetLabel(sec)}
              </button>
            ))}
          </div>
          {secondsTotal > 0 ? (
            <ShareButton
              path="/timer"
              params={{ s: String(secondsTotal) }}
              title={tr("timerx.shareTitle", "Timer link")}
            />
          ) : null}
        </section>

        <section className="card p-4 sm:p-6">
          <SoundControls
            sound={st.sound}
            onSound={(sound) => patch({ sound })}
            volume={st.volume}
            onVolume={(volume) => patch({ volume })}
            fade={st.fade}
            onFade={(fade) => patch({ fade })}
            speakOn={st.speak}
            onSpeakOn={(speak) => patch({ speak })}
            speakLabel={tr("speech.announceEnd", "Announce the end by voice")}
            speakHint={tr("speech.alarmHint", "Read aloud together with the sound.")}
            speakSample={tr("timerx.endSpeech", "Time is up")}
          />
        </section>

        <AudioGuide />
        <BackgroundTip />
      </div>
    </div>
  );
}

export default TimerTool;
