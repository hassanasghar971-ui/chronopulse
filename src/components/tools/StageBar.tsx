"use client";

import { useLanguage } from "@/context/LanguageContext";

type Wake = {
  supported: boolean;
  active: boolean;
  preferred?: boolean;
  error?: "blocked" | null;
  toggle: () => void;
};

export function StageBar({ isFs, onFs, wake }: { isFs: boolean; onFs: () => void; wake: Wake }) {
  const { t } = useLanguage();
  const wakeOn = wake.preferred ?? wake.active;
  return (
    <div className="flex flex-wrap justify-end gap-2">
      {wake.supported && (
        <button
          type="button"
          className="chip"
          aria-pressed={wakeOn}
          title={wake.error ? t("tool.wakeBlocked") : undefined}
          onClick={wake.toggle}
        >
          {wake.active ? t("tool.awakeOn") : wake.error ? t("tool.wakeBlocked") : t("tool.keepAwake")}
        </button>
      )}
      <button type="button" className="chip" aria-pressed={isFs} onClick={onFs}>
        {isFs ? t("tool.exitFullscreen") : t("tool.fullscreen")}
      </button>
    </div>
  );
}
