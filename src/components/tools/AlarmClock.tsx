"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type FormEvent,
} from "react";
import { useSettings } from "@/context/SettingsContext";
import { useLanguage } from "@/context/LanguageContext";
import { useFullscreen } from "@/hooks/useFullscreen";
import { useNow } from "@/hooks/useNow";
import { useLiveTitle } from "@/hooks/useLiveTitle";
import { useHotkeys } from "@/hooks/useHotkeys";
import { usePersistentState } from "@/hooks/usePersistentState";
import { useWakeLock } from "@/hooks/useWakeLock";
import { isSoundId, startSound, unlockAudio, type SoundId } from "@/lib/audio";
import { notifyPermission, requestNotify, showNotification, type NotifyState } from "@/lib/notify";
import {
  FIELD,
  clampInt,
  formatHM,
  formatHMText,
  from24,
  nextRing,
  pad2,
  ringsHm,
  to24,
  type Ampm,
} from "@/lib/toolUtils";
import { SoundControls } from "./SoundControls";
import { StageBar } from "./StageBar";

type Alarm = {
  id: string;
  h24: number;
  minute: number;
  label: string;
  repeat: boolean;
  enabled: boolean;
  sound: SoundId;
};
type Snooze = { at: number; label: string; sound: SoundId };
type Store = { alarms: Alarm[]; sound: SoundId; volume: number; fade: boolean; snooze: Snooze | null };
type Ringing = { label: string; sound: SoundId };

export type AlarmClockProps = {
  initialHour24?: number;
  initialMinute?: number;
};

const DEFAULT: Store = { alarms: [], sound: "bell", volume: 0.7, fade: false, snooze: null };
const MISSED_MS = 10 * 60_000; // itna late ho gaye to alarm "missed" maana jayega
const AUTO_STOP_MS = 5 * 60_000;
const FADE_MS = 20_000;
const PRESETS: [number, number][] = [[5, 0], [6, 0], [6, 30], [7, 0], [8, 0]];

const uid = () => Math.random().toString(36).slice(2, 10);

function sanitize(raw: unknown): Store | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const alarms = Array.isArray(r.alarms)
    ? r.alarms
        .flatMap((x): Alarm[] => {
          if (!x || typeof x !== "object") return [];
          const a = x as Record<string, unknown>;
          if (typeof a.h24 !== "number" || typeof a.minute !== "number") return [];
          return [
            {
              id: typeof a.id === "string" ? a.id : uid(),
              h24: clampInt(a.h24, 0, 23),
              minute: clampInt(a.minute, 0, 59),
              label: typeof a.label === "string" ? a.label.slice(0, 40) : "",
              repeat: a.repeat === true,
              enabled: a.enabled !== false,
              sound: isSoundId(a.sound) ? a.sound : "bell",
            },
          ];
        })
        .slice(0, 30)
    : [];
  const sn = r.snooze && typeof r.snooze === "object" ? (r.snooze as Record<string, unknown>) : null;
  const snooze: Snooze | null =
    sn && typeof sn.at === "number"
      ? { at: sn.at, label: typeof sn.label === "string" ? sn.label : "", sound: isSoundId(sn.sound) ? sn.sound : "bell" }
      : null;
  return {
    alarms,
    sound: isSoundId(r.sound) ? r.sound : "bell",
    volume: typeof r.volume === "number" ? Math.min(1, Math.max(0, r.volume)) : 0.7,
    fade: r.fade === true,
    snooze,
  };
}

export function AlarmClock({ initialHour24, initialMinute }: AlarmClockProps) {
  const { settings } = useSettings();
  const { t, lang } = useLanguage();
  const { isFs, toggle: toggleFs } = useFullscreen();
  const wake = useWakeLock();
  const now = useNow();

  const startH = typeof initialHour24 === "number" ? clampInt(initialHour24, 0, 23) : 7;
  const startM = typeof initialMinute === "number" ? clampInt(initialMinute, 0, 59) : 0;

  const [store, setStore, ready] = usePersistentState<Store>("cp:alarm:v2", DEFAULT, sanitize);
  const [form, setForm] = useState({
    h24: startH,
    minute: startM,
    label: "",
    repeat: false,
  });
  const [ringing, setRinging] = useState<Ringing | null>(null);
  const [perm, setPerm] = useState<NotifyState>("unsupported");
  const [audioOk, setAudioOk] = useState<boolean | null>(null);

  const stopRef = useRef<(() => void) | null>(null);
  const autoRef = useRef<number | undefined>(undefined);
  const sched = useRef(new Map<string, { sig: string; at: number }>());

  useEffect(() => {
    setPerm(notifyPermission());
    const unlock = () => void unlockAudio();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  const silence = useCallback(() => {
    stopRef.current?.();
    stopRef.current = null;
    if (autoRef.current) window.clearTimeout(autoRef.current);
  }, []);

  useEffect(() => silence, [silence]);

  const startRing = useCallback(
    (r: Ringing, volume: number, fade: boolean) => {
      silence();
      setRinging(r);
      stopRef.current = startSound(r.sound, volume, true, fade ? { fadeInMs: FADE_MS } : undefined);
      autoRef.current = window.setTimeout(() => {
        silence();
        setRinging(null);
      }, AUTO_STOP_MS);
      if (typeof document !== "undefined" && document.hidden) {
        showNotification(r.label, new Date().toLocaleTimeString(), "cp-alarm");
      }
    },
    [silence]
  );

  const stop = useCallback(() => {
    silence();
    setRinging(null);
  }, [silence]);

  const snooze = useCallback(
    (min: number) => {
      if (!ringing) return;
      silence();
      const r = ringing;
      setStore((s) => ({ ...s, snooze: { at: Date.now() + min * 60_000, label: r.label, sound: r.sound } }));
      setRinging(null);
    },
    [ringing, silence, setStore]
  );

  /* ---- scheduler: har second check ---- */
  useEffect(() => {
    if (now === null || !ready || ringing) return;

    if (store.snooze && now >= store.snooze.at) {
      const sn = store.snooze;
      setStore((s) => ({ ...s, snooze: null }));
      if (now - sn.at < MISSED_MS) startRing({ label: sn.label, sound: sn.sound }, store.volume, store.fade);
      return;
    }

    let toRing: Ringing | null = null;
    const disable: string[] = [];
    for (const a of store.alarms) {
      if (!a.enabled) {
        sched.current.delete(a.id);
        continue;
      }
      const sig = `${a.h24}:${a.minute}`;
      let s = sched.current.get(a.id);
      if (!s || s.sig !== sig) {
        s = { sig, at: nextRing(a.h24, a.minute, now) };
        sched.current.set(a.id, s);
      }
      if (now >= s.at) {
        const fresh = now - s.at < MISSED_MS;
        if (a.repeat) s.at = nextRing(a.h24, a.minute, now);
        else {
          sched.current.delete(a.id);
          disable.push(a.id);
        }
        if (fresh && !toRing) toRing = { label: a.label || t("alarm.defaultLabel"), sound: a.sound };
      }
    }
    if (disable.length) {
      setStore((s) => ({
        ...s,
        alarms: s.alarms.map((x) => (disable.includes(x.id) ? { ...x, enabled: false } : x)),
      }));
    }
    if (toRing) startRing(toRing, store.volume, store.fade);
  }, [now, ready, ringing, store, startRing, setStore, t]);

  /* ---- derived UI data ---- */
  const next = useMemo(() => {
    if (now === null) return null;
    let best: number | null = null;
    let snoozed = false;
    for (const a of store.alarms) {
      if (!a.enabled) continue;
      const at = nextRing(a.h24, a.minute, now);
      if (best === null || at < best) best = at;
    }
    if (store.snooze && (best === null || store.snooze.at < best)) {
      best = store.snooze.at;
      snoozed = true;
    }
    if (best === null) return null;
    const d = new Date(best);
    return { ms: Math.max(0, best - now), snoozed, text: formatHMText(d.getHours(), d.getMinutes(), settings.hour12) };
  }, [now, store.alarms, store.snooze, settings.hour12]);

  const clock = useMemo(() => {
    if (now === null) return null;
    const d = new Date(now);
    const f = formatHM(d.getHours(), d.getMinutes(), settings.hour12);
    let date = "";
    try {
      date = d.toLocaleDateString(`${lang}-u-nu-latn`, { weekday: "long", month: "long", day: "numeric" });
    } catch {
      date = d.toDateString();
    }
    return { main: f.main + (settings.showSeconds ? `:${pad2(d.getSeconds())}` : ""), suffix: f.suffix, date };
  }, [now, settings.hour12, settings.showSeconds, lang]);

  useLiveTitle(
    ringing ? `⏰ ${ringing.label}` : next ? `${t("alarm.ringsIn")} ${ringsHm(next.ms)}` : null
  );

  const resetForm = useCallback(() => {
    setForm({ h24: startH, minute: startM, label: "", repeat: false });
  }, [startH, startM]);

  useHotkeys({
    " ": () => ringing && stop(),
    l: () => ringing && snooze(5),
    r: () => !ringing && resetForm(),
    f: () => toggleFs(),
  });

  /* ---- actions ---- */
  const addAlarm = (e?: FormEvent) => {
    e?.preventDefault();
    void unlockAudio().then(setAudioOk);
    setStore((s) => ({
      ...s,
      alarms: [
        ...s.alarms,
        {
          id: uid(),
          h24: form.h24,
          minute: form.minute,
          label: form.label.trim(),
          repeat: form.repeat,
          enabled: true,
          sound: s.sound,
        },
      ].slice(-30),
    }));
    setForm((f) => ({ ...f, label: "" }));
  };

  const toggleAlarm = (id: string) => {
    void unlockAudio().then(setAudioOk);
    setStore((s) => ({ ...s, alarms: s.alarms.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)) }));
  };
  const removeAlarm = (id: string) =>
    setStore((s) => ({ ...s, alarms: s.alarms.filter((a) => a.id !== id) }));

  const enableNotif = async () => setPerm(await requestNotify());

  const { h12, ampm } = from24(form.h24);
  const sorted = [...store.alarms].sort((a, b) => a.h24 * 60 + a.minute - (b.h24 * 60 + b.minute));
  const preview = now !== null ? ringsHm(nextRing(form.h24, form.minute, now) - now) : "--";

  // Cast: purane aur naye SoundControls dono ke saath type-safe rehta hai.
  const soundProps = {
    sound: store.sound,
    volume: store.volume,
    onSound: (sound: SoundId) => setStore((s) => ({ ...s, sound })),
    onVolume: (volume: number) => setStore((s) => ({ ...s, volume })),
    fade: store.fade,
    onFade: (fade: boolean) => setStore((s) => ({ ...s, fade })),
  } as ComponentProps<typeof SoundControls>;

  return (
    <div>
      {/* ---------- Stage (Full-Screen me bhi dikhta hai) ---------- */}
      <div className="fs-stage card p-5 sm:p-8">
        <StageBar isFs={isFs} onFs={toggleFs} wake={wake} />
        <div className="mt-2 text-center">
          <p className="min-h-6 text-sm text-muted">{settings.showDate && clock ? clock.date : "\u00A0"}</p>
          <div
            className="digits fs-big mt-2 text-[clamp(3rem,13vw,7.5rem)] leading-none text-digits"
            suppressHydrationWarning
          >
            {clock ? clock.main : "--:--"}
            {clock?.suffix && <span className="ms-3 text-[0.35em] text-muted">{clock.suffix}</span>}
          </div>
          <p className="mt-5 text-muted" aria-live="polite">
            {next ? (
              <>
                {t("alarm.next")}: <span className="digits text-ink">{next.text}</span> ·{" "}
                {next.snoozed ? t("alarm.snoozed") : t("alarm.ringsIn")}{" "}
                <strong className="text-ink">{ringsHm(next.ms)}</strong>
              </>
            ) : (
              t("alarm.none")
            )}
          </p>
        </div>
      </div>

      {/* ---------- Controls ---------- */}
      <div className="fs-hide mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <form className="card grid gap-5 p-5 sm:p-6" onSubmit={addAlarm}>
          <div className="grid grid-cols-3 gap-3">
            <label className="grid gap-1 text-sm text-muted">
              {t("alarm.hour")}
              <select
                className={`${FIELD} digits text-lg`}
                value={settings.hour12 ? h12 : form.h24}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setForm((f) => ({ ...f, h24: settings.hour12 ? to24(v, ampm) : v }));
                }}
              >
                {(settings.hour12 ? Array.from({ length: 12 }, (_, i) => i + 1) : Array.from({ length: 24 }, (_, i) => i)).map(
                  (h) => (
                    <option key={h} value={h}>
                      {pad2(h)}
                    </option>
                  )
                )}
              </select>
            </label>
            <label className="grid gap-1 text-sm text-muted">
              {t("alarm.minute")}
              <select
                className={`${FIELD} digits text-lg`}
                value={form.minute}
                onChange={(e) => setForm((f) => ({ ...f, minute: Number(e.target.value) }))}
              >
                {Array.from({ length: 60 }, (_, i) => (
                  <option key={i} value={i}>
                    {pad2(i)}
                  </option>
                ))}
              </select>
            </label>
            {settings.hour12 ? (
              <label className="grid gap-1 text-sm text-muted">
                AM/PM
                <select
                  className={`${FIELD} text-lg`}
                  value={ampm}
                  onChange={(e) => setForm((f) => ({ ...f, h24: to24(h12, e.target.value as Ampm) }))}
                >
                  <option>AM</option>
                  <option>PM</option>
                </select>
              </label>
            ) : (
              <span />
            )}
          </div>

          <div>
            <p className="mb-2 text-sm text-muted">{t("alarm.presets")}</p>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map(([h, m]) => (
                <button
                  key={`${h}:${m}`}
                  type="button"
                  className="chip"
                  aria-pressed={form.h24 === h && form.minute === m}
                  onClick={() => setForm((f) => ({ ...f, h24: h, minute: m }))}
                >
                  {formatHMText(h, m, settings.hour12)}
                </button>
              ))}
            </div>
          </div>

          <label className="grid gap-1 text-sm text-muted">
            {t("alarm.label")}
            <input
              className={FIELD}
              maxLength={40}
              placeholder={t("alarm.labelPh")}
              value={form.label}
              onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
            />
          </label>

          <label className="flex items-center gap-3 text-sm text-ink">
            <input
              type="checkbox"
              className="h-4 w-4 accent-accent"
              checked={form.repeat}
              onChange={(e) => setForm((f) => ({ ...f, repeat: e.target.checked }))}
            />
            {t("alarm.repeat")}
          </label>

          <SoundControls {...soundProps} />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">
              {t("alarm.preview")} <strong className="text-ink">{preview}</strong>
            </p>
            <button type="submit" className="btn btn-primary">
              {t("alarm.set")}
            </button>
          </div>

          {audioOk === false && (
            <p role="status" className="rounded-lg border border-line bg-elevated p-3 text-sm text-muted">
              {t("alarm.audioBlocked")}
            </p>
          )}
        </form>

        <div className="grid content-start gap-6">
          <section className="card p-5 sm:p-6" aria-labelledby="alarm-list">
            <h2 id="alarm-list" className="text-lg font-semibold text-ink">
              {t("alarm.list")}
            </h2>
            {sorted.length === 0 ? (
              <p className="mt-3 text-sm text-muted">{t("alarm.empty")}</p>
            ) : (
              <ul className="mt-3 grid gap-3">
                {sorted.map((a) => {
                  const f = formatHM(a.h24, a.minute, settings.hour12);
                  return (
                    <li key={a.id} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface p-3">
                      <div className={a.enabled ? "" : "opacity-50"}>
                        <p className="digits text-2xl text-digits">
                          {f.main} <span className="text-sm text-muted">{f.suffix}</span>
                        </p>
                        <p className="text-xs text-muted">
                          {a.label || t("alarm.defaultLabel")} · {a.repeat ? t("alarm.daily") : t("alarm.once")}
                          {a.enabled && now !== null && (
                            <> · {t("alarm.ringsIn")} {ringsHm(nextRing(a.h24, a.minute, now) - now)}</>
                          )}
                        </p>
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <button
                          type="button"
                          className="chip"
                          aria-pressed={a.enabled}
                          onClick={() => toggleAlarm(a.id)}
                        >
                          {a.enabled ? t("alarm.on") : t("alarm.off")}
                        </button>
                        <button type="button" className="chip" onClick={() => removeAlarm(a.id)}>
                          {t("alarm.delete")}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-ink">{t("alarm.warnTitle")}</h2>
            <p className="mt-2 text-sm text-muted">{t("alarm.warn")}</p>
            <div className="mt-4">
              {perm === "default" && (
                <button type="button" className="btn" onClick={enableNotif}>
                  {t("alarm.notif")}
                </button>
              )}
              {perm === "granted" && <p className="text-sm text-muted">{t("alarm.notifOn")}</p>}
              {perm === "denied" && <p className="text-sm text-muted">{t("alarm.notifBlocked")}</p>}
            </div>
          </section>
        </div>
      </div>

      {/* ---------- Ringing overlay ---------- */}
      {ringing && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-label={t("alarm.ringing")}
          className="fixed inset-0 z-[100] grid place-items-center bg-black/85 p-4"
        >
          <div className="card w-full max-w-md p-8 text-center">
            <p className="text-sm uppercase tracking-widest text-muted">{t("alarm.ringing")}</p>
            <p className="digits mt-3 text-6xl text-digits">
              {clock?.main}
              {clock?.suffix && <span className="ms-2 text-xl text-muted">{clock.suffix}</span>}
            </p>
            <p className="mt-3 animate-pulse text-lg text-ink">{ringing.label}</p>
            <div className="mt-6 grid gap-3">
              <button type="button" autoFocus className="btn btn-primary" onClick={stop}>
                {t("tool.stop")}
              </button>
              <div className="grid grid-cols-2 gap-3">
                <button type="button" className="btn" onClick={() => snooze(5)}>
                  {t("alarm.snooze5")}
                </button>
                <button type="button" className="btn" onClick={() => snooze(10)}>
                  {t("alarm.snooze10")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
