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
import { DEFAULT_SOUND, fill, ringsInText, startAlert } from "@/lib/alertKit";
import { SoundControls, Toggle } from "@/components/tools/SoundControls";
import { StageControls } from "@/components/tools/StageControls";
import { AudioGuide } from "@/components/tools/AudioGuide";
import { BackgroundTip } from "@/components/tools/BackgroundTip";

interface AlarmState {
  h24: number;
  minute: number;
  use24: boolean;
  label: string;
  repeat: boolean;
  sound: SoundId;
  volume: number;
  fade: boolean;
  speak: boolean;
  target: number | null;
  snoozeUntil: number | null;
  snoozes: number;
}

const DEFAULT_STATE: AlarmState = {
  h24: 7,
  minute: 0,
  use24: false,
  label: "",
  repeat: false,
  sound: DEFAULT_SOUND,
  volume: 0.8,
  fade: false,
  speak: false,
  target: null,
  snoozeUntil: null,
  snoozes: 0,
};

const PRESETS: [number, number][] = [
  [5, 0],
  [6, 0],
  [6, 30],
  [7, 0],
  [8, 0],
];

const FIELD_CLS =
  "digits rounded-xl border border-line bg-elevated px-3 py-2 text-lg text-ink focus:border-accent focus:outline-none";

const int = (v: unknown, min: number, max: number, d: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : d;
const ts = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : null);
const p2 = (n: number) => String(n).padStart(2, "0");

function sanitize(raw: unknown): AlarmState {
  if (!raw || typeof raw !== "object") return DEFAULT_STATE;
  const r = raw as Record<string, unknown>;
  return {
    h24: int(r.h24, 0, 23, 7),
    minute: int(r.minute, 0, 59, 0),
    use24: r.use24 === true,
    label: typeof r.label === "string" ? r.label.slice(0, 60) : "",
    repeat: r.repeat === true,
    sound: typeof r.sound === "string" && isSoundId(r.sound) ? (r.sound as SoundId) : DEFAULT_SOUND,
    volume: typeof r.volume === "number" ? Math.min(1, Math.max(0, r.volume)) : 0.8,
    fade: r.fade === true,
    speak: r.speak === true,
    target: ts(r.target),
    snoozeUntil: ts(r.snoozeUntil),
    snoozes: int(r.snoozes, 0, 99, 0),
  };
}

function nextOccurrence(h24: number, minute: number, from: number): number {
  const d = new Date(from);
  d.setHours(h24, minute, 0, 0);
  if (d.getTime() <= from) d.setDate(d.getDate() + 1);
  return d.getTime();
}

function formatTime(h24: number, minute: number, use24: boolean): string {
  if (use24) return `${p2(h24)}:${p2(minute)}`;
  return `${h24 % 12 || 12}:${p2(minute)} ${h24 < 12 ? "AM" : "PM"}`;
}

export interface AlarmClockProps {
  initialHour24?: number;
  initialMinute?: number;
}

export function AlarmClock({ initialHour24, initialMinute }: AlarmClockProps) {
  const tr = useTr();
  const { lang } = useLanguage();
  const now = useNow();
  const [st, setSt, ready] = usePersistentState<AlarmState>("cp:alarm:v2", DEFAULT_STATE, sanitize);
  const { isFs, toggle: toggleFs } = useFullscreen();
  const [ringing, setRinging] = useState(false);
  const stopRef = useRef<null | (() => void)>(null);
  const stRef = useRef(st);

  useEffect(() => {
    stRef.current = st;
  }, [st]);

  const patch = useCallback(
    (p: Partial<AlarmState>) => {
      const next = { ...stRef.current, ...p };
      stRef.current = next;
      setSt(next);
    },
    [setSt],
  );

  const armed = st.target !== null || st.snoozeUntil !== null;
  const wake = useWakeLock({ when: armed });

  const stopRing = useCallback(() => {
    stopRef.current?.();
    stopRef.current = null;
    setRinging(false);
    void clearNotifications("cp-alarm");
  }, []);

  useEffect(
    () => () => {
      stopRef.current?.();
    },
    [],
  );

  // Apply URL preset (/alarm/[time]) once, without arming.
  const applied = useRef(false);
  useEffect(() => {
    if (!ready || applied.current) return;
    applied.current = true;
    if (typeof initialHour24 === "number") {
      patch({
        h24: int(initialHour24, 0, 23, 7),
        minute: int(initialMinute ?? 0, 0, 59, 0),
        target: null,
        snoozeUntil: null,
        snoozes: 0,
      });
    }
  }, [ready, initialHour24, initialMinute, patch]);

  // Ring when due.
  useEffect(() => {
    if (!ready || now === null || ringing) return;
    const s = stRef.current;
    const due = s.snoozeUntil ?? s.target;
    if (due === null || now < due) return;
    const t = Date.now();
    if (t - due > 60_000) {
      // missed while the tab was closed/asleep
      if (s.snoozeUntil === null && s.repeat) patch({ target: nextOccurrence(s.h24, s.minute, t) });
      else patch({ target: null, snoozeUntil: null, snoozes: 0 });
      return;
    }
    if (s.snoozeUntil !== null) patch({ snoozeUntil: null });
    else patch({ target: s.repeat ? nextOccurrence(s.h24, s.minute, t) : null });

    const text = s.label.trim() || tr("alarmx.defaultName", "Alarm");
    stopRef.current = startAlert({
      sound: s.sound,
      volume: s.volume,
      fade: s.fade,
      speakText: s.speak ? text : undefined,
      lang,
    });
    setRinging(true);
    if (typeof document !== "undefined" && document.visibilityState !== "visible") {
      void showNotification(text, formatTime(s.h24, s.minute, s.use24), "cp-alarm");
    }
  }, [now, ready, ringing, patch, tr, lang]);

  const snooze = useCallback(
    (min: number) => {
      const s = stRef.current;
      stopRing();
      patch({ snoozeUntil: Date.now() + min * 60_000, snoozes: s.snoozes + 1 });
    },
    [patch, stopRing],
  );

  const stop = useCallback(() => {
    stopRing();
    patch({ snoozeUntil: null, snoozes: 0 });
  }, [patch, stopRing]);

  const toggleArm = useCallback(() => {
    const s = stRef.current;
    if (ringing) return stop();
    if (s.target !== null || s.snoozeUntil !== null) {
      patch({ target: null, snoozeUntil: null, snoozes: 0 });
      return;
    }
    void unlockAudio();
    void requestNotify();
    patch({ target: nextOccurrence(s.h24, s.minute, Date.now()) });
  }, [ringing, stop, patch]);

  const setTime = (h24: number, minute: number) => {
    const s = stRef.current;
    const wasArmed = s.target !== null || s.snoozeUntil !== null;
    patch({
      h24,
      minute,
      ...(wasArmed
        ? { target: nextOccurrence(h24, minute, Date.now()), snoozeUntil: null, snoozes: 0 }
        : {}),
    });
  };

  const resetAll = useCallback(() => {
    stopRing();
    patch({
      h24: 7,
      minute: 0,
      label: "",
      repeat: false,
      target: null,
      snoozeUntil: null,
      snoozes: 0,
    });
  }, [patch, stopRing]);

  useHotkeys(
    {
      " ": toggleArm,
      l: () => {
        if (ringing) snooze(5);
      },
      r: resetAll,
      f: toggleFs,
    },
    true,
  );

  const due = st.snoozeUntil ?? st.target;
  const remaining = due !== null && now !== null ? due - now : null;
  const ringText = st.label.trim() || tr("alarmx.defaultName", "Alarm");
  const timeText = formatTime(st.h24, st.minute, st.use24);

  useLiveTitle(
    ringing
      ? `⏰ ${ringText}`
      : remaining !== null && remaining > 0
        ? `⏰ ${ringsInText(remaining)}`
        : null,
  );

  let status = tr("alarmx.off", "Alarm is off");
  if (ringing) status = tr("alarmx.ringing", "Ringing now");
  else if (st.snoozeUntil !== null && remaining !== null)
    status = fill(tr("alarmx.snoozeStatus", "Snoozed {n}× · rings again in {time}"), {
      n: st.snoozes,
      time: ringsInText(remaining),
    });
  else if (remaining !== null)
    status = fill(tr("alarmx.ringsIn", "Rings in {time}"), { time: ringsInText(remaining) });

  const pm = st.h24 >= 12;
  const hourValue = st.use24 ? st.h24 : st.h24 % 12 || 12;
  const hourOptions = st.use24
    ? Array.from({ length: 24 }, (_, i) => i)
    : Array.from({ length: 12 }, (_, i) => i + 1);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4">
      <section className="card fs-stage p-5 text-center sm:p-8" aria-live="polite">
        <p className="text-sm text-muted">{status}</p>
        <div className="digits fs-big my-3 text-6xl font-semibold text-digits sm:text-8xl">{timeText}</div>
        {st.label ? <p className="text-muted">{st.label}</p> : null}

        {ringing ? (
          <div className="mt-5 space-y-3 rounded-2xl border border-accent p-4">
            <p className="text-lg font-semibold text-ink">{ringText}</p>
            <div className="flex flex-wrap justify-center gap-2">
              <button className="btn btn-ghost" onClick={() => snooze(5)}>
                {tr("alarmx.snooze5", "Snooze +5 min")}
              </button>
              <button className="btn btn-ghost" onClick={() => snooze(10)}>
                {tr("alarmx.snooze10", "Snooze +10 min")}
              </button>
              <button className="btn btn-primary" onClick={stop}>
                {tr("alarmx.stop", "Stop")}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button className="btn btn-primary" onClick={toggleArm}>
              {armed ? tr("alarmx.cancel", "Cancel alarm") : tr("alarmx.set", "Set alarm")}
            </button>
            {st.snoozeUntil !== null ? (
              <button className="btn btn-ghost" onClick={() => patch({ snoozeUntil: null, snoozes: 0 })}>
                {tr("snooze.cancel", "Cancel snooze")}
              </button>
            ) : null}
          </div>
        )}

        <StageControls isFs={isFs} onFullscreen={toggleFs} wake={wake} />
      </section>

      <div className="fs-hide space-y-4">
        <section className="card space-y-4 p-4 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label={tr("alarmx.hour", "Hour")}
              className={FIELD_CLS}
              value={hourValue}
              onChange={(e) => {
                const v = Number(e.target.value);
                setTime(st.use24 ? v : (v % 12) + (pm ? 12 : 0), st.minute);
              }}
            >
              {hourOptions.map((h) => (
                <option key={h} value={h}>
                  {st.use24 ? p2(h) : h}
                </option>
              ))}
            </select>
            <span className="digits text-2xl text-muted">:</span>
            <select
              aria-label={tr("alarmx.minute", "Minute")}
              className={FIELD_CLS}
              value={st.minute}
              onChange={(e) => setTime(st.h24, Number(e.target.value))}
            >
              {Array.from({ length: 60 }, (_, i) => i).map((m) => (
                <option key={m} value={m}>
                  {p2(m)}
                </option>
              ))}
            </select>
            {!st.use24 ? (
              <div className="flex overflow-hidden rounded-xl border border-line" role="group" aria-label="AM/PM">
                {(["AM", "PM"] as const).map((x) => (
                  <button
                    key={x}
                    type="button"
                    aria-pressed={(x === "PM") === pm}
                    onClick={() => setTime((st.h24 % 12) + (x === "PM" ? 12 : 0), st.minute)}
                    className={`px-3 py-2 text-sm ${
                      (x === "PM") === pm ? "bg-accent text-bg" : "bg-elevated text-muted hover:text-ink"
                    }`}
                  >
                    {x}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2" aria-label={tr("alarmx.presets", "Quick presets")}>
            {PRESETS.map(([h, m]) => (
              <button key={`${h}:${m}`} type="button" className="chip" onClick={() => setTime(h, m)}>
                {formatTime(h, m, st.use24)}
              </button>
            ))}
          </div>

          <input
            type="text"
            maxLength={60}
            value={st.label}
            onChange={(e) => patch({ label: e.target.value })}
            placeholder={tr("alarmx.labelPh", "Label (e.g. Wake up)")}
            aria-label={tr("alarmx.label", "Alarm label")}
            className={`${FIELD_CLS} w-full text-base`}
          />

          <div className="grid gap-2 sm:grid-cols-2">
            <Toggle
              checked={st.use24}
              onChange={(v) => patch({ use24: v })}
              label={tr("alarmx.use24", "24-hour format")}
            />
            <Toggle
              checked={st.repeat}
              onChange={(v) => patch({ repeat: v })}
              label={tr("alarmx.repeat", "Repeat daily")}
            />
          </div>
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
            speakSample={ringText}
          />
        </section>

        <AudioGuide />
        <BackgroundTip />
      </div>
    </div>
  );
}

export default AlarmClock;
