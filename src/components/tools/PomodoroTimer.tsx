"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useNow } from "@/hooks/useNow";
import { usePersistentState } from "@/hooks/usePersistentState";
import { useHotkeys } from "@/hooks/useHotkeys";
import { useFullscreen } from "@/hooks/useFullscreen";
import { useLiveTitle } from "@/hooks/useLiveTitle";
import { useWakeLock } from "@/hooks/useWakeLock";
import { useTr } from "@/hooks/useTr";
import { useLanguage } from "@/context/LanguageContext";
import { StageControls } from "@/components/tools/StageControls";
import { AudioGuide } from "@/components/tools/AudioGuide";
import { BackgroundTip } from "@/components/tools/BackgroundTip";
import { cancelSpeech, speak, speechSupported, unlockAudio } from "@/lib/audio";
import { requestNotify, showNotification } from "@/lib/notify";
import {
  AMBIENT_IDS,
  playChime,
  resumeAmbientCtx,
  startAmbient,
  type AmbientHandle,
  type AmbientId,
} from "@/lib/ambient";
import {
  DEFAULT_PREFS,
  EMPTY_STATS,
  INITIAL_SESSION,
  LIMITS,
  POMO_PRESETS,
  formatMmSs,
  freshSession,
  localDay,
  nextStep,
  phaseMs,
  sanitizePrefs,
  sanitizeSession,
  sanitizeStats,
  type Phase,
  type PomoPrefs,
  type PomoPreset,
  type PomoSession,
  type PomoStats,
  type Tr,
} from "@/lib/pomodoro";

type SpeakLang = Parameters<typeof speak>[1];

function announce(
  done: Phase,
  next: Phase,
  cycleDone: boolean,
  p: PomoPrefs,
  tr: Tr,
  lang: string,
): void {
  const title =
    done === "focus"
      ? tr("pomodoro.alert.focusDone", "Focus session complete")
      : cycleDone
        ? tr("pomodoro.alert.cycleDone", "Pomodoro cycle complete")
        : tr("pomodoro.alert.breakDone", "Break is over");
  const body = cycleDone
    ? tr("pomodoro.alert.cycleNext", "Great work. Start a new cycle when you are ready.")
    : next === "focus"
      ? tr("pomodoro.alert.toFocus", "Time to focus.")
      : next === "long"
        ? tr("pomodoro.alert.toLong", "Take a long break.")
        : tr("pomodoro.alert.toShort", "Take a short break.");

  if (p.chime) playChime(Math.max(0.3, p.volume));
  if (p.speak) {
    // If this language has no translation yet, the text is English, so speak it with an English voice.
    const translated = Boolean(tr("pomodoro.alert.focusDone", ""));
    speak(`${title}. ${body}`, (translated ? lang : "en") as SpeakLang);
  }
  if (p.notify) {
    void Promise.resolve(showNotification(title, body, "cp-pomodoro")).catch(() => undefined);
  }
  try {
    navigator.vibrate?.([200, 100, 200]);
  } catch {
    /* vibration not available */
  }
}

const chipCls = (on: boolean) => `chip ${on ? "!border-accent !text-accent" : ""}`;

function Stepper(props: {
  label: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  step?: number;
  onChange: (n: number) => void;
}) {
  const { label, value, min, max, unit = "", step = 1, onChange } = props;
  return (
    <div className="rounded-xl border border-line bg-elevated p-3">
      <div className="text-xs text-muted">{label}</div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <button
          type="button"
          className="btn btn-ghost h-9 w-9 !px-0"
          aria-label={`${label} −`}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - step))}
        >
          −
        </button>
        <span className="digits text-lg font-semibold">
          {value}
          {unit}
        </span>
        <button
          type="button"
          className="btn btn-ghost h-9 w-9 !px-0"
          aria-label={`${label} +`}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + step))}
        >
          +
        </button>
      </div>
    </div>
  );
}

function Toggle(props: {
  id: string;
  label: string;
  hint?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (v: boolean) => void;
}) {
  const { id, label, hint, checked, disabled, onChange } = props;
  return (
    <label htmlFor={id} className={`flex items-start gap-3 ${disabled ? "opacity-50" : ""}`}>
      <input
        id={id}
        type="checkbox"
        className="mt-1 h-4 w-4 accent-accent"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>
        <span className="block text-sm text-ink">{label}</span>
        {hint ? <span className="block text-xs text-muted">{hint}</span> : null}
      </span>
    </label>
  );
}

const RING_R = 88;
const RING_C = 2 * Math.PI * RING_R;
const PHASES: Phase[] = ["focus", "short", "long"];

export function PomodoroTimer() {
  const tr = useTr();
  const { lang } = useLanguage();
  const now = useNow();
  const { isFs, toggle: toggleFs } = useFullscreen();

  const [prefs, setPrefs, prefsReady] = usePersistentState<PomoPrefs>(
    "cp:pomodoro:v1",
    DEFAULT_PREFS,
    sanitizePrefs,
  );
  const [session, setSession, sessionReady] = usePersistentState<PomoSession>(
    "cp:pomodoro:session:v1",
    INITIAL_SESSION,
    sanitizeSession,
  );
  const [stats, setStats] = usePersistentState<PomoStats>(
    "cp:pomodoro:stats:v1",
    EMPTY_STATS,
    sanitizeStats,
  );
  const ready = prefsReady && sessionReady;

  const wake = useWakeLock({ when: session.running });

  // latest values for timers / effects (avoids stale closures)
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;
  const sRef = useRef(session);
  sRef.current = session;
  const statsRef = useRef(stats);
  statsRef.current = stats;
  const trRef = useRef<Tr>(tr);
  trRef.current = tr;
  const langRef = useRef<string>(lang);
  langRef.current = lang;

  const commitSession = useCallback(
    (s: PomoSession) => {
      sRef.current = s;
      setSession(s);
    },
    [setSession],
  );
  const commitPrefs = useCallback(
    (p: PomoPrefs) => {
      prefsRef.current = p;
      setPrefs(p);
    },
    [setPrefs],
  );

  const [canSpeak, setCanSpeak] = useState(false);
  useEffect(() => {
    setCanSpeak(speechSupported());
  }, []);

  // --- hydration: if the page was closed while a phase ended, do not ring late ---
  const hydrated = useRef(false);
  const firedFor = useRef(0);
  useEffect(() => {
    if (!ready || hydrated.current) return;
    hydrated.current = true;
    const s = sRef.current;
    if (s.running && s.endsAt < Date.now() - 2000) {
      firedFor.current = s.endsAt;
      const p = prefsRef.current;
      const nx = nextStep(p, s.phase, s.round);
      commitSession(freshSession(p, nx.phase, nx.round));
    }
  }, [ready, commitSession]);

  // --- tick: finish phase when time is up ---
  useEffect(() => {
    if (!ready || now === null) return;
    const s = sRef.current;
    if (!s.running || now < s.endsAt || firedFor.current === s.endsAt) return;
    firedFor.current = s.endsAt;

    const p = prefsRef.current;
    const nx = nextStep(p, s.phase, s.round);
    const resume = p.autoNext && !nx.cycleDone;
    const ms = phaseMs(p, nx.phase);
    const t0 = Date.now();
    commitSession({
      phase: nx.phase,
      round: nx.round,
      running: resume,
      endsAt: resume ? t0 + ms : 0,
      left: ms,
    });

    if (s.phase === "focus") {
      const day = localDay();
      const st = statsRef.current;
      const next: PomoStats = { day, count: (st.day === day ? st.count : 0) + 1 };
      statsRef.current = next;
      setStats(next);
    }
    announce(s.phase, nx.phase, nx.cycleDone, p, trRef.current, langRef.current);
  }, [now, ready, commitSession, setStats]);

  // --- ambient sound: only while a focus phase is running ---
  const ambientRef = useRef<AmbientHandle | null>(null);
  const previewRef = useRef<{ h: AmbientHandle | null; t: ReturnType<typeof setTimeout> | null }>({
    h: null,
    t: null,
  });
  const stopPreview = useCallback(() => {
    const p = previewRef.current;
    if (p.t) clearTimeout(p.t);
    p.h?.stop();
    p.h = null;
    p.t = null;
  }, []);
  useEffect(() => stopPreview, [stopPreview]);

  const wantAmbient =
    ready && session.running && session.phase === "focus" && prefs.ambient !== "off";
  useEffect(() => {
    if (!wantAmbient) return undefined;
    stopPreview();
    const h = startAmbient(prefs.ambient, prefsRef.current.volume);
    ambientRef.current = h;
    return () => {
      h?.stop();
      ambientRef.current = null;
    };
  }, [wantAmbient, prefs.ambient, stopPreview]);

  useEffect(() => {
    ambientRef.current?.setVolume(prefs.volume);
    previewRef.current.h?.setVolume(prefs.volume);
  }, [prefs.volume]);

  // --- derived display values ---
  const fullMs = phaseMs(prefs, session.phase);
  const msLeft =
    session.running && now !== null ? Math.max(0, session.endsAt - now) : session.left;
  const frac = fullMs > 0 ? Math.min(1, Math.max(0, msLeft / fullMs)) : 0;
  const idle = !session.running && session.left >= fullMs;
  const phaseLabel = (p: Phase) =>
    p === "focus"
      ? tr("pomodoro.focus", "Focus")
      : p === "short"
        ? tr("pomodoro.short", "Short break")
        : tr("pomodoro.long", "Long break");

  useLiveTitle(ready && !idle ? `${formatMmSs(msLeft)} · ${phaseLabel(session.phase)}` : null);

  const completedRounds = session.phase === "focus" ? session.round - 1 : session.round;
  const todayDone = stats.day === localDay() ? stats.count : 0;

  // --- actions ---
  const toggleRun = () => {
    const s = sRef.current;
    const p = prefsRef.current;
    const t0 = Date.now();
    if (s.running) {
      commitSession({ ...s, running: false, endsAt: 0, left: Math.max(0, s.endsAt - t0) });
      return;
    }
    // inside the click, so the browser lets audio start
    resumeAmbientCtx();
    void unlockAudio();
    stopPreview();
    const left = s.left > 0 ? s.left : phaseMs(p, s.phase);
    commitSession({ ...s, running: true, left, endsAt: t0 + left });
  };

  const reset = () => {
    cancelSpeech();
    commitSession(freshSession(prefsRef.current));
  };

  const skip = () => {
    const s = sRef.current;
    const p = prefsRef.current;
    const nx = nextStep(p, s.phase, s.round);
    const ms = phaseMs(p, nx.phase);
    const keep = s.running;
    commitSession({
      phase: nx.phase,
      round: nx.round,
      running: keep,
      endsAt: keep ? Date.now() + ms : 0,
      left: ms,
    });
  };

  const switchPhase = (phase: Phase) => {
    commitSession(freshSession(prefsRef.current, phase, sRef.current.round));
  };

  const update = (patch: Partial<PomoPrefs>) => {
    const old = prefsRef.current;
    const next = { ...old, ...patch };
    commitPrefs(next);
    const s = sRef.current;
    if (s.round > next.rounds || (!s.running && s.left === phaseMs(old, s.phase))) {
      commitSession({
        ...s,
        round: Math.min(s.round, next.rounds),
        left: s.running ? s.left : phaseMs(next, s.phase),
      });
    }
  };

  const applyPreset = (pr: PomoPreset) =>
    update({ preset: pr.id, focus: pr.focus, short: pr.short, long: pr.long, rounds: pr.rounds });

  const chooseAmbient = (id: AmbientId) => {
    update({ ambient: id });
    stopPreview();
    if (id !== "off" && !sRef.current.running) {
      resumeAmbientCtx();
      previewRef.current.h = startAmbient(id, prefsRef.current.volume);
      previewRef.current.t = setTimeout(stopPreview, 4000);
    }
  };

  const testAlert = () => {
    resumeAmbientCtx();
    void unlockAudio();
    const p = prefsRef.current;
    playChime(Math.max(0.3, p.volume));
    if (p.speak) {
      const translated = Boolean(tr("pomodoro.alert.focusDone", ""));
      speak(
        tr("pomodoro.alert.focusDone", "Focus session complete"),
        (translated ? lang : "en") as SpeakLang,
      );
    }
  };

  useHotkeys(
    {
      " ": toggleRun,
      r: reset,
      l: skip,
      f: toggleFs,
    },
    ready,
  );

  const presetLabel = (pr: PomoPreset) => tr(`pomodoro.preset.${pr.id}`, pr.label);

  return (
    <section className="fs-stage mx-auto w-full max-w-5xl px-4" aria-label={tr("pomodoro.aria", "Pomodoro timer")}>
      <div className="card mx-auto flex max-w-xl flex-col items-center gap-5 p-4 sm:p-6">
        <div className="fs-hide flex flex-wrap justify-center gap-2" role="group">
          {PHASES.map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={session.phase === p}
              className={chipCls(session.phase === p)}
              onClick={() => switchPhase(p)}
            >
              {phaseLabel(p)}
            </button>
          ))}
        </div>

        <p className="text-sm text-muted" aria-live="polite">
          {phaseLabel(session.phase)} · {tr("pomodoro.round", "Round")} {session.round}/{prefs.rounds}
        </p>

        <div className="relative aspect-square w-full max-w-[17rem] sm:max-w-sm">
          <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90" aria-hidden="true">
            <circle cx="100" cy="100" r={RING_R} fill="none" strokeWidth="8" className="stroke-line" />
            <circle
              cx="100"
              cy="100"
              r={RING_R}
              fill="none"
              strokeWidth="8"
              strokeLinecap="round"
              className="stroke-accent transition-[stroke-dashoffset] duration-500"
              strokeDasharray={RING_C}
              strokeDashoffset={RING_C * (1 - frac)}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
            <span
              role="timer"
              className="digits fs-big text-5xl font-semibold text-digits sm:text-6xl"
            >
              {formatMmSs(msLeft)}
            </span>
            <span className="flex gap-1.5" aria-hidden="true">
              {Array.from({ length: prefs.rounds }, (_, i) => (
                <span
                  key={i}
                  className={`h-2 w-2 rounded-full ${
                    i < completedRounds
                      ? "bg-accent"
                      : i === session.round - 1 && session.phase === "focus"
                        ? "bg-accent opacity-50"
                        : "bg-line"
                  }`}
                />
              ))}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" onClick={toggleRun} className="btn btn-primary min-w-[8rem]">
            {session.running
              ? tr("pomodoro.pause", "Pause")
              : idle
                ? tr("pomodoro.start", "Start")
                : tr("pomodoro.resume", "Resume")}
          </button>
          <button type="button" onClick={skip} className="btn btn-ghost">
            {tr("pomodoro.skip", "Skip")}
          </button>
          <button type="button" onClick={reset} className="btn btn-ghost">
            {tr("pomodoro.reset", "Reset")}
          </button>
        </div>

        <StageControls isFs={isFs} onFullscreen={toggleFs} wake={wake} />

        <p className="fs-hide text-xs text-muted">
          <span className="digits">{todayDone}</span> {tr("pomodoro.today", "focus sessions completed today")}
        </p>
      </div>

      <div className="fs-hide card mx-auto mt-4 max-w-xl space-y-5 p-4 sm:p-6">
        <h2 className="text-base font-semibold">{tr("pomodoro.setup", "Session setup")}</h2>

        <div>
          <div className="mb-2 text-xs text-muted">{tr("pomodoro.presets", "Presets")}</div>
          <div className="flex flex-wrap gap-2">
            {POMO_PRESETS.map((pr) => (
              <button
                key={pr.id}
                type="button"
                aria-pressed={prefs.preset === pr.id}
                className={chipCls(prefs.preset === pr.id)}
                onClick={() => applyPreset(pr)}
              >
                {presetLabel(pr)}
              </button>
            ))}
            {prefs.preset === "custom" ? (
              <span className={chipCls(true)}>{tr("pomodoro.custom", "Custom")}</span>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Stepper
            label={tr("pomodoro.focusMin", "Focus")}
            value={prefs.focus}
            min={LIMITS.focus.min}
            max={LIMITS.focus.max}
            step={5}
            unit={` ${tr("pomodoro.min", "min")}`}
            onChange={(n) => update({ focus: n, preset: "custom" })}
          />
          <Stepper
            label={tr("pomodoro.shortMin", "Short break")}
            value={prefs.short}
            min={LIMITS.short.min}
            max={LIMITS.short.max}
            unit={` ${tr("pomodoro.min", "min")}`}
            onChange={(n) => update({ short: n, preset: "custom" })}
          />
          <Stepper
            label={tr("pomodoro.longMin", "Long break")}
            value={prefs.long}
            min={LIMITS.long.min}
            max={LIMITS.long.max}
            step={5}
            unit={` ${tr("pomodoro.min", "min")}`}
            onChange={(n) => update({ long: n, preset: "custom" })}
          />
          <Stepper
            label={tr("pomodoro.rounds", "Rounds")}
            value={prefs.rounds}
            min={LIMITS.rounds.min}
            max={LIMITS.rounds.max}
            onChange={(n) => update({ rounds: n, preset: "custom" })}
          />
        </div>

        <Toggle
          id="pomo-auto"
          label={tr("pomodoro.autoNext", "Auto-start the next session")}
          hint={tr("pomodoro.autoNextHint", "After the long break the cycle always pauses.")}
          checked={prefs.autoNext}
          onChange={(v) => update({ autoNext: v })}
        />

        <div>
          <div className="mb-2 text-xs text-muted">{tr("pomodoro.ambient", "Ambient sound")}</div>
          <div className="flex flex-wrap gap-2">
            {AMBIENT_IDS.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={prefs.ambient === id}
                className={chipCls(prefs.ambient === id)}
                onClick={() => chooseAmbient(id)}
              >
                {id === "rain"
                  ? tr("pomodoro.ambient.rain", "Soft Rain")
                  : id === "white"
                    ? tr("pomodoro.ambient.white", "White Noise")
                    : tr("pomodoro.ambient.off", "Off")}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">
            {tr("pomodoro.ambientHint", "Plays only during focus and fades out on breaks.")}
          </p>
        </div>

        <div>
          <label htmlFor="pomo-vol" className="mb-2 block text-xs text-muted">
            {tr("pomodoro.volume", "Volume")} · {Math.round(prefs.volume * 100)}%
          </label>
          <input
            id="pomo-vol"
            type="range"
            min={0}
            max={100}
            value={Math.round(prefs.volume * 100)}
            onChange={(e) => update({ volume: Number(e.target.value) / 100 })}
            className="w-full accent-accent"
          />
        </div>

        <div className="space-y-3">
          <div className="text-xs text-muted">{tr("pomodoro.alerts", "Alerts")}</div>
          <Toggle
            id="pomo-chime"
            label={tr("pomodoro.chime", "End-of-session chime")}
            checked={prefs.chime}
            onChange={(v) => update({ chime: v })}
          />
          <Toggle
            id="pomo-speak"
            label={tr("pomodoro.speak", "Speak announcements")}
            hint={canSpeak ? undefined : tr("speech.unsupported", "Speech is not supported in this browser.")}
            checked={prefs.speak}
            disabled={!canSpeak}
            onChange={(v) => update({ speak: v })}
          />
          <Toggle
            id="pomo-notify"
            label={tr("pomodoro.notify", "Browser notification")}
            checked={prefs.notify}
            onChange={(v) => {
              update({ notify: v });
              if (v) void requestNotify();
            }}
          />
          <button type="button" className="btn btn-ghost" onClick={testAlert}>
            {tr("pomodoro.test", "Test alert")}
          </button>
        </div>
      </div>

      <div className="fs-hide mx-auto mt-4 max-w-xl space-y-3">
        <AudioGuide />
        <BackgroundTip />
      </div>
    </section>
  );
}
