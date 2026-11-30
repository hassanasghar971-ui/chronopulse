"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useTr } from "@/hooks/useTr";
import {
  cancelSpeech,
  speak,
  speechSupported,
  startSound,
  unlockAudio,
  type SoundId,
} from "@/lib/audio";
import { asSpeakLang, soundOptions } from "@/lib/alertKit";

export function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-xl border border-line bg-elevated/60 p-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-ink">{label}</p>
        {hint ? <p className="mt-0.5 text-xs leading-relaxed text-muted">{hint}</p> : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full border transition-colors ${
          checked ? "border-accent bg-accent" : "border-line bg-surface"
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full transition-all ${
            checked ? "left-6 bg-bg" : "left-1 bg-muted"
          }`}
        />
      </button>
    </div>
  );
}

interface Props {
  sound: SoundId;
  onSound: (id: SoundId) => void;
  volume: number; // 0..1
  onVolume: (v: number) => void;
  fade: boolean;
  onFade: (v: boolean) => void;
  speakOn?: boolean;
  onSpeakOn?: (v: boolean) => void;
  speakLabel?: string;
  speakHint?: string;
  speakSample?: string;
}

export function SoundControls({
  sound,
  onSound,
  volume,
  onVolume,
  fade,
  onFade,
  speakOn,
  onSpeakOn,
  speakLabel,
  speakHint,
  speakSample,
}: Props) {
  const tr = useTr();
  const { lang } = useLanguage();
  const options = soundOptions();
  const [testing, setTesting] = useState(false);
  const [canSpeak, setCanSpeak] = useState<boolean | null>(null);
  const testRef = useRef<{ stop: () => void; t: number } | null>(null);

  useEffect(() => {
    setCanSpeak(speechSupported());
  }, []);

  const stopTest = useCallback(() => {
    if (testRef.current) {
      window.clearTimeout(testRef.current.t);
      testRef.current.stop();
      testRef.current = null;
    }
    cancelSpeech();
    setTesting(false);
  }, []);

  useEffect(() => stopTest, [stopTest]);

  function runTest() {
    if (testing) return stopTest();
    void unlockAudio();
    const stop = startSound(sound, volume, false);
    const t = window.setTimeout(stopTest, 3500);
    testRef.current = { stop, t };
    setTesting(true);
    if (speakOn && canSpeak) speak(speakSample || tr("soundx.sample", "Alarm"), asSpeakLang(lang));
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="mb-2 text-sm font-medium text-ink">{tr("soundx.sound", "Alarm sound")}</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {options.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={sound === o.id}
              onClick={() => {
                stopTest();
                onSound(o.id);
              }}
              className={`rounded-xl border px-3 py-2 text-sm transition-colors ${
                sound === o.id
                  ? "border-accent bg-accent/15 text-ink"
                  : "border-line bg-elevated text-muted hover:text-ink"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-2 flex items-center justify-between text-sm font-medium text-ink" htmlFor="cp-volume">
          <span>{tr("soundx.volume", "Volume")}</span>
          <span className="digits text-muted">{Math.round(volume * 100)}%</span>
        </label>
        <input
          id="cp-volume"
          type="range"
          min={0}
          max={100}
          step={5}
          value={Math.round(volume * 100)}
          onChange={(e) => onVolume(Number(e.target.value) / 100)}
          className="w-full accent-[var(--accent,#38BDF8)]"
        />
      </div>

      <button type="button" onClick={runTest} className="btn btn-ghost w-full sm:w-auto">
        {testing ? tr("soundx.stopTest", "Stop test") : tr("speech.test", "Test Sound")}
      </button>

      <Toggle
        checked={fade}
        onChange={onFade}
        label={tr("audio.fade", "Gradual volume fade-in")}
        hint={tr("audio.fadeHint", "Starts quietly and gets louder over about 20 seconds.")}
      />

      {onSpeakOn ? (
        canSpeak === null ? null : canSpeak ? (
          <Toggle
            checked={!!speakOn}
            onChange={onSpeakOn}
            label={speakLabel ?? tr("speech.alarm", "Speak the alarm label")}
            hint={speakHint ?? tr("speech.alarmHint", "Read aloud together with the sound.")}
          />
        ) : (
          <p className="text-xs text-muted">{tr("speech.unsupported", "Speech is not supported in this browser.")}</p>
        )
      ) : null}
    </div>
  );
}

export default SoundControls;
