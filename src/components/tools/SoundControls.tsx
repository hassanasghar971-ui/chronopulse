"use client";

import { useLanguage } from "@/context/LanguageContext";
import { SOUNDS, isSoundId, startSound, unlockAudio, type SoundId } from "@/lib/audio";
import { FIELD } from "@/lib/toolUtils";

type Props = {
  sound: SoundId;
  volume: number;
  onSound: (s: SoundId) => void;
  onVolume: (v: number) => void;
};

export function SoundControls({ sound, volume, onSound, onVolume }: Props) {
  const { t } = useLanguage();
  const test = async () => {
    await unlockAudio();
    startSound(sound, volume, false);
  };
  return (
    <div className="grid gap-3">
      <div className="grid grid-cols-[1fr_auto] items-end gap-3">
        <label className="grid gap-1 text-sm text-muted">
          {t("tool.sound")}
          <select
            className={FIELD}
            value={sound}
            onChange={(e) => isSoundId(e.target.value) && onSound(e.target.value)}
          >
            {SOUNDS.map((s) => (
              <option key={s.id} value={s.id}>
                {t(s.key)}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="btn" onClick={test}>
          {t("tool.testSound")}
        </button>
      </div>
      <label className="grid gap-1 text-sm text-muted">
        {t("tool.volume")}: {Math.round(volume * 100)}%
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={volume}
          onChange={(e) => onVolume(Number(e.target.value))}
          className="w-full accent-accent"
        />
      </label>
    </div>
  );
}
